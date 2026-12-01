// service.js: one process for the NEW flow.
// - HTTP API to place orders
// - adb queue to create Alipay 经营收款单 per order
// - 0.5s order reader on the merchant console
// - match payment -> order, then business webhook
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { load, update } = require('./lib/store.js');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { chromium } = require(CFG.playwrightCore);
const LOG = path.join(__dirname, 'service.log');

const PAGE = `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>下单</title>
<style>body{font:15px system-ui;max-width:520px;margin:40px auto;padding:0 16px}label{display:block;margin:12px 0 4px;color:#555}input{width:100%;padding:10px;border:1px solid #ccc;border-radius:8px;font-size:15px}button{margin-top:16px;width:100%;padding:12px;border:0;border-radius:10px;background:#5c50e8;color:#fff;font-size:16px}#out{margin-top:20px;padding:16px;background:#f7f8fb;border-radius:10px;min-height:60px;white-space:pre-wrap}#qr{max-width:280px;display:block;margin:12px auto}</style>
<h2>下单</h2>
<label>订单号</label><input id="orderId" placeholder="ORDER-1001">
<label>金额（元）</label><input id="amount" placeholder="0.03">
<label>说明</label><input id="desc" placeholder="可选">
<button id="buy">创建订单并生成收款码</button>
<div id="out">等待下单…</div>
<script>
let timer=null;
document.getElementById('buy').onclick=async()=>{
  const out=document.getElementById('out');
  const body={orderId:document.getElementById('orderId').value.trim(),amount:document.getElementById('amount').value.trim(),description:document.getElementById('desc').value.trim()};
  out.textContent='创建中…';
  const r=await fetch('/order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json();
  if(r.status!==202){out.textContent='失败：'+JSON.stringify(d);return;}
  poll(body.orderId);
};
function poll(id){
  clearInterval(timer);
  timer=setInterval(async()=>{
    const o=await (await fetch('/order/'+encodeURIComponent(id))).json();
    const out=document.getElementById('out');
    if(o.status==='creating'){out.textContent='正在支付宝建单…（约 1-3 分钟）';return;}
    if(o.status==='bill_failed'){out.textContent='建单失败：'+(o.error||'');clearInterval(timer);return;}
    if(o.status==='pending'){
      out.innerHTML='待支付 ￥'+o.amount+'<br>链接：<a target="_blank" href="'+o.link+'">'+o.link+'</a><br><img id="qr" src="/bill/'+encodeURIComponent(id)+'">';
      return;
    }
    if(o.status==='paid'){out.textContent='已支付 ￥'+o.amount+' 交易号 '+o.tradeNo;clearInterval(timer);}
  },2000);
}
</script></html>`;

function log(o) {
  const line = JSON.stringify({ at: new Date().toISOString(), ...o })
    .replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  fs.appendFileSync(LOG, line + '\n');
  console.log(line);
}

// ---------- bill queue ----------
const queue = [];
let busy = false;
function enqueue(orderId) {
  queue.push(orderId);
  void drain();
}
async function drain() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    const orderId = queue.shift();
    const db = load();
    const order = db.orders[orderId];
    if (!order) continue;
    try {
      const { createBill } = require('./create-bill.js');
      const bill = createBill(order.amount, order.description || orderId, orderId);
      update((d) => {
        d.orders[orderId] = { ...d.orders[orderId], status: 'pending', link: bill.link, billShot: bill.shot };
        return d;
      });
      log({ ev: 'bill_created', orderId, link: bill.link });
    } catch (e) {
      update((d) => { d.orders[orderId] = { ...d.orders[orderId], status: 'bill_failed', error: String(e.message) }; return d; });
      log({ ev: 'bill_failed', orderId, error: String(e.message) });
    }
  }
  busy = false;
}

// ---------- delivery ----------
async function deliver(p) {
  const url = CFG.businessWebhookUrl || '';
  if (!url) { log({ ev: 'deliver_skipped', reason: 'no businessWebhookUrl', orderId: p.orderId }); return false; }
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (CFG.businessWebhookToken) headers['X-Webhook-Token'] = CFG.businessWebhookToken;
    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(p) });
    let text = ''; try { text = (await resp.text()).slice(0, 300); } catch {}
    const ok = resp.status === 200;
    log({ ev: 'deliver', orderId: p.orderId, tradeNo: p.tradeNo, status: resp.status, ok, body: text });
    return ok;
  } catch (e) {
    log({ ev: 'deliver_error', orderId: p.orderId, error: String(e && e.message) });
    return false;
  }
}

// ---------- matching ----------
function matchOrder(db, amount, paidAt) {
  const paidMs = new Date(paidAt.replace(' ', 'T') + '+08:00').getTime() || Date.now();
  let best = null;
  for (const o of Object.values(db.orders)) {
    if (o.status === 'paid') continue;
    if (String(o.amount) !== String(amount)) continue;
    const created = new Date(o.createdAt).getTime();
    if (Number.isFinite(paidMs) && paidMs + 60000 < created) continue;
    if (!best || created < new Date(best.createdAt).getTime()) best = o;
  }
  return best;
}

