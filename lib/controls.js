// lib/controls.js: cache the exact coordinates of every successfully used control.
// File: controls.json  { "<step>": { "x": 123, "y": 456, "hits": 3, "updatedAt": "..." } }
const fs = require('node:fs');
const path = require('node:path');
const FILE = path.join(__dirname, '..', 'controls.json');

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; }
}
function save(obj) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1));
  fs.renameSync(tmp, FILE);
}
function get(step) {
  const db = load();
  return db[step] || null;
}
function put(step, x, y) {
  const db = load();
  const prev = db[step] || { hits: 0 };
  db[step] = { x, y, hits: (prev.hits || 0) + 1, updatedAt: new Date().toISOString() };
  save(db);
}
function bumpHit(step) {
  const db = load();
  if (db[step]) { db[step].hits = (db[step].hits || 0) + 1; db[step].updatedAt = new Date().toISOString(); save(db); }
}
function list() { return load(); }

module.exports = { get, put, bumpHit, list, FILE };
