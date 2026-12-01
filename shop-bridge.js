// shop-bridge.js: NEW flow bridge for 三玖的小店 (no changes to the shop).
// - poll pending orders from the shop DB (read-only over SSH)
// - create an Alipay 经营收款单 per order via adb
// - serve /pay/<orderNo> page with the QR
// - watch the merchant console, match payment by amount, then mark the shop order paid
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { load, update } = require('./lib/store.js');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { chromium } = require(CFG.playwrightCore);
const LOG = path.join(__dirname, 'shop-bridge.log');
const SSH_KEY = CFG.shopSshKey || 'D:/xxm/paypro/_build/hademekao.pem';
const SSH_HOST = CFG.shopSshHost || 'hademekao@172.197.177.73';
const SHOP_DB = '/opt/jinliang/modules/recharge-shop/data/shop.db';
const SHOP_API = CFG.shopApiBase || 'http://172.197.177.73:38126';
const SHOP_SECRET = CFG.shopSecret || 'local-demo-secret-change-me';

function log(o) {
  const line = JSON.stringify({ at: new Date().toISOString(), ...o })
    .replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  fs.appendFileSync(LOG, line + '\n');
}
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function pendingOrders() {
  const py = `import sqlite3,json
db=sqlite3.connect("file:${SHOP_DB}?mode=ro",uri=True)
rows=db.execute("select order_no,total,status from orders where status='pending' order by id").fetchall()
print(json.dumps(rows,ensure_ascii=False))`;
  const b64 = Buffer.from(py, 'utf8').toString('base64');
  const out = execFileSync('ssh', ['-i', SSH_KEY, '-o', 'IdentitiesOnly=yes', '-o', 'StrictHostKeyChecking=accept-new', SSH_HOST,
    `echo ${b64} | base64 -d | sudo -n python3 -`], { encoding: 'utf8', timeout: 30000 });
  return JSON.parse(out.trim() || '[]');
}

function orderToken(orderNo) {
  return crypto.createHmac('sha256', SHOP_SECRET).update('order:' + orderNo).digest('hex').slice(0, 32);
}

function setPayQr(orderNo, link) {
  const payload = JSON.stringify({ o: orderNo, l: link });
  const py = `import json,sqlite3
d=json.loads(r"""${payload}""")
c=sqlite3.connect("${SHOP_DB}")
c.execute("UPDATE orders SET pay_qr=? WHERE order_no=?",(d["l"],d["o"]))
c.commit()
print("updated", d["o"])`;
  const b64 = Buffer.from(py, 'utf8').toString('base64');
  try {
    const out = execFileSync('ssh', ['-i', SSH_KEY, '-o', 'IdentitiesOnly=yes', '-o', 'StrictHostKeyChecking=accept-new', SSH_HOST,
      `echo ${b64} | base64 -d | sudo -n python3 -`], { encoding: 'utf8', timeout: 30000 });
    log({ ev: 'pay_qr_written', orderNo, link, out: out.trim() });
  } catch (e) {
    log({ ev: 'pay_qr_write_failed', orderNo, error: String(e.message) });
  }
}

async function markPaid(orderNo) {
  const url = `${SHOP_API}/api/orders/${encodeURIComponent(orderNo)}/pay`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Order-Token': orderToken(orderNo) },
    body: JSON.stringify({ method: 'alipay' }),
  });
  const text = (await resp.text()).slice(0, 300);
  log({ ev: 'mark_paid', orderNo, status: resp.status, body: text });
  return resp.status === 200;
}

// ---------- bill queue ----------
const queue = [];
let busy = false;
function enqueue(orderNo) { if (!queue.includes(orderNo)) { queue.push(orderNo); void drain(); } }
async function drain() {
  if (busy) return;
  busy = true;
  while (queue.length) {
    const orderNo = queue.shift();
    const db = load();
    const o = db.orders[orderNo];
    if (!o || o.status !== 'creating') continue;
    try {
      const { createBill } = require('./create-bill.js');
      const bill = createBill(o.amount, orderNo, orderNo);
      update((d) => { d.orders[orderNo] = { ...d.orders[orderNo], status: 'pending', link: bill.link, billShot: bill.shot }; return d; });
      log({ ev: 'bill_created', orderNo, link: bill.link });
      setPayQr(orderNo, bill.link);
    } catch (e) {
      update((d) => { d.orders[orderNo] = { ...d.orders[orderNo], status: 'bill_failed', error: String(e.message) }; return d; });
      log({ ev: 'bill_failed', orderNo, error: String(e.message) });
    }
  }
  busy = false;
}

