// probe-buy2.js: click buy, wait, report iframe status and payment page content.
const fs = require('node:fs');
const path = require('node:path');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { chromium } = require(CFG.playwrightCore);

(async () => {
  const browser = await chromium.launch({ executablePath: CFG.chrome, headless: true });
  const page = await browser.newPage();
  const log = [];
  page.on('response', (r) => { if (r.url().includes('/checkout') || r.url().includes('payment.html')) log.push(r.status() + ' ' + r.url()); });
  page.on('pageerror', (e) => log.push('PAGEERROR ' + e.message));
  await page.goto('https://pay-172-197-177-73.sslip.io/home.html', { waitUntil: 'networkidle', timeout: 45000 });
  await page.click('#buy');
  await page.waitForTimeout(15000);
  const state = await page.evaluate(() => {
    const f = document.getElementById('payment');
    return { entryHidden: document.getElementById('entry').hidden, methodsHidden: document.getElementById('methods').hidden, frameHidden: f ? f.hidden : null, frameSrc: f ? f.src : null, err: document.getElementById('error').textContent, bodyLen: document.body.innerText.length };
  });
  console.log(JSON.stringify({ state, log }, null, 1));
  await page.screenshot({ path: path.join(__dirname, 'buy-probe2.png') });
  await browser.close();
})().catch((e) => { console.error('ERR', e); process.exit(1); });
