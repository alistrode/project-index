// create-bill.js: create an Alipay 经营收款单 through the phone app via adb.
// Controls are cached in controls.json after a successful step and verified on reuse.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { update } = require('./lib/store.js');
const ctl = require('./lib/controls.js');

const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const ADB = CFG.adb;
const DEV = CFG.device;
const LOG = path.join(__dirname, 'create-bill.log');

let DEADLINE = 0;
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function trace(msg) { try { fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), msg }) + '\n'); } catch {} }
function checkDeadline() { if (DEADLINE && Date.now() > DEADLINE) throw new Error('build timeout'); }
function adb(...args) { return execFileSync(ADB, ['-s', DEV, ...args], { encoding: 'utf8', timeout: 60000, windowsHide: true }); }

function dump() {
  for (let attempt = 0; attempt < 6; attempt++) {
    sleep(400);
    try {
      adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml');
      const xml = adb('shell', 'cat', '/sdcard/ui.xml');
      if (!xml || !xml.includes('<node')) continue;
      const nodes = [];
      for (const m of xml.matchAll(/<node[^>]*>/g)) {
        const v = m[0];
        const text = (v.match(/text="([^"]*)"/) || [])[1] || '';
        const cls = (v.match(/class="([^"]*)"/) || [])[1] || '';
        const b = (v.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []);
        if (!b.length) continue;
        nodes.push({ text, cls, x1: +b[1], y1: +b[2], x2: +b[3], y2: +b[4] });
      }
      if (nodes.length) return nodes;
    } catch (e) { /* retry */ }
  }
  return [];
}

function tapAt(x, y) { adb('shell', 'input', 'tap', String(x), String(y)); }

function dismissRiskDialogs() {
  tapAt(544, 2236); // vivo risk dialog button position (uiautomator often cannot see it)
  sleep(1000);
  for (let i = 0; i < 3; i++) {
    const nodes = dump();
    const ignore = nodes.find((n) => n.text === '忽略风险');
    if (ignore) { tapAt(Math.round((ignore.x1 + ignore.x2) / 2), Math.round((ignore.y1 + ignore.y2) / 2)); sleep(1200); continue; }
    if (nodes.some((n) => n.text.includes('支付风险') || n.text === '关闭调试')) { adb('shell', 'input', 'keyevent', '4'); sleep(800); continue; }
    return true;
  }
  return false;
}

function waitText(markers, maxMs = 15000) {
  const arr = Array.isArray(markers) ? markers : [markers];
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    checkDeadline();
    const nodes = dump();
    if (nodes.some((n) => arr.some((m) => n.text.includes(m)))) { trace('ready ' + arr.join('|') + ' after ' + (Date.now() - t0) + 'ms'); return true; }
    sleep(400);
  }
  trace('timeout waiting ' + arr.join('|'));
  return false;
}

const KNOWN = {
  '商家服务': [333, 1135],
  '收钱': [243, 2019],
  '经营收款单': [954, 827],
  '发起收款': [723, 2283],
  '请输入金额': [329, 684],
  '确认': [944, 2085],
  '创建': [540, 2284],
};

function tapText(text, { minY = 0, maxY = 99999, exact = true } = {}) {
  const key = `text:${text}:${minY}:${maxY}:${exact ? 1 : 0}`;
  const cached = ctl.get(key);
  if (cached && cached.x && cached.y) {
    tapAt(cached.x, cached.y);
    sleep(600);
    if (dump().some((n) => (exact ? n.text === text : n.text.includes(text)))) { ctl.bumpHit(key); trace('tap ' + text + ' cached@' + cached.x + ',' + cached.y); return true; }
    trace('cache stale ' + key);
  }
  for (let i = 0; i < 6; i++) {
    checkDeadline();
    const n = dump().find((x) => (exact ? x.text === text : x.text.includes(text)) && x.y1 >= minY && x.y2 <= maxY);
    if (n) {
      const cx = Math.round((n.x1 + n.x2) / 2), cy = Math.round((n.y1 + n.y2) / 2);
      tapAt(cx, cy); sleep(700); ctl.put(key, cx, cy);
      trace('tap ' + text + ' found@' + cx + ',' + cy);
      return true;
    }
    sleep(500);
  }
  trace('tap not found ' + text);
  const known = KNOWN[text];
  if (known) { tapAt(known[0], known[1]); sleep(800); trace('tap ' + text + ' fallback@' + known.join(',')); return true; }
  return false;
}

function typeAmount(amount) {
  if (!tapText('请输入金额', { exact: false })) return false;
  for (const ch of amount) { if (!tapText(ch, { minY: 1200 })) return false; }
  if (!tapText('确认', { minY: 1200 })) return false;
  return true;
}

