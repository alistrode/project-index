// watch.js: read the merchant order table continuously and deliver on new payments.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { load, update } = require('./lib/store.js');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { chromium } = require(CFG.playwrightCore);
const LOG = path.join(__dirname, 'watch.log');

function log(obj) {
  const line = JSON.stringify({ at: new Date().toISOString(), ...obj })
    .replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  fs.appendFileSync(LOG, line + '\n');
  console.log(line);
}

async function deliver(payment) {
  if (!CFG.webhookUrl) { log({ ev: 'deliver_skipped', reason: 'no webhook', tradeNo: payment.tradeNo }); return false; }
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (CFG.webhookToken) {
      headers['X-Pay-Notify-Token'] = CFG.webhookToken;
      headers['X-Webhook-Token'] = CFG.webhookToken;
    }
    const resp = await fetch(CFG.webhookUrl, { method: 'POST', headers, body: JSON.stringify(payment) });
    let text = '';
    try { text = (await resp.text()).slice(0, 500); } catch {}
    const ok = resp.status === 200;
    log({ ev: 'deliver', tradeNo: payment.tradeNo, status: resp.status, ok, body: text });
    return ok;
  } catch (e) {
    log({ ev: 'deliver_error', tradeNo: payment.tradeNo, error: String(e && e.message) });
    return false;
  }
}

(async () => {
  const ctx = await chromium.launchPersistentContext(CFG.profileDir, {
    executablePath: CFG.chrome, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(CFG.orderPage, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(5000);
  if (page.url().includes('auth.alipay.com')) { log({ ev: 'login_required' }); await ctx.close(); process.exit(2); }
  log({ ev: 'watching', page: CFG.orderPage, pollMs: CFG.pollMs });

  let immediate = false;
  let lastPush = null;
  http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/notify') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        immediate = true;
        lastPush = { at: new Date().toISOString(), body: body.slice(0, 500) };
        log({ ev: 'push_received', body: body.slice(0, 500) });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      });
      return;
    }
    res.writeHead(404); res.end();
  }).listen(8788, '127.0.0.1');

  let lastError = '';
  for (;;) {
    try {
      const rows = await page.evaluate(() => {
        const headerRow = document.querySelector('thead tr');
        const headers = headerRow ? [...headerRow.querySelectorAll('th')].map((th) => (th.innerText || '').trim()) : [];
        const out = [];
        [...document.querySelectorAll('table tr, .ant-table-row, [class*="table-row"]')].forEach((tr) => {
          const cells = [...tr.querySelectorAll('td')];
          if (cells.length < 6) return;
          const obj = {};
          cells.forEach((td, i) => {
            const span = td.querySelector('[data-clipboard-text]');
            const full = span ? span.getAttribute('data-clipboard-text') : null;
            const title = td.getAttribute('title') || (span && span.getAttribute('title'));
            obj[headers[i] || ('col' + i)] = (full || title || td.innerText || '').trim().replace(/\s+/g, ' ');
          });
          out.push(obj);
        });
        return out;
      });

      for (const r of rows) {
        const tradeNo = r['支付宝交易号'];
        const status = r['交易状态'];
        if (!tradeNo || status !== '成功') continue;
        const db = load();
        if (db.payments[tradeNo]) continue;

        const jym = r['商户订单号'];
        const amount = r['订单金额(元)'];
        const buyer = r['买家信息'];
        const paidAt = r['支付时间'];

        let orderId = null;
        if (db.bills[jym]) orderId = db.bills[jym].orderId;
        if (!orderId) {
          const win = CFG.matchWindowMinutes * 60 * 1000;
          const now = Date.now();
          for (const [id, o] of Object.entries(db.orders)) {
            if (o.status !== 'pending') continue;
            if (String(o.amount) !== String(amount)) continue;
            if (Math.abs(now - new Date(o.createdAt).getTime()) > win) continue;
            orderId = id;
            break;
          }
        }

        const payment = {
          orderId, tradeNo, merchantOrderNo: jym, amount, buyer,
          paidAt, createdAt: r['创建时间'], raw: r,
        };

        update((d) => {
          d.payments[tradeNo] = { ...payment, matched: !!orderId, at: new Date().toISOString() };
          if (orderId && d.orders[orderId]) {
            d.orders[orderId].status = 'paid';
            d.orders[orderId].tradeNo = tradeNo;
            d.orders[orderId].buyer = buyer;
            d.orders[orderId].paidAt = paidAt;
          }
          return d;
        });
        log({ ev: 'payment', ...payment });
        if (orderId || CFG.deliverUnmatched) {
          const ok = await deliver(payment);
          update((d) => { d.deliveries[tradeNo] = { ok, attempts: 1, at: new Date().toISOString() }; return d; });
        }
      }

      // Retry failed deliveries with exponential backoff (1s,2s,4s,...,60s).
      const db2 = load();
      const now2 = Date.now();
      for (const p of Object.values(db2.payments)) {
        if (!p.matched && !CFG.deliverUnmatched) continue;
        const d = (db2.deliveries || {})[p.tradeNo];
        if (d && d.ok) continue;
        const attempts = (d && d.attempts) || 0;
        const lastAt = d && d.at ? new Date(d.at).getTime() : 0;
        const delay = attempts === 0 ? 0 : Math.min(60000, 1000 * Math.pow(2, attempts - 1));
        if (attempts > 0 && now2 - lastAt < delay) continue;
        const ok = await deliver(p);
        update((x) => {
          x.deliveries = x.deliveries || {};
          x.deliveries[p.tradeNo] = { ok, attempts: attempts + 1, at: new Date().toISOString() };
          return x;
        });
      }
    } catch (e) {
      if (String(e.message) !== lastError) { lastError = String(e.message); log({ ev: 'read_error', error: lastError }); }
    }
    if (immediate) { immediate = false; } else { await page.waitForTimeout(CFG.pollMs); }
  }
})().catch((e) => { log({ ev: 'fatal', error: String(e && e.message) }); process.exit(1); });
