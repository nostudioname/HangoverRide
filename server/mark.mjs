// A fingerprint of the page's code, the same whatever the file dates or line ends: tells the server whether dist/main.js is current.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
let last = '', key = '';
export function mark(dir) {
  const files = fs.readdirSync(dir).sort(), k = files.map(f => { const s = fs.statSync(path.join(dir, f)); return f + s.size + s.mtimeMs; }).join(); if (k === key) return last;
  const h = createHash('sha256'); for (const f of files) h.update(f + '\n' + fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '')); key = k; return last = h.digest('hex');
}