(async () => {  // ---------- browser + reader ----------
  const ctx = await chromium.launchPersistentContext(CFG.profileDir, {
    executablePath: CFG.chrome, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(CFG.orderPage, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  if (page.url().includes('auth.alipay.com')) { log({ ev: 'login_required' }); process.exit(2); }
  let immediate = false;
  log({ ev: 'service_started', pollMs: CFG.pollMs });

  // ---------- HTTP ----------
  http.createServer((req, res) => {
    const send = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      try {
        if (req.method === 'GET' && req.url === '/') {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(PAGE);
          return;
        }
        if (req.method === 'GET' && req.url.startsWith('/bill/')) {
          const id = decodeURIComponent(req.url.slice('/bill/'.length));
          const o = load().orders[id];
          if (!o || !o.billShot || !fs.existsSync(o.billShot)) { res.writeHead(404); res.end('no shot'); return; }
          res.writeHead(200, { 'Content-Type': 'image/png' });
          res.end(fs.readFileSync(o.billShot));
          return;
        }
        if (req.method === 'POST' && req.url === '/notify') { immediate = true; return send(200, { ok: true }); }
        if (req.method === 'POST' && req.url === '/order') {
          const o = JSON.parse(body || '{}');
          if (!o.orderId || !o.amount) return send(400, { error: 'orderId and amount required' });
          const db = load();
          const clash = Object.values(db.orders).find((x) => x.status !== 'paid' && String(x.amount) === String(o.amount) && x.orderId !== o.orderId);
          if (clash) return send(409, { error: 'AMOUNT_IN_USE', by: clash.orderId });
          update((d) => {
            d.orders[o.orderId] = { orderId: o.orderId, amount: o.amount, description: o.description || o.orderId, status: 'creating', createdAt: new Date().toISOString() };
            return d;
          });
          enqueue(o.orderId);
          return send(202, { orderId: o.orderId, status: 'creating' });
        }
        if (req.method === 'GET' && req.url.startsWith('/order/')) {
          const id = decodeURIComponent(req.url.slice('/order/'.length));
          const o = load().orders[id];
          return o ? send(200, o) : send(404, { error: 'not found' });
        }
        if (req.method === 'GET' && req.url === '/health') {
          return send(200, { ok: true, pollMs: CFG.pollMs, orders: Object.keys(load().orders).length });
        }
        send(404, { error: 'not found' });
      } catch (e) { send(500, { error: String(e.message) }); }
    });
  }).listen(CFG.httpPort || 8790, '127.0.0.1');

  // ---------- loop ----------
  let lastError = '';
  for (;;) {
    try {
      const rows = await page.evaluate(() => {
        const hr = document.querySelector('thead tr');
        const headers = hr ? [...hr.querySelectorAll('th')].map((th) => (th.innerText || '').trim()) : [];
        const out = [];
        [...document.querySelectorAll('table tr, .ant-table-row, [class*="table-row"]')].forEach((tr) => {
          const cells = [...tr.querySelectorAll('td')];
          if (cells.length < 6) return;
          const o = {};
          cells.forEach((td, i) => {
            const span = td.querySelector('[data-clipboard-text]');
            const full = span ? span.getAttribute('data-clipboard-text') : null;
            const title = td.getAttribute('title') || (span && span.getAttribute('title'));
            o[headers[i] || ('col' + i)] = (full || title || td.innerText || '').trim().replace(/\s+/g, ' ');
          });
          out.push(o);
        });
        return out;
      });

      for (const r of rows) {
        const tradeNo = r['支付宝交易号'];
        if (!tradeNo || r['交易状态'] !== '成功') continue;
        const db = load();
        if (db.payments[tradeNo]) continue;
        const amount = r['订单金额(元)'];
        const paidAt = r['支付时间'];
        const order = matchOrder(db, amount, paidAt);
        const payment = {
          orderId: order ? order.orderId : null, tradeNo, merchantOrderNo: r['商户订单号'],
          amount, buyer: r['买家信息'], paidAt, createdAt: r['创建时间'], raw: r,
        };
        update((d) => {
          d.payments[tradeNo] = { ...payment, matched: !!order, at: new Date().toISOString() };
          if (order && d.orders[order.orderId]) {
            Object.assign(d.orders[order.orderId], { status: 'paid', tradeNo, buyer: payment.buyer, paidAt, merchantOrderNo: payment.merchantOrderNo });
          }
          return d;
        });
        log({ ev: 'payment', ...payment });
        if (order) {
          const ok = await deliver(payment);
          update((d) => { d.deliveries[tradeNo] = { ok, attempts: 1, at: new Date().toISOString() }; return d; });
        }
      }
    } catch (e) {
      if (String(e.message) !== lastError) { lastError = String(e.message); log({ ev: 'read_error', error: lastError }); }
    }
    if (immediate) immediate = false; else await page.waitForTimeout(CFG.pollMs);
  }
})().catch((e) => { log({ ev: 'fatal', error: String(e && e.message) }); process.exit(1); });
