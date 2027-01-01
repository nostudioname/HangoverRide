// The referee. A page can claim anything, so the server weighs what it is told: could a person hold that power, can that power carry that weight that fast up this road, and is the
// weight the same as last week's? All limits are generous: they stop what nobody can do, not a strong rider. A careful liar below the limits cannot be told from a strong rider.
import fs from 'node:fs'; import { hills } from './land.mjs';
const CEIL = [[5, 25], [60, 12.5], [300, 8], [1200, 7]], G = 9.81, WEEK = 7 * 864e5, LOSE = 2;      // best watts per kilo ever held, rounded up; kilos a week anybody may lose
// height every 10 m round a route, worked out when the first rider comes
const lands = new Map();
export function profile(site, key) { let H; return s => { if (!H) { const [c, r] = key.split('/'), dir = `${site}/map/${c}/`; if (lands.size > 12) lands.clear(); let h = lands.get(c); if (!h) lands.set(c, h = hills(dir)); const { route: R } = JSON.parse(fs.readFileSync(`${dir}${r}.json`, 'utf8')), N = R.length / 3, C = [0], z = []; for (let i = 0; i < N; i++) { const j = (i + 1) % N; C.push(C[i] + Math.hypot(R[j*3] - R[i*3], R[j*3+1] - R[i*3+1])); z.push(R[i*3+2] + h(R[i*3], R[i*3+1])); }
    const n = Math.ceil(C[N] / 10); H = new Float32Array(n); H.len = C[N]; let k = 0; for (let i = 0; i < n; i++) { const x = i * C[N] / n; while (C[k+1] < x) k++; const t = (x - C[k]) / (C[k+1] - C[k] || 1); H[i] = z[k] * (1 - t) + z[(k+1) % N] * t; } }
  const u = (s % H.len + H.len) % H.len / H.len * H.length, i = Math.floor(u) % H.length, t = u - Math.floor(u); return H[i] * (1 - t) + H[(i + 1) % H.length] * t; }; }
// the least work, in joules, that moves a rider: the most slippery bicycle, always sheltered, on the best tyres
export const least = (kg, m, sec, up, v0, v1, boost) => { const M = kg + (up > 0 ? 6.8 : 14.5), v = m / Math.max(.1, sec); return M * G * up + (kg + 6.8) * G * .0038 * (boost ? .3 : 1) * m + .5 * 1.18 * .235 * .62 * (boost ? .74 : 1) * v * v * m + .5 * (kg + 7) * (v1 * v1 - v0 * v0); };
export class Fair {
  constructor(kg) { this.kg = kg; this.sec = []; this.acc = this.t = 0; this.bad = ''; this.pedal = -1e9; this.same = [0, 0, 0]; this.off = 0; this.win = null; }
  // one message: seconds since the last, watts, cadence, claimed watts per kilo, metres gone, height now, speed, a help running
  feed(t, dt, w, rpm, wkg, m, z, v, boost) { if (!(dt > 0) || dt > 8) { this.win = null; return; } if (!this.kg && w > 40 && wkg > 0) this.kg = w / wkg; const kg = this.kg || 72; if (w > 20 && rpm > 15) this.pedal = t;
    // the weight used on the road has to be the weight it was told at the start
    this.off = w > 60 && Math.abs(wkg * kg - w) > w * .06 + 4 ? this.off + dt : 0; if (this.off > 4) this.bad ||= 'weight';
    // nobody holds the very same watts and cadence for three minutes
    const S = this.same; if (w > 20 && w === S[0] && rpm === S[1]) { if ((S[2] += dt) > 180) this.bad ||= 'steady'; } else this.same = [w, rpm, 0];
    this.acc += w * dt; this.t += dt; const L = this.sec, sum = this.sum ||= CEIL.map(() => 0); while (this.t >= 1) { const a = this.acc / this.t; L.push(a); this.acc -= a; this.t -= 1; CEIL.forEach(([n, top], i) => { sum[i] += a - (L.length > n ? L[L.length - 1 - n] : 0); if (L.length >= n && sum[i] / n / kg > top) this.bad ||= 'power'; }); } if (L.length > 4000) L.splice(0, 2000);
    // a minute at a time: was there enough work for that road?
    const W = this.win ||= { z, v, t: 0, m: 0, e: 0 }; W.t += dt; W.m += m; W.e += w * dt; W.b ||= boost; if (W.t >= 60) { if (least(kg, W.m, W.t, z - W.z, W.v, v, W.b) > W.e * 1.25 + 5000) this.bad ||= 'speed'; this.win = null; } }
  // really pedalling, and nothing wrong so far; a long way down without pedalling is fine
  earns(t, real) { return real && !this.bad && t - this.pedal < 240e3; } }
// a timed stretch on its own: q.e joules put in, q.z height and q.v speed at its start
export const enough = (kg, q, sec, z, v) => least(kg || 72, q.seg.len, sec, z - q.z, q.v, v, q.b) <= q.e * 1.1 + 2500;
// weights a rider has raced at. Lighter than two kilos under the heaviest of the last week: the times wait until a week has passed
export function weighed(log, kg, now = Date.now()) { for (let i = log.length; i--;) if (now - log[i][0] > WEEK) log.splice(i, 1); const top = Math.max(0, ...log.map(q => q[1])), ok = kg >= top - LOSE, same = log.find(q => q[1] === kg); if (same) same[0] = now; else log.push([now, kg]); while (log.length > 40) log.shift(); return ok; }
