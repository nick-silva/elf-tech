// npm start   Builds the preview and shows it at http://localhost:8080. Everything in it is pretend and stays in your browser.
const http = require('http'), fs = require('fs'), path = require('path');
process.argv[2] = 'preview';
require('../build.js');

const root = path.join(__dirname, '..', 'preview-dist'), port = +process.env.PORT || 8080;
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', txt: 'text/plain; charset=utf-8' };
const server = http.createServer((ask, answer) => {
  let file;
  try {
    file = path.join(root, path.normalize(decodeURIComponent(new URL(ask.url, 'http://localhost').pathname)));
  } catch (e) {
    return answer.writeHead(400).end('Not here');
  }
  if (file.endsWith(path.sep)) file += 'index.html';
  fs.readFile(file, (problem, data) => {
    if (problem || !file.startsWith(root)) return answer.writeHead(404).end('Not here');
    answer.writeHead(200, { 'Content-Type': types[path.extname(file).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  });
});
server.on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? `Something else is using port ${port}. Close it, or pick another: PORT=8090 npm start` : e.message);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => console.log(`\nOpen http://localhost:${port} in your browser. Press Ctrl+C here to stop.`));
