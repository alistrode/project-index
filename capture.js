// Step 1: capture the merchant order page's XHR traffic so we can find the API.
const path = require('node:path');
const fs = require('node:fs');
const PW = 'D:/xxm/ssh-relay-6.0-proxy-repair/release/app/resources/app/node_modules/playwright-core';
const { chromium } = require(PW);

const ROOT = __dirname;
const PROFILE = path.join(ROOT, 'profile');
const LOG = path.join(ROOT, 'capture.log');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'https://b.alipay.com/page/mbillexprod/trade/order/sold';

(async () => {
  fs.mkdirSync(PROFILE, { recursive: true });
  const out = fs.createWriteStream(LOG, { flags: 'a' });
  const rec = (o) => out.write(JSON.stringify(o) + '\n');

  const ctx = await chromium.launchPersistentContext(PROFILE, {
    executablePath: CHROME,
    headless: false,
    viewport: null,
    args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());

  page.on('request', (r) => {
    const t = r.resourceType();
    if (t === 'xhr' || t === 'fetch') {
      rec({ dir: 'req', method: r.method(), url: r.url(), post: r.postData() });
    }
  });
  page.on('response', async (resp) => {
    const t = resp.request().resourceType();
    if (t === 'xhr' || t === 'fetch') {
      let body = '';
      try { body = (await resp.text()).slice(0, 3000); } catch {}
      rec({ dir: 'res', status: resp.status(), url: resp.url(), body });
    }
  });

  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  rec({ dir: 'info', msg: 'page opened; waiting for login and manual query', url: page.url() });

  // Keep the window open; do not exit.
  setInterval(() => {}, 1000);
})().catch((e) => {
  fs.appendFileSync(LOG, JSON.stringify({ dir: 'err', message: String(e) }) + '\n');
  process.exit(1);
});
