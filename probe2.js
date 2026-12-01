// Probe2: inspect the 商户订单号 cell and the 详情 dialog for full values.
const path = require('node:path');
const PW = 'D:/xxm/ssh-relay-6.0-proxy-repair/release/app/resources/app/node_modules/playwright-core';
const { chromium } = require(PW);
const ROOT = __dirname;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'https://b.alipay.com/page/mbillexprod/trade/order/sold';

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(ROOT, 'profile'), {
    executablePath: CHROME, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(5000);

  const info = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('table tr')].filter((tr) => tr.querySelectorAll('td').length > 5);
    if (!rows.length) return { rows: 0 };
    const td = rows[0].querySelectorAll('td')[3];
    return {
      rows: rows.length,
      html: td ? td.outerHTML.slice(0, 1200) : null,
      title: td ? td.getAttribute('title') : null,
      text: td ? td.innerText : null,
    };
  });
  console.log('CELL=' + JSON.stringify(info, null, 1));

  const detail = page.locator('text=详情').first();
  if (await detail.count()) {
    await detail.click({ timeout: 8000 }).catch((e) => console.log('detail click err ' + e.message));
    await page.waitForTimeout(3000);
    const dialog = await page.evaluate(() => {
      const d = document.querySelector('.ant-modal, [class*="modal"], [class*="dialog"], [class*="drawer"]');
      return d ? d.innerText.slice(0, 3000) : document.body.innerText.slice(0, 2000);
    });
    console.log('DIALOG\n' + dialog);
    await page.screenshot({ path: path.join(ROOT, 'detail.png') }).catch(() => {});
  } else {
    console.log('no detail link');
  }
  await ctx.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
