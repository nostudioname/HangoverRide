// A route as the server needs it: its length, how fast each bend can be ridden, the timed stretches and where a race starts.
import fs from 'node:fs'; import { stretches } from './game.mjs';
export function road(file, climbs, spot) {      // spot: where the gates of this route stand (gate_spots.mjs)
// ---- route: length, and how fast a bend can be ridden (the pace riders need it)
const { route: R, names } = JSON.parse(fs.readFileSync(file, 'utf8')), N = R.length / 3, CUM = new Float64Array(N + 1), P = i => [R[(i+N)%N*3], R[(i+N)%N*3+1]];
for (let i = 0; i < N; i++) { const a = P(i), b = P(i+1); CUM[i+1] = CUM[i] + Math.hypot(b[0]-a[0], b[1]-a[1]); }
const LEN = CUM[N], wrap = s => ((s % LEN) + LEN) % LEN, near = s => { s = wrap(s); return Math.abs(s) > LEN / 2 ? s - LEN : s; }, BEND = new Float32Array(Math.ceil(LEN / 4)).fill(25);
{ const pos = s => { s = wrap(s); let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; CUM[m] <= s ? a = m : b = m; } const t = (s - CUM[a]) / (CUM[a+1] - CUM[a] || 1), p = P(a), q = P(a+1); return [p[0] + (q[0]-p[0])*t, p[1] + (q[1]-p[1])*t]; }, dir = s => { const a = pos(s-1), b = pos(s+1); return Math.atan2(b[1]-a[1], b[0]-a[0]); };
  const lim = [...BEND].map((_, i) => { const a = dir(i*4-3), b = dir(i*4+3), k = Math.abs(Math.atan2(Math.sin(b-a), Math.cos(b-a))) / 6; return k > .008 ? Math.sqrt(3.4 / k) : 25; });
  BEND.forEach((_, i) => { for (let d = 0; d < 12; d++) BEND[i] = Math.min(BEND[i], Math.sqrt(lim[(i+d) % lim.length] ** 2 + 5 * d * 4)); }); }
const G = { LEN, BEND, CUM, N, names }; G.segs = stretches(G, climbs); G.start = 0; for (let s = 0; s < LEN; s += 8) { let ok = true; for (let d = -40; d < 80 && ok; d += 4) ok = BEND[Math.floor(wrap(s + d) / 4) % BEND.length] > 20; if (ok) { G.start = s; break; } } if (spot) { for (const q of G.segs) { const e = spot.seg[q.id]; if (e) { q.s = e[0]; q.len = e[1]; q.e = e.slice(2); } } G.segs.sort((a, b) => a.s - b.s); if (spot.ev) { G.start = spot.ev.s; G.startE = spot.ev.e; G.ends = spot.ev.m; } } return G; }