function tapFirstEditText() {
  for (let i = 0; i < 6; i++) {
    const n = dump().find((x) => x.cls.includes('EditText') && x.x2 - x.x1 > 100);
    if (n) { tapAt(Math.round((n.x1 + n.x2) / 2), Math.round((n.y1 + n.y2) / 2)); sleep(700); return true; }
    sleep(500);
  }
  return false;
}

function createBill(amount, description, orderId) {
  DEADLINE = Date.now() + 180000;
  adb('shell', 'input', 'keyevent', '224');
  adb('shell', 'am', 'force-stop', 'com.eg.android.AlipayGphone');
  sleep(1200);
  adb('shell', 'am', 'start', '-n', 'com.eg.android.AlipayGphone/com.eg.android.AlipayGphone.AlipayLogin');
  waitText(['商家服务', '首页'], 25000);
  dismissRiskDialogs();

  for (let i = 0; i < 3; i++) {
    if (dump().some((n) => n.text === '商家服务')) break;
    tapAt(294, 2204); // bottom tab 首页
    sleep(1500);
    if (dump().some((n) => n.text === '商家服务')) break;
    adb('shell', 'input', 'keyevent', '4'); sleep(1000); dismissRiskDialogs();
  }

  if (!tapText('商家服务')) throw new Error('cannot find merchant service entry');
  if (!tapText('收钱', { minY: 1500 })) tapText('收钱', { minY: 1900 });
  // promo/points interstitials may cover the 收钱 page: back out of them
  for (let i = 0; i < 4; i++) {
    if (dump().some((n) => n.text.includes('经营收款单'))) break;
    tapAt(57, 186);
    sleep(1200);
    trace('dismissed interstitial ' + i);
  }
  if (!dump().some((n) => n.text.includes('经营收款单'))) {
    tapText('收钱', { minY: 1500 });
    sleep(1000);
  }
  waitText(['经营收款单'], 8000);

  if (!tapText('经营收款单', { maxY: 1000 })) {
    adb('shell', 'input', 'swipe', '540', '1600', '540', '1200', '300');
    sleep(800);
    if (!tapText('经营收款单', { minY: 1400 })) { tapAt(954, 826); sleep(2500); }
  }
  waitText(['发起收款'], 8000);
  if (!tapText('发起收款')) throw new Error('cannot find 发起收款');

  if (!typeAmount(amount)) throw new Error('cannot enter amount');

  let formReady = false;
  for (let i = 0; i < 8; i++) {
    const nodes = dump();
    if (nodes.some((n) => n.text.includes('添加收款项') || n.text.includes('收款说明'))) { formReady = true; break; }
    adb('shell', 'input', 'swipe', '540', '1600', '540', '1200', '300');
    sleep(500);
  }
  if (!formReady) throw new Error('form not ready');
  if (!tapFirstEditText()) throw new Error('cannot find description field');
  adb('shell', 'input', 'text', description.replace(/ /g, '%s'));
  sleep(1000);
  adb('shell', 'input', 'keyevent', '4');
  sleep(800);

  if (!tapText('创建', { minY: 1900 })) {
    adb('shell', 'input', 'swipe', '540', '1800', '540', '1400', '300');
    sleep(700);
    if (!tapText('创建', { minY: 1700 })) throw new Error('cannot find 创建');
  }
  sleep(2500);
  waitText(['已创建', '保存收款码图片', '发给付款方'], 20000);

  const shot = path.join(__dirname, `bill-${Date.now()}.png`);
  try { fs.writeFileSync(shot, execFileSync(ADB, ['-s', DEV, 'exec-out', 'screencap', '-p'], { maxBuffer: 32 * 1024 * 1024 })); } catch {}
  let link = '';
  try {
    link = execFileSync('python', ['-c', `import zxingcpp;from PIL import Image;r=zxingcpp.read_barcodes(Image.open(r'${shot}'));print(r[0].text if r else '')`], { encoding: 'utf8' }).trim();
  } catch {}

  if (!link) throw new Error('no QR decoded');
  const record = { orderId: orderId || null, amount, description, link, shot, createdAt: new Date().toISOString() };
  update((db) => {
    const key = 'bill-' + Date.now();
    db.bills[key] = record;
    if (orderId) db.orders[orderId] = { ...(db.orders[orderId] || {}), orderId, amount, description, billKey: key, status: (db.orders[orderId] || {}).status || 'pending', createdAt: (db.orders[orderId] || {}).createdAt || record.createdAt };
    return db;
  });
  trace('created ' + amount + ' ' + description + ' link=' + link);
  return record;
}

if (require.main === module) {
  const [amount, description, orderId] = process.argv.slice(2);
  if (!amount || !description) { console.error('usage: node create-bill.js <amount> <ascii-description> [orderId]'); process.exit(1); }
  try { console.log(JSON.stringify(createBill(amount, description, orderId), null, 1)); }
  catch (e) { console.error('ERR ' + e.message); process.exit(1); }
}

module.exports = { createBill };
