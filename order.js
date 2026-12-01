// order.js: one command to register an order and (if a phone is attached) create its bill.
// Usage: node order.js <orderId> <amount> <ascii-description>
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { load, update } = require('./lib/store.js');
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));

const [orderId, amount, description] = process.argv.slice(2);
if (!orderId || !amount) { console.error('usage: node order.js <orderId> <amount> <ascii-description>'); process.exit(1); }

const db0 = load();
const clash = Object.values(db0.orders).find((o) => o.status === 'pending' && String(o.amount) === String(amount) && o.orderId !== orderId);
if (clash) { console.error('AMOUNT_IN_USE ' + amount + ' by ' + clash.orderId); process.exit(2); }

update((db) => {
  db.orders[orderId] = { orderId, amount, description: description || '', status: 'pending', createdAt: new Date().toISOString() };
  return db;
});

function adbReady() {
  try {
    const out = execFileSync(CFG.adb, ['devices'], { encoding: 'utf8', timeout: 15000 });
    return out.includes(CFG.device + '\tdevice');
  } catch { return false; }
}

let bill = null;
if (adbReady()) {
  try {
    const { createBill } = require('./create-bill.js');
    bill = createBill(amount, description || orderId, orderId);
  } catch (e) {
    console.error('CREATE_BILL_FAILED ' + e.message);
    process.exitCode = 3;
  }
} else {
  console.error('ADB_DEVICE_MISSING ' + CFG.device + '; order registered without bill');
}

const db = load();
console.log(JSON.stringify({ order: db.orders[orderId], bill }, null, 1));
