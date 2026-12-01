// read-orders.js: read the merchant "交易订单/我卖出的" table with FULL values.
const path = require('node:path');
const PW = 'D:/xxm/ssh-relay-6.0-proxy-repair/release/app/resources/app/node_modules/playwright-core';
const { chromium } = require(PW);
const ROOT = __dirname;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'https://b.alipay.com/page/mbillexprod/trade/order/sold';

async function readOrders() {
  const ctx = await chromium.launchPersistentContext(path.join(ROOT, 'profile'), {
    executablePath: CHROME, headless: false, viewport: null, args: ['--start-maximized'],
  });
  try {
    const page = ctx.pages()[0] || (await ctx.newPage());
    page.on('dialog', (d) => d.dismiss().catch(() => {}));
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(6000);
    if (page.url().includes('auth.alipay.com')) throw new Error('LOGIN_REQUIRED');

    const data = await page.evaluate(() => {
      const headerRow = document.querySelector('thead tr');
      const headers = headerRow ? [...headerRow.querySelectorAll('th')].map((th) => (th.innerText || '').trim()) : [];
      const rows = [];
      const trs = [...document.querySelectorAll('table tr, .ant-table-row, [class*="table-row"]')];
      trs.forEach((tr) => {
        const cells = [...tr.querySelectorAll('td')];
        if (cells.length < 6) return;
        const obj = {};
        cells.forEach((td, i) => {
          const span = td.querySelector('[data-clipboard-text]');
          const full = span ? span.getAttribute('data-clipboard-text') : null;
          const title = td.getAttribute('title') || (span && span.getAttribute('title'));
          const text = (full || title || td.innerText || '').trim().replace(/\s+/g, ' ');
          obj[headers[i] || ('col' + i)] = text;
        });
        rows.push(obj);
      });
      return { headers, rows };
    });
    return data;
  } finally {
    await ctx.close();
  }
}

if (require.main === module) {
  readOrders()
    .then((d) => console.log(JSON.stringify(d, null, 1)))
    .catch((e) => { console.error('ERR ' + e.message); process.exit(1); });
}

module.exports = { readOrders };
