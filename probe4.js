// Probe4: look for a web entry to create 经营收款单.
const path = require('node:path');
const PW = 'D:/xxm/ssh-relay-6.0-proxy-repair/release/app/resources/app/node_modules/playwright-core';
const { chromium } = require(PW);
const ROOT = __dirname;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URLS = [
  'https://b.alipay.com/page/product-center',
  'https://b.alipay.com/page/home',
  'https://mbillexprod.alipay.com/enterprise/index.htm',
];

(async () => {
  const ctx = await chromium.launchPersistentContext(path.join(ROOT, 'profile'), {
    executablePath: CHROME, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  for (const u of URLS) {
    try {
      await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(5000);
      const r = await page.evaluate(() => {
        const t = document.body.innerText || '';
        const links = [...document.querySelectorAll('a')].map((a) => a.innerText.trim()).filter((x) => x && /收款|账单|订单/.test(x));
        return { has: /收款单/.test(t), len: t.length, hits: (t.match(/[^\n]*收款单[^\n]*/g) || []).slice(0, 5), links: [...new Set(links)].slice(0, 15) };
      });
      console.log(JSON.stringify({ url: u, ...r }, null, 1));
    } catch (e) {
      console.log(JSON.stringify({ url: u, err: e.message }));
    }
  }
  await ctx.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
