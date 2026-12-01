// login.js: open the bot browser and wait until the user logs in.
const fs = require('node:fs');
const path = require('node:path');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { chromium } = require(CFG.playwrightCore);

(async () => {
  const ctx = await chromium.launchPersistentContext(CFG.profileDir, {
    executablePath: CFG.chrome, headless: false, viewport: null, args: ['--start-maximized'],
  });
  const page = ctx.pages()[0] || (await ctx.newPage());
  await page.goto('https://b.alipay.com/page/home', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  console.log('WAITING_FOR_LOGIN url=' + page.url());
  for (let i = 0; i < 240; i++) {
    await page.waitForTimeout(2000);
    const u = page.url();
    if (!u.includes('auth.alipay.com')) {
      console.log('LOGGED_IN url=' + u);
      await page.waitForTimeout(3000);
      await ctx.close();
      process.exit(0);
    }
  }
  console.log('TIMEOUT');
  await ctx.close();
  process.exit(1);
})().catch((e) => { console.error('ERR', e); process.exit(1); });
