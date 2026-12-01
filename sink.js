// sink.js: local webhook receiver for testing delivery.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const PORT = process.env.SINK_PORT ? Number(process.env.SINK_PORT) : 8787;
const LOG = path.join(__dirname, 'sink.log');

http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), url: req.url, method: req.method, body }) + '\n');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"ok":true}');
  });
}).listen(PORT, '127.0.0.1', () => console.log('sink listening on ' + PORT));
