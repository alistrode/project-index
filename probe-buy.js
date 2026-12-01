// probe-buy.js: click 购买 and see where it goes / what errors appear.
const fs = require('node:fs');
const path = require('node:path');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { chromium } = require(CFG.playwrightCore);

(async () => {
  const browser = await chromium.launch({ executablePath: CFG.chrome, headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('requestfailed', (r) => errors.push('REQFAIL ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));
  page.on('response', (r) => { if (r.url().includes('/api/')) errors.push('API ' + r.status() + ' ' + r.url()); });
  await page.goto('https://pay-172-197-177-73.sslip.io/home.html', { waitUntil: 'networkidle', timeout: 45000 });
  await page.click('#buy').catch((e) => errors.push('CLICK ' + e.message));
  await page.waitForTimeout(6000);
  console.log(JSON.stringify({ url: page.url(), text: (await page.evaluate(() => document.body.innerText)).slice(0, 600), errors }, null, 1));
  await page.screenshot({ path: path.join(__dirname, 'buy-probe.png') });
  await browser.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
