// Simple atomic JSON store for orders, bills and payments.
const fs = require('node:fs');
const path = require('node:path');

const FILE = path.join(__dirname, '..', 'data.json');

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); }
  catch { return { orders: {}, bills: {}, payments: {}, deliveries: {} }; }
}

function save(db) {
  const tmp = FILE + '.tmp';
  const ascii = JSON.stringify(db, null, 1).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  fs.writeFileSync(tmp, ascii);
  fs.renameSync(tmp, FILE);
}

function update(fn) {
  const db = load();
  const value = fn(db);
  save(db);
  return value;
}

module.exports = { load, save, update, FILE };
