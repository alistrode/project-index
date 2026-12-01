// Probe3: open the detailed enterprise trade-order page and dump its content.
const path = require('node:path');
const PW = 'D:/xxm/ssh-relay-6.0-proxy-repair/release/app/resources/app/node_modules/playwright-core';
const { chromium } = require(PW);
const ROOT = __dirname;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'https://mbillexprod.alipay.com/enterprise/tradeOrder.htm?isEntOperator=false';

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(ROOT, 'profile'), {
    executablePath: CHROME, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(7000);
  console.log('URL=' + page.url());
  const body = await page.evaluate(() => document.body.innerText.slice(0, 4000));
  console.log('BODY\n' + body);
  await page.screenshot({ path: path.join(ROOT, 'detail-page.png') }).catch(() => {});
  await ctx.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
