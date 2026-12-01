// selfcheck.js: report the health of the bot environment.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const { load } = require('./lib/store.js');

function adbDevices() {
  try {
    const out = execFileSync(CFG.adb, ['devices'], { encoding: 'utf8', timeout: 15000 });
    return out.split('\n').slice(1).map((l) => l.trim()).filter((l) => l && !l.startsWith('*'));
  } catch (e) { return ['ERR ' + e.message]; }
}

const db = load();
const pending = Object.values(db.orders).filter((o) => o.status === 'pending');
const paid = Object.values(db.orders).filter((o) => o.status === 'paid');
const report = {
  dir: __dirname,
  chrome: fs.existsSync(CFG.chrome),
  profileDir: fs.existsSync(CFG.profileDir),
  playwright: fs.existsSync(path.join(CFG.playwrightCore, 'package.json')),
  adbDevices: adbDevices(),
  pollMs: CFG.pollMs,
  webhook: CFG.webhookUrl || '(none)',
  orders: { pending: pending.length, paid: paid.length },
  payments: Object.keys(db.payments).length,
  deliveries: Object.keys(db.deliveries || {}).length,
  watchLog: fs.existsSync(path.join(__dirname, 'watch.log')),
};
console.log(JSON.stringify(report, null, 1));
