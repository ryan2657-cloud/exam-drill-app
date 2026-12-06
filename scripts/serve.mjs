import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const HOST = '127.0.0.1';
const PREFERRED_PORT = 4173;
const MAX_PORT_TRIES = 20;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
};

function createStaticServer() {
  return http.createServer((req, res) => {
    const urlObj = new URL(req.url || '/', `http://${HOST}`);
    let pathname = decodeURIComponent(urlObj.pathname);
    if (pathname === '/') pathname = '/index.html';

    const filePath = path.resolve(PUBLIC_DIR, `.${pathname}`);
    if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

function openBrowser(url) {
  if (process.platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

function getOpenPath() {
  const pathArg = process.argv.find((arg) => arg.startsWith('--path='));
  if (!pathArg) return '';
  const raw = pathArg.slice('--path='.length).trim();
  if (!raw || raw === '/') return '';
  return raw.startsWith('/') ? raw : `/${raw}`;
}

function startServer(port, attempt = 0) {
  const server = createStaticServer();
  const shouldOpen = !process.argv.includes('--no-open');
  const openPath = getOpenPath();

  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempt < MAX_PORT_TRIES) {
      const nextPort = attempt + 1 < MAX_PORT_TRIES ? port + 1 : 0;
      startServer(nextPort, attempt + 1);
      return;
    }
    console.error(`[serve] 서버 시작 실패: ${err.message}`);
    process.exit(1);
  });

  server.listen(port, HOST, () => {
    const addr = server.address();
    const activePort = typeof addr === 'object' && addr ? addr.port : port;
    const url = `http://${HOST}:${activePort}${openPath}`;
    console.log('====================================================');
    console.log('  시험 대비 개념·실전 드릴 앱이 실행 중입니다.');
    console.log(`  주소: ${url}`);
    console.log('  종료하려면 이 창을 닫거나 Ctrl+C를 누르세요.');
    console.log('====================================================');
    if (shouldOpen) {
      openBrowser(url);
    }
  });
}

startServer(PREFERRED_PORT);
