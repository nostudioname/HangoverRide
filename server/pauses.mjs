// notes why a ride stood still, on the computer it happened on: only for pages from this same computer, and not in the installed app. data/pauses.log
import fs from 'node:fs'; import { execFile } from 'node:child_process'; import { own } from './ble.mjs';
const HERE = new URL('./build.mjs', import.meta.url), ON = fs.existsSync(HERE); let last = 0;
const card = f => execFile('nvidia-smi', ['--query-gpu=utilization.gpu,memory.used,memory.total', '--format=csv,noheader'], { timeout: 4000, windowsHide: true }, (e, o) => f(e ? '' : o.trim()));
export function pause(q, a, dir) { const t = Date.now(); if (!ON || q.method !== 'POST' || !own(q)) { a.writeHead(404).end(); return; } if (t - last < 1500) { a.writeHead(204).end(); return; } last = t; let b = ''; q.on('data', d => { b += d; if (b.length > 6000) q.destroy(); }); q.on('end', () => { a.writeHead(204).end(); let o; try { o = JSON.parse(b); } catch { return; } const f = dir + '/pauses.log';
  card(g => { try { if (fs.existsSync(f) && fs.statSync(f).size > 2e6) return; fs.appendFileSync(f, JSON.stringify({ at: new Date(t).toISOString(), card: g, ...o }) + '\n'); } catch { /* a full disk must not stop the ride */ } }); }); }