const PAGE = (orderNo) => `<!doctype html><meta charset="utf-8"><title>支付 ${orderNo}</title>
<body style="font:15px system-ui;text-align:center;padding:24px">
<h2>订单 ${orderNo}</h2><div id="s">加载中…</div>
<script>
async function tick(){const o=await (await fetch('/api/order/${orderNo}')).json();
 const s=document.getElementById('s');
 if(!o||o.status==='creating'){s.textContent='正在生成收款码…（约 1-3 分钟）';return setTimeout(tick,2000);}
 if(o.status==='bill_failed'){s.textContent='建单失败：'+(o.error||'');return;}
 if(o.status==='pending'){s.innerHTML='应付 ￥'+o.amount+'<br><a href="'+o.link+'" target="_blank">'+o.link+'</a><br><img src="/api/shot/${orderNo}" style="max-width:300px;margin-top:12px">';return setTimeout(tick,2000);}
 if(o.status==='paid'){s.textContent='已支付，交易号 '+o.tradeNo;return;}
 setTimeout(tick,2000);}
tick();
</script></body>`;

(async () => {
  // HTTP for the buyer
  http.createServer((req, res) => {
    const send = (c, b, t = 'application/json') => { res.writeHead(c, { 'Content-Type': t }); res.end(b); };
    if (req.url.startsWith('/pay/')) {
      const no = decodeURIComponent(req.url.slice(5));
      return send(200, PAGE(no), 'text/html; charset=utf-8');
    }
    if (req.url.startsWith('/api/order/')) {
      const no = decodeURIComponent(req.url.slice(11));
      const o = load().orders[no];
      return o ? send(200, JSON.stringify(o)) : send(404, '{}');
    }
    if (req.url.startsWith('/api/shot/')) {
      const no = decodeURIComponent(req.url.slice(10));
      const o = load().orders[no];
      if (o && o.billShot && fs.existsSync(o.billShot)) return send(200, fs.readFileSync(o.billShot), 'image/png');
      return send(404, 'no');
    }
    send(404, '{}');
  }).listen(CFG.shopPort || 8791, '127.0.0.1');

  // merchant console
  const ctx = await chromium.launchPersistentContext(CFG.profileDir, {
    executablePath: CFG.chrome, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(CFG.orderPage, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  if (page.url().includes('auth.alipay.com')) {
    log({ ev: 'login_required_waiting' });
    for (let i = 0; i < 900; i++) {
      await page.waitForTimeout(2000);
      if (!page.url().includes('auth.alipay.com')) { log({ ev: 'logged_in', url: page.url() }); break; }
    }
    if (page.url().includes('auth.alipay.com')) { log({ ev: 'login_timeout' }); process.exit(2); }
    await page.goto(CFG.orderPage, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(5000);
  }
  log({ ev: 'bridge_started' });

  let lastPoll = 0;
  for (;;) {
    try {
      // 1) new pending orders -> create bills (poll every 2s)
      if (Date.now() - lastPoll > 2000) {
        lastPoll = Date.now();
        for (const [orderNo, total] of pendingOrders()) {
          const db = load();
          if (db.orders[orderNo]) continue;
          const amount = Number(total).toFixed(2);
          log({ ev: 'shop_order_seen', orderNo, amount });
          const pool = require('./pool.js');
          const bill = pool.take(amount);
          if (!bill) {
            update((d) => { d.orders[orderNo] = { orderId: orderNo, amount, description: orderNo, status: 'waiting_pool', createdAt: new Date().toISOString() }; return d; });
            log({ ev: 'pool_empty', orderNo });
            continue;
          }
          update((d) => { d.orders[orderNo] = { orderId: orderNo, amount, description: orderNo, status: 'pending', link: bill.link, billShot: bill.shot, createdAt: new Date().toISOString() }; return d; });
          setPayQr(orderNo, bill.link);
          log({ ev: 'bill_from_pool', orderNo, link: bill.link });
        }
      }

      // 2) payments from the merchant console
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
        const hit = Object.values(db.orders).find((o) => o.status === 'pending' && String(o.amount) === String(amount));
        const payment = { orderId: hit ? hit.orderId : null, tradeNo, merchantOrderNo: r['商户订单号'], amount, buyer: r['买家信息'], paidAt: r['支付时间'], createdAt: r['创建时间'] };
        update((d) => {
          d.payments[tradeNo] = { ...payment, matched: !!hit, at: new Date().toISOString() };
          if (hit) Object.assign(d.orders[hit.orderId], { status: 'paid', tradeNo, buyer: payment.buyer, paidAt: payment.paidAt });
          return d;
        });
        log({ ev: 'payment', ...payment });
        if (hit) await markPaid(hit.orderId);
      }
    } catch (e) {
      log({ ev: 'loop_error', error: String(e.message) });
    }
    await page.waitForTimeout(CFG.pollMs);
  }
})().catch((e) => { log({ ev: 'fatal', error: String(e && e.message) }); process.exit(1); });
