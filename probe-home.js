// probe-home.js: open the public purchase page in a real browser and report what renders.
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
  const resp = await page.goto('https://pay-172-197-177-73.sslip.io/home.html', { waitUntil: 'networkidle', timeout: 45000 }).catch((e) => { errors.push('GOTO ' + e.message); return null; });
  await page.waitForTimeout(2000);
  console.log(JSON.stringify({ status: resp && resp.status(), url: page.url(), text: (await page.evaluate(() => document.body.innerText)).slice(0, 800), errors }, null, 1));
  await page.screenshot({ path: path.join(__dirname, 'home-probe.png') });
  await browser.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
