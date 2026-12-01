// pool.js: pre-build bill pool.
// Rules: each day start at a random time between 01:00-03:00, then build one bill every
// random 5-15 minutes until 15 available; stop. When available < 7, refill with the same
// random 5-15 minute cadence until 15. Strictly serial, never two builds at once.
const fs = require('node:fs');
const path = require('node:path');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const FILE = path.join(__dirname, 'pool.json');
const TARGET = CFG.poolTarget || 15;
const REFILL_BELOW = CFG.poolRefillBelow || 7;
const AMOUNT = CFG.poolAmount || '0.01';
const MIN_GAP = 5 * 60 * 1000;
const MAX_GAP = 15 * 60 * 1000;

const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const iso = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return { date: '', bills: [], nextAt: null, startAt: null }; }
}
function save(s) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(s, null, 1));
  fs.renameSync(tmp, FILE);
}
function available(s) { return s.bills.filter((b) => b.status === 'available').length; }

// Start time: today 01:00-03:00 local.
function pickStart(day) {
  const base = new Date(day + 'T00:00:00');
  const ms = rand(60, 180) * 60 * 1000; // 01:00 - 03:00
  return new Date(base.getTime() + ms).toISOString();
}

function ensureDay(s) {
  const d = today();
  if (s.date !== d) {
    s.date = d;
    s.startAt = pickStart(d);
    s.nextAt = s.startAt;
    s.bills = s.bills.filter((b) => b.status === 'available');
  }
  return s;
}

function planNext(s, from) {
  s.nextAt = new Date(from.getTime() + rand(MIN_GAP, MAX_GAP)).toISOString();
}

function take(amount) {
  const s = ensureDay(load());
  const i = s.bills.findIndex((b) => b.status === 'available' && (!amount || String(b.amount) === String(amount)));
  if (i < 0) return null;
  const bill = s.bills[i];
  bill.status = 'used';
  bill.usedAt = iso();
  save(s);
  return bill;
}

function status() {
  const s = ensureDay(load());
  return { date: s.date, startAt: s.startAt, nextAt: s.nextAt, available: available(s), target: TARGET, refillBelow: REFILL_BELOW, total: s.bills.length };
}

function tick() {
  const s = ensureDay(load());
  const avail = available(s);
  const now = new Date();

  if (avail >= TARGET) { save(s); return { action: 'full', available: avail }; }
  if (!s.nextAt) { s.nextAt = s.startAt; save(s); return { action: 'scheduled', nextAt: s.nextAt }; }
  if (now.getTime() < new Date(s.nextAt).getTime()) { save(s); return { action: 'waiting', nextAt: s.nextAt, available: avail }; }

  // build one bill (serial)
  const { createBill } = require('./create-bill.js');
  let bill;
  try {
    bill = createBill(AMOUNT, `POOL-${Date.now()}`, null);
  } catch (e) {
    planNext(s, now);
    s.bills.push({ id: 'fail-' + Date.now(), status: 'failed', error: String(e.message), at: iso() });
    save(s);
    return { action: 'build_failed', error: String(e.message), nextAt: s.nextAt };
  }
  s.bills.push({ id: 'bill-' + Date.now(), amount: AMOUNT, description: bill.description, link: bill.link, shot: bill.shot, status: 'available', createdAt: iso() });
  planNext(s, now);
  save(s);
  return { action: 'built', available: available(s) + 1, nextAt: s.nextAt, link: bill.link };
}

// daemon: check every 30s, act at most once per interval
if (require.main === module) {
  if (process.argv[2] === 'status') { console.log(JSON.stringify(status(), null, 1)); process.exit(0); }
  if (process.argv[2] === 'tick') { console.log(JSON.stringify(tick(), null, 1)); process.exit(0); }
  if (process.argv[2] === 'daemon') {
    const loop = () => {
      try {
        const r = tick();
        fs.appendFileSync(path.join(__dirname, 'pool.log'), JSON.stringify({ at: iso(), ...r }) + '\n');
      } catch (e) {
        fs.appendFileSync(path.join(__dirname, 'pool.log'), JSON.stringify({ at: iso(), error: String(e.message) }) + '\n');
      }
      setTimeout(loop, 30000);
    };
    loop();
  }
}

module.exports = { take, status, tick };
