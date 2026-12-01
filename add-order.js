// add-order.js: register a local order. Amount must be unique among pending orders.
// Usage: node add-order.js <orderId> <amount> <description> [merchantOrderNo]
const fs = require('node:fs');
const path = require('node:path');
const { load, update } = require('./lib/store.js');

const [orderId, amount, description, merchantOrderNo] = process.argv.slice(2);
if (!orderId || !amount) {
  console.error('usage: node add-order.js <orderId> <amount> <description> [merchantOrderNo]');
  process.exit(1);
}

const db0 = load();
const clash = Object.values(db0.orders).find((o) => o.status === 'pending' && String(o.amount) === String(amount) && o.orderId !== orderId);
if (clash) {
  console.error('AMOUNT_IN_USE ' + amount + ' by ' + clash.orderId + '; pick another amount');
  process.exit(2);
}

update((db) => {
  db.orders[orderId] = {
    orderId, amount, description: description || '', status: 'pending', createdAt: new Date().toISOString(),
  };
  if (merchantOrderNo) db.bills[merchantOrderNo] = { orderId, amount, description, createdAt: new Date().toISOString() };
  return db;
});
const db = load();
console.log(JSON.stringify({ order: db.orders[orderId], bill: merchantOrderNo ? db.bills[merchantOrderNo] : null }, null, 1));
