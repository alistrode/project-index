// Probe: open the merchant order page, click 查询, dump table rows.
const path = require('node:path');
const fs = require('node:fs');
const PW = 'D:/xxm/ssh-relay-6.0-proxy-repair/release/app/resources/app/node_modules/playwright-core';
const { chromium } = require(PW);
const ROOT = __dirname;
const PROFILE = path.join(ROOT, 'profile');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'https://b.alipay.com/page/mbillexprod/trade/order/sold';

(async () => {
  const ctx = await chromium.launchPersistentContext(PROFILE, {
    executablePath: CHROME, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(4000);

  const url = page.url();
  const login = url.includes('auth.alipay.com') || (await page.locator('text=扫码登录').count()) > 0;
  console.log(JSON.stringify({ url, login }));

  if (!login) {
    // try to click the query button
    const btn = page.locator('button:has-text("查询")').first();
    if (await btn.count()) {
      await btn.click({ timeout: 10000 }).catch((e) => console.log('click err ' + e.message));
      console.log('clicked query');
    } else {
      console.log('query button not found');
    }
    await page.waitForTimeout(4000);
    const rows = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('table tr, .ant-table-row, [class*="table-row"]').forEach((tr) => {
        const cells = [...tr.querySelectorAll('td')].map((td) => (td.innerText || '').trim()).filter(Boolean);
        if (cells.length) out.push(cells);
      });
      return out;
    });
    console.log('rows=' + JSON.stringify(rows, null, 1));
    const body = await page.evaluate(() => document.body.innerText.slice(0, 3000));
    console.log('BODY\n' + body);
    await page.screenshot({ path: path.join(ROOT, 'probe.png'), fullPage: false }).catch(() => {});
  }
  await ctx.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
