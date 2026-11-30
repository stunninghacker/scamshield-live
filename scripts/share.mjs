// =====================================================================
// share.mjs — run ScamShield Live locally AND share it with the room.
//
// It starts the site, opens a free Cloudflare "quick tunnel" (no login,
// no account), and shows a public link plus a QR code. Anyone in the
// room can scan the code or open the link to play, check scores and
// join in from their own phone.
//
//   node scripts/share.mjs
//
// Needs: Node (you have it) and cloudflared.
//   Install cloudflared:  winget install --id Cloudflare.cloudflared
//   (macOS: brew install cloudflared)
//
// Press Ctrl+C to stop sharing. The link changes every time you run it.
// =====================================================================

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { startServer } from './serve.mjs';

const require = createRequire(import.meta.url);
const qrcode = require('./qrcode.js'); // the same QR library the site uses

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8080;

// ---------- QR helpers ----------
function makeQR(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr;
}

// A scannable QR in the terminal, using black/white background cells.
function terminalQR(qr) {
  const n = qr.getModuleCount();
  const white = '\x1b[47m  \x1b[0m';
  const black = '\x1b[40m  \x1b[0m';
  const quiet = 2;
  let out = '\n';
  for (let r = -quiet; r < n + quiet; r++) {
    let line = '  ';
    for (let c = -quiet; c < n + quiet; c++) {
      const dark = r >= 0 && r < n && c >= 0 && c < n && qr.isDark(r, c);
      line += dark ? black : white;
    }
    out += line + '\n';
  }
  return out;
}

// A crisp black-on-white SVG QR for posters, slides and full screen.
function svgQR(qr) {
  const n = qr.getModuleCount();
  const quiet = 4;
  const scale = 12;
  const size = (n + quiet * 2) * scale;
  let rects = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) {
        rects += '<rect x="' + (c + quiet) * scale + '" y="' + (r + quiet) * scale + '" width="' + scale + '" height="' + scale + '"/>';
      }
    }
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="0 0 ' + size + ' ' + size + '"><rect width="' + size + '" height="' + size +
    '" fill="#fff"/><g fill="#000">' + rects + '</g></svg>';
}

// A full-screen page to project: the QR, the title and the link.
function sharePage(svg, url) {
  return '<!doctype html><html lang="en"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Join ScamShield Live</title><style>' +
    'body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0c1018;color:#f4f5ef;' +
    'font:16px/1.5 system-ui,-apple-system,sans-serif;text-align:center}' +
    '.box{padding:5vh 24px}h1{font-size:clamp(28px,5vw,54px);letter-spacing:-.03em;margin:0 0 10px;font-weight:800}' +
    '.lime{color:#c5f76b}p{color:#a9b4c2;margin:0 0 8px}' +
    '.qr{background:#fff;padding:20px;border-radius:22px;display:inline-block;margin:22px 0}' +
    '.qr svg{display:block;width:min(70vmin,520px);height:auto}' +
    'a{color:#c5f76b;font-family:ui-monospace,monospace;font-size:clamp(15px,2.4vw,26px);word-break:break-all;text-decoration:none}' +
    '</style><div class="box"><h1>Scan to join <span class="lime">ScamShield Live</span></h1>' +
    '<p>Point your phone camera at the code, or open the link.</p>' +
    '<div class="qr">' + svg + '</div><div><a href="' + url + '">' + url + '</a></div></div></html>';
}

// Open a file or URL in the default browser.
function openInBrowser(target) {
  try {
    if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', target], { detached: true, stdio: 'ignore' }).unref();
    else if (process.platform === 'darwin') spawn('open', [target], { detached: true, stdio: 'ignore' }).unref();
    else spawn('xdg-open', [target], { detached: true, stdio: 'ignore' }).unref();
  } catch (err) {
    // the path is printed anyway, so the user can open it by hand
  }
}

// ---------- main ----------
async function main() {
  // 1. serve the site locally
  let server;
  try {
    server = await startServer(PORT);
  } catch (err) {
    if (err.code === 'EADDRINUSE') {
      console.error('\n  Port ' + PORT + ' is already in use. Stop the other server and try again.\n');
    } else {
      console.error('Could not start the local server:', err.message);
    }
    process.exit(1);
  }
  console.log('\n  Local server:  http://localhost:' + PORT);
  console.log('  Opening a public Cloudflare link (no account needed)…');

  // 2. open the Cloudflare quick tunnel
  const cf = spawn('cloudflared', ['tunnel', '--url', 'http://localhost:' + PORT], { stdio: ['ignore', 'pipe', 'pipe'] });
  let found = false;

  function scan(buf) {
    const m = buf.toString().match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/);
    if (m && !found) {
      found = true;
      onUrl(m[0]);
    }
  }
  cf.stdout.on('data', scan);
  cf.stderr.on('data', scan);

  cf.on('error', (err) => {
    if (err.code === 'ENOENT') {
      console.error('\n  cloudflared is not installed. Install it, then run this again:');
      console.error('    winget install --id Cloudflare.cloudflared       (Windows)');
      console.error('    brew install cloudflared                          (macOS)');
      console.error('    https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/\n');
    } else {
      console.error('cloudflared error:', err.message);
    }
    shutdown();
  });

  // Give up if no link appears in 25s (usually it takes 2–5s).
  const timer = setTimeout(() => {
    if (!found) {
      console.error('\n  Could not get a public link. Check your internet connection and try again.');
      console.error('  You can still share on the same Wi-Fi: find your IP with ipconfig and open http://YOUR-IP:' + PORT + ' on phones.\n');
    }
  }, 25000);

  function onUrl(url) {
    clearTimeout(timer);
    const qr = makeQR(url);
    const svg = svgQR(qr);
    fs.writeFileSync(path.join(ROOT, 'share-qr.svg'), svg);
    const pagePath = path.join(ROOT, 'share.html');
    fs.writeFileSync(pagePath, sharePage(svg, url));

    console.log(terminalQR(qr));
    console.log('  Share this with the room');
    console.log('  ------------------------------------------------------------');
    console.log('    Link:  ' + url);
    console.log('    QR:    opening share.html in your browser (project it full screen)');
    console.log('           also saved as share-qr.svg');
    console.log('  ------------------------------------------------------------');
    console.log('\n  Everyone who opens the link plays the same site from their own phone.');
    console.log('  Press Ctrl+C here to stop sharing (the link stops working).\n');
    openInBrowser(pagePath);
  }

  function shutdown() {
    try { cf.kill(); } catch (err) { /* already gone */ }
    try { server.close(); } catch (err) { /* already closed */ }
    process.exit(0);
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
