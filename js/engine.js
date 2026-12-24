/* Pawdlock – Rätsel-Engine
   Aus jeder Truhennummer entstehen eigene Rätsel. Kein Server, keine Datenbank.
   Läuft im Browser (window.KB) und in Node (module.exports). */
(function (root) {
'use strict';
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const VERSION = 'knackbaer-v2';           // nie ändern, sonst passen gedruckte QR-Codes nicht mehr

/* ---------- SHA-256 (synchron, auch ohne https nutzbar) ---------- */
const K = [], H0 = [];
(function () {
  let n = 2, c = 0;
  const frac = x => ((x - Math.floor(x)) * 4294967296) | 0;
  while (c < 64) {
    let p = true;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; }
    if (p) { if (c < 8) H0[c] = frac(Math.sqrt(n)); K[c++] = frac(Math.cbrt(n)); }
    n++;
  }
})();
function sha(str) {
  const b = Array.from(unescape(encodeURIComponent(str)), ch => ch.charCodeAt(0));
  const len = b.length * 8; b.push(128);
  while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (len >>> (i * 8)) & 255);
  const h = H0.slice(), w = new Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (b[o+i*4] << 24) | (b[o+i*4+1] << 16) | (b[o+i*4+2] << 8) | b[o+i*4+3];
    for (let i = 16; i < 64; i++) {
      const a = w[i-15], d = w[i-2];
      w[i] = (w[i-16] + (r(a,7) ^ r(a,18) ^ (a >>> 3)) + w[i-7] + (r(d,17) ^ r(d,19) ^ (d >>> 10))) | 0;
    }
    let [A,B,C,D,E,F,G,I] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (I + (r(E,6) ^ r(E,11) ^ r(E,25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0;
      const t2 = ((r(A,2) ^ r(A,13) ^ r(A,22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      I = G; G = F; F = E; E = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    [A,B,C,D,E,F,G,I].forEach((v, i) => h[i] = (h[i] + v) | 0);
  }
  return h.map(x => x >>> 0);
}
const hex = h => h.map(x => x.toString(16).padStart(8, '0')).join('');

/* ---------- Zufall aus der Truhennummer ---------- */
function rng(text) {
  let a = sha(VERSION + '|' + text)[0];
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = n => Math.floor(f() * n);
  f.pick = arr => arr[f.int(arr.length)];
  f.shuffle = arr => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = f.int(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  return f;
}
function perms(n) {
  const out = [], go = (p, r) => { if (!r.length) out.push(p); else r.forEach((v, i) => go([...p, v], [...r.slice(0, i), ...r.slice(i + 1)])); };
  go([], [...Array(n).keys()]); return out;
}
const P6 = perms(6), DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
/* überflüssige Hinweise entfernen, solange die Lösung eindeutig bleibt */
function minimise(clues, unique, keep = 0) {
  for (let i = clues.length - 1; i >= 0 && clues.length > keep; i--) {
    const t = clues.filter((_, j) => j !== i); if (unique(t)) clues = t;
  }
  return clues;
}

/* ---------- Reihenfolge (Regal, Flaggen, Vorräte, Akten) ---------- */
const nom = (x, cap) => (cap ? x.art[0].toUpperCase() + x.art.slice(1) : x.art) + ' ' + x.name;
const dat = x => (x.art === 'die' ? 'der ' : 'dem ') + x.name, von = x => (x.art === 'die' ? 'von der ' : 'vom ') + x.name;
const ORD = {
  left:   { t: (a, b, w) => `${nom(a, 1)} ${w.v} direkt links neben ${dat(b)}.`, f: (p, a, b) => p[a] + 1 === p[b], s: 2 },
  next:   { t: (a, b, w) => `${nom(a, 1)} ${w.v} direkt neben ${dat(b)}.`, f: (p, a, b) => Math.abs(p[a] - p[b]) === 1, s: 3 },
  before: { t: (a, b, w) => `${nom(a, 1)} ${w.v} irgendwo links ${von(b)}.`, f: (p, a, b) => p[a] < p[b], s: 3 },
  gap1:   { t: (a, b, w) => `Zwischen ${dat(a)} und ${dat(b)} ${w.v} genau ${w.one}.`, f: (p, a, b) => Math.abs(p[a] - p[b]) === 2, s: 3 },
  gap2:   { t: (a, b, w) => `Zwischen ${dat(a)} und ${dat(b)} ${w.vs} genau zwei ${w.many}.`, f: (p, a, b) => Math.abs(p[a] - p[b]) === 3, s: 2 },
  apart:  { t: (a, b, w) => `${nom(a, 1)} ${w.v} nicht neben ${dat(b)}.`, f: (p, a, b) => Math.abs(p[a] - p[b]) !== 1, s: 1 },
  edge:   { t: (a, b, w) => `${nom(a, 1)} ${w.v} ganz aussen.`, f: (p, a) => p[a] === 0 || p[a] === 5, s: 1, u: 1 },
  inner:  { t: (a, b, w) => `${nom(a, 1)} ${w.v} nicht am Rand.`, f: (p, a) => p[a] > 0 && p[a] < 5, s: 1, u: 1 }
};
function order(seed, w) {
  const r = rng(seed + '|reihe'), pos = r.pick(P6), pool = [];
  for (const k in ORD) for (let a = 0; a < 6; a++) for (let b = 0; b < (ORD[k].u ? 1 : 6); b++) {
    if (!ORD[k].u && a === b) continue;
    if (['next', 'gap1', 'gap2', 'apart'].includes(k) && a > b) continue;
    if (ORD[k].f(pos, a, b)) pool.push({ k, a, b, w: r() * ORD[k].s });
  }
  pool.sort((x, y) => y.w - x.w);
  const count = cl => P6.filter(p => cl.every(c => ORD[c.k].f(p, c.a, c.b))).length;
  let cl = [], n = 720;
  for (const c of pool) { const m = count([...cl, c]); if (m < n) { cl.push(c); n = m; } if (n === 1) break; }
  cl = minimise(cl, x => count(x) === 1);
  const o = pos.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return { order: o, clues: r.shuffle(cl).map(c => ORD[c.k].t(w.items[c.a], w.items[c.b], w)), test: () => count(cl), answer: o.join('') };
}
/* ---------- Waage ---------- */
const V4 = []; for (let a = 1; a < 10; a++) for (let b = 1; b < 10; b++) for (let c = 1; c < 10; c++) for (let d = 1; d < 10; d++)
  if (new Set([a, b, c, d]).size === 4) V4.push([a, b, c, d]);
function scale(seed) {
  const r = rng(seed + '|waage'), v = r.pick(V4), sum = (m, x) => m.reduce((s, n, i) => s + n * x[i], 0);
  const cands = [];
  for (let t = 0; t < 600 && cands.length < 60; t++) {
    const L = [0, 0, 0, 0], R = [0, 0, 0, 0], items = r.shuffle([0, 1, 2, 3]);
    const nl = 1 + r.int(2), nr = r.int(3);
    for (let i = 0; i < nl; i++) L[items[r.int(2)]]++;
    for (let i = 0; i < nr; i++) R[items[2 + r.int(2)]]++;
    const g = sum(L, v) - sum(R, v);
    if (g < 0 || g > 12 || (nl === 1 && nr === 0)) continue;       // ein Gewicht nie direkt verraten
    if (L.concat(R).some(x => x > 2)) continue;
    const used = new Set(L.map((x, i) => x + R[i] ? i : -1)); used.delete(-1);
    if (used.size < 2) continue;                                   // z. B. «2 Pilze = 8 g» wäre zu leicht
    const key = L + '|' + R; if (cands.some(c => c.key === key)) continue;
    cands.push({ L, R, g, key });
  }
  const count = cl => V4.filter(x => cl.every(c => sum(c.L, x) === sum(c.R, x) + c.g)).length;
  let cl = [], n = V4.length;
  for (const c of cands) { const m = count([...cl, c]); if (m < n) { cl.push(c); n = m; } if (n === 1) break; }
  cl = minimise(cl, x => count(x) === 1);
  return { values: v, scales: cl, test: () => count(cl), answer: v.join('') };
}

/* ---------- 3 · Die Rohre ---------- */
const rot = (m, k) => { k = ((k % 4) + 4) % 4; return ((m << k) | (m >> (4 - k))) & 15; };
function pipes(seed) {
  const r = rng(seed + '|rohre'), N = 5, cell = Array(N * N).fill(0), src = 12, seen = new Set([src]);
  const front = [src];
  while (seen.size < N * N) {
    const i = r() < .62 ? front[front.length - 1] : r.pick(front), y = Math.floor(i / N), x = i % N;
    const deg = [0, 1, 2, 3].filter(d => cell[i] >> d & 1).length;
    const opts = [0, 1, 2, 3].filter(d => { const a = y + DIRS[d][0], b = x + DIRS[d][1]; return a >= 0 && b >= 0 && a < N && b < N && !seen.has(a * N + b); });
    if (!opts.length || deg >= 3) { front.splice(front.indexOf(i), 1); if (!front.length) return pipes(seed + '+'); continue; }
    const d = r.pick(opts), j = (y + DIRS[d][0]) * N + x + DIRS[d][1];
    cell[i] |= 1 << d; cell[j] |= 1 << ((d + 2) % 4); seen.add(j); front.push(j);
  }
  const start = cell.map(m => { const k = [1, 2, 3].filter(q => rot(m, q) !== m); return rot(m, r() < .85 ? r.pick(k) : 0); });
  return { N, src, cell, start, answer: 'dicht' };
}
function flow(N, src, m) {
  const wet = new Set([src]), q = [src];
  while (q.length) { const i = q.pop(), y = Math.floor(i / N), x = i % N;
    for (let d = 0; d < 4; d++) { if (!(m[i] >> d & 1)) continue; const a = y + DIRS[d][0], b = x + DIRS[d][1];
      if (a < 0 || b < 0 || a >= N || b >= N) continue; const j = a * N + b;
      if (m[j] >> ((d + 2) % 4) & 1 && !wet.has(j)) { wet.add(j); q.push(j); } } }
  return wet;
}
const pipesDone = (N, src, m) => flow(N, src, m).size === N * N;

/* ---------- Zelte (6×6) ---------- */
function tents(seed) {
  const N = 6, near = (i, diag) => { const y = Math.floor(i / N), x = i % N, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && (diag || !a || !b) && y + a >= 0 && x + b >= 0 && y + a < N && x + b < N) o.push((y + a) * N + x + b); return o; };
  for (let t = 0; ; t++) {
    const r = rng(seed + '|zelte|' + t), tent = new Set(), tree = [], cells = r.shuffle([...Array(36).keys()]);
    for (const c of cells) {
      if (tent.size === 7) break; if (tent.has(c) || tree.includes(c) || near(c, 1).some(x => tent.has(x))) continue;
      const free = near(c).filter(x => !tent.has(x) && !tree.includes(x)); if (!free.length) continue; tent.add(c); tree.push(r.pick(free));
    }
    if (tent.size < 7) continue;
    const row = Array(6).fill(0), col = Array(6).fill(0); tent.forEach(c => { row[Math.floor(c / 6)]++; col[c % 6]++; });
    const sols = new Set(), go = (i, set, R, C) => {
      if (sols.size > 1) return; if (i === 7) { sols.add([...set].sort((a, b) => a - b).join()); return; }
      for (const c of near(tree[i])) { const y = Math.floor(c / 6), x = c % 6; if (tree.includes(c) || set.has(c) || R[y] === row[y] || C[x] === col[x] || near(c, 1).some(q => set.has(q))) continue;
        set.add(c); R[y]++; C[x]++; go(i + 1, set, R, C); set.delete(c); R[y]--; C[x]--; }
    };
    go(0, new Set(), Array(6).fill(0), Array(6).fill(0));
    if (sols.size === 1) return { N, tree, row, col, sol: [...Array(36).keys()].map(i => tent.has(i) ? 1 : 0), test: () => sols.size, answer: [...tent].sort((a, b) => a - b).join('-') };
  }
}
/* ---------- Zwei Farben (6×6) ---------- */
function duo(seed) {
  const r = rng(seed + '|duo'), L = []; for (let i = 0; i < 6; i++) { L.push([0, 1, 2, 3, 4, 5].map(k => i * 6 + k), [0, 1, 2, 3, 4, 5].map(k => k * 6 + i)); }
  const ok = (g, i) => [L[Math.floor(i / 6) * 2], L[(i % 6) * 2 + 1]].every(l => { const v = l.map(c => g[c]); return v.filter(x => x === 1).length <= 3 && v.filter(x => x === 2).length <= 3 && ![0, 1, 2, 3].some(k => v[k] && v[k] === v[k + 1] && v[k] === v[k + 2]); });
  const solve = (g, lim, rand) => { let n = 0, out = null; const go = () => { let best = -1, bo = null;
      for (let i = 0; i < 36; i++) if (!g[i]) { const o = [1, 2].filter(v => { g[i] = v; const k = ok(g, i); g[i] = 0; return k; }); if (!o.length) return; if (best < 0 || o.length < bo.length) { best = i; bo = o; if (o.length === 1) break; } }
      if (best < 0) { n++; out = g.slice(); return; } for (const v of rand ? r.shuffle(bo) : bo) { g[best] = v; go(); g[best] = 0; if (n >= lim) return; } }; go(); return { n, out }; };
  const seedG = Array(36).fill(0); r.shuffle([...Array(36).keys()]).slice(0, 5).forEach(i => { seedG[i] = 1 + r.int(2); if (!ok(seedG, i)) seedG[i] = 0; });
  let full = solve(seedG, 1, true).out || solve(Array(36).fill(0), 1, true).out, g = full.slice(), left = 36;
  for (const i of r.shuffle([...Array(36).keys()])) { if (left <= 11) break; const v = g[i]; g[i] = 0; if (solve(g.slice(), 2).n !== 1) g[i] = v; else left--; }
  return { N: 6, given: g, sol: full, test: () => solve(g.slice(), 2).n, answer: full.join('') };
}
/* ---------- Türme (4×4) ---------- */
const P4 = perms(4).map(p => p.map(x => x + 1)), see = a => { let m = 0, n = 0; for (const x of a) if (x > m) { m = x; n++; } return n; };
const LATIN = (() => { const o = []; for (const a of P4) for (const b of P4) { if (a.some((x, i) => x === b[i])) continue; for (const c of P4) { if (c.some((x, i) => x === a[i] || x === b[i])) continue; for (const d of P4) if (!d.some((x, i) => x === a[i] || x === b[i] || x === c[i])) o.push([...a, ...b, ...c, ...d]); } } return o; })();
const views = g => { const v = []; for (let i = 0; i < 4; i++) { const c = [0, 1, 2, 3].map(k => g[k * 4 + i]); v[i] = see(c); v[8 + i] = see(c.slice().reverse()); const w = g.slice(i * 4, i * 4 + 4); v[12 + i] = see(w); v[4 + i] = see(w.slice().reverse()); } return v; };   // oben 0-3, rechts 4-7, unten 8-11, links 12-15
const LVIEW = LATIN.map(views);
function towers(seed) {
  const r = rng(seed + '|tuerme');
  for (;;) { const k = r.int(LATIN.length), v = LVIEW[k]; const cnt = keep => LVIEW.filter(x => keep.every(i => x[i] === v[i])).length;
    let keep = r.shuffle([...Array(16).keys()]); if (cnt(keep) !== 1) continue; keep = minimise(keep, x => cnt(x) === 1, 7);
    return { sol: LATIN[k], edge: v.map((x, i) => keep.includes(i) ? x : 0), test: () => cnt(keep), answer: LATIN[k].join('') }; }
}
/* ---------- Pixelbild (7×8, gespiegelt) ---------- */
const runs = a => { const o = []; let n = 0; for (const x of [...a, 0]) if (x) n++; else if (n) { o.push(n); n = 0; } return o.length ? o : [0]; };
const LINES = {}; [7, 8].forEach(n => { for (let m = 0; m < 1 << n; m++) { const a = [...Array(n).keys()].map(i => m >> i & 1), k = n + ':' + runs(a); (LINES[k] ||= []).push(a); } });
function pixel(seed) {
  const W = 7, H = 8;
  for (let t = 0; ; t++) {
    const r = rng(seed + '|bild|' + t), g = Array(56).fill(0);
    for (let y = 0; y < H; y++) for (let x = 0; x < 4; x++) if (r() < .56) g[y * W + x] = g[y * W + 6 - x] = 1;
    const s = g.reduce((a, b) => a + b); if (s < 26 || s > 38) continue;
    const row = [...Array(H).keys()].map(y => runs(g.slice(y * W, y * W + W))), col = [...Array(W).keys()].map(x => runs([...Array(H).keys()].map(y => g[y * W + x])));
    if (row.concat(col).some(x => x[0] === 0) ) continue;
    const k = Array(56).fill(-1); let ch = 1;
    const line = (idx, key) => { const f = LINES[key].filter(a => idx.every((c, i) => k[c] < 0 || k[c] === a[i])); idx.forEach((c, i) => { if (k[c] < 0 && f.every(a => a[i] === f[0][i])) { k[c] = f[0][i]; ch = 1; } }); };
    while (ch) { ch = 0; for (let y = 0; y < H; y++) line([...Array(W).keys()].map(x => y * W + x), W + ':' + row[y]); for (let x = 0; x < W; x++) line([...Array(H).keys()].map(y => y * W + x), H + ':' + col[x]); }
    if (k.includes(-1)) continue;
    return { W, H, row, col, sol: g, test: () => 1, answer: g.join('') };
  }
}
/* ---------- Zahlenpfad (5×5) ---------- */
const NB5 = [...Array(25).keys()].map(i => DIRS.map(([a, b]) => [Math.floor(i / 5) + a, i % 5 + b]).filter(([y, x]) => y >= 0 && x >= 0 && y < 5 && x < 5).map(([y, x]) => y * 5 + x));
function path(seed) {
  const r = rng(seed + '|pfad'); let full = null;
  while (!full) { const g = Array(25).fill(0); let steps = 0; const go = (c, n) => { if (++steps > 3000) return false; g[c] = n; if (n === 25) return true; const o = r.shuffle(NB5[c].filter(x => !g[x])).sort((a, b) => NB5[a].filter(x => !g[x]).length - NB5[b].filter(x => !g[x]).length + (r() - .5)); for (const x of o) if (go(x, n + 1)) return true; g[c] = 0; return false; };
    if (go(r.pick([...Array(25).keys()].filter(i => i % 2 === 0)), 1)) full = g; }
  const count = giv => { const at = {}; giv.forEach((v, i) => { if (v) at[v] = i; }); const nums = Object.keys(at).map(Number).sort((a, b) => a - b), used = giv.map(v => v > 0); let n = 0;
    const d = (a, b) => Math.abs(Math.floor(a / 5) - Math.floor(b / 5)) + Math.abs(a % 5 - b % 5);
    const go = (c, k) => { if (n > 1) return; if (k === 25) { n++; return; } const nx = nums.find(x => x > k); if (nx && d(c, at[nx]) > nx - k) return;
      if (nx === k + 1) { if (d(c, at[nx]) === 1) go(at[nx], k + 1); return; } for (const x of NB5[c]) if (!used[x]) { used[x] = true; go(x, k + 1); used[x] = false; } };
    if (at[1] !== undefined) go(at[1], 1); return n; };
  const g = full.slice(); let left = 25;
  for (const i of r.shuffle([...Array(25).keys()])) { if (left <= 8) break; if (g[i] === 1 || g[i] === 25) continue; const v = g[i]; g[i] = 0; if (count(g) !== 1) g[i] = v; else left--; }
  return { given: g, sol: full, test: () => count(g), answer: full.join('-') };
}
/* ---------- Krimi: Wer war es? ----------
   In jeder Reihe und Spalte steht genau eine Figur, auch der Tatort zählt.
   Nur der Täter war im selben Raum wie der Tatort.
   Jeder Fall ist allein mit Logik lösbar; der Löser liefert auch die Tipps. */
const AB = 'ABCDEFGH';
const crimeCell = (n, i) => AB[i % n] + (Math.floor(i / n) + 1);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' oder ' + a[a.length - 1];
const zahl = n => ['', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'][n];
function floorplan(r, n, want) {
  let R = [[0, 0, n, n]];
  while (R.length < want + 2) { R.sort((a, b) => b[2] * b[3] - a[2] * a[3]); const k = r() < .75 ? 0 : r.int(Math.min(3, R.length)), [y, x, h, w] = R[k]; if (Math.max(h, w) < 3) continue; R.splice(k, 1);
    if (w > h || (w === h && r() < .5)) { const c = w > 3 ? 2 + r.int(w - 3) : 1 + r.int(2); R.push([y, x, h, c], [y, x + c, h, w - c]); } else { const c = h > 3 ? 2 + r.int(h - 3) : 1 + r.int(2); R.push([y, x, c, w], [y + c, x, h - c, w]); } }
  const g = Array(n * n); R.forEach(([y, x, h, w], k) => { for (let a = 0; a < h; a++) for (let b = 0; b < w; b++) g[(y + a) * n + x + b] = k; });
  const size = k => g.filter(v => v === k).length;
  while (new Set(g).size > want) { const ids = [...new Set(g)].sort((a, b) => size(a) - size(b)), a = ids[0], nb = new Set();
    g.forEach((v, i) => { if (v !== a) return; if (i % n < n - 1) nb.add(g[i + 1]); if (i % n) nb.add(g[i - 1]); nb.add(g[i + n]); nb.add(g[i - n]); }); nb.delete(a); nb.delete(undefined);
    const b = [...nb].sort((x, y) => size(x) - size(y))[0]; g.forEach((v, i) => { if (v === a) g[i] = b; }); }
  const ids = [...new Set(g)]; return g.map(v => ids.indexOf(v));
}
const BIN = ['same', 'row2', 'col2'];
function crimeCase(p) {              // Hilfswerte zu einem Fall
  const n = p.n, N = n * n; p.nb = [...Array(N).keys()].map(i => { const y = Math.floor(i / n), x = i % n; return DIRS.map(([a, b]) => [y + a, x + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => a * n + b).filter(j => p.room[j] === p.room[i]); });
  p.near = p.nb.map(l => new Set(l.map(j => p.obj[j]).filter(Boolean))); return p;
}
const crimeRow = (p, i) => Math.floor(i / p.n), crimeCol = (p, i) => i % p.n;
function one(p, c, i) { switch (c.t) { case 'on': return p.obj[i] === c.o; case 'near': return p.near[i].has(c.o); case 'far': return !p.near[i].has(c.o); case 'room': return p.room[i] === c.k; case 'notroom': return p.room[i] !== c.k; case 'row': return crimeRow(p, i) === c.v; case 'col': return crimeCol(p, i) === c.v; } return true; }
function two(p, c, i, j) { return c.t === 'same' ? p.room[i] === p.room[j] : c.t === 'row2' ? crimeRow(p, i) === crimeRow(p, j) + c.d : crimeCol(p, i) === crimeCol(p, j) + c.d; }
function clueText(p, c) {
  const G = c.g !== undefined ? p.names[c.g] : '', O = c.o && p.things[c.o], R = c.k !== undefined && p.rooms[c.k];
  switch (c.t) {
    case 'on': return O.on + '.'; case 'near': return `stand direkt neben ${O.dat}.`; case 'far': return `stand nicht neben ${O.dat}.`;
    case 'room': return `war ${R.im}.`; case 'notroom': return `war nicht ${R.im}.`;
    case 'row': return c.v === 0 ? 'stand in der obersten Reihe.' : c.v === p.n - 1 ? 'stand in der untersten Reihe.' : `stand in Reihe ${c.v + 1}.`;
    case 'col': return c.v === 0 ? 'stand in der Spalte ganz links.' : c.v === p.n - 1 ? 'stand in der Spalte ganz rechts.' : `stand in Spalte ${AB[c.v]}.`;
    case 'alone': return 'war ganz allein im Raum.'; case 'same': return `war im selben Raum wie ${G}.`;
    case 'row2': return `stand genau ${zahl(Math.abs(c.d))} ${Math.abs(c.d) === 1 ? 'Reihe' : 'Reihen'} ${c.d > 0 ? 'unter' : 'über'} ${G}.`;
    case 'col2': return `stand genau ${zahl(Math.abs(c.d))} ${Math.abs(c.d) === 1 ? 'Spalte' : 'Spalten'} ${c.d > 0 ? 'rechts' : 'links'} von ${G}.`;
  }
}
function crimeSolve(p, clues) {      // reine Logik, ohne Ausprobieren
  const n = p.n, Z = n - 1, F = [...Array(n).keys()], nm = f => f === Z ? p.scene : p.names[f], q = c => `«${p.names[c.f]} ${clueText(p, c)}»`, cc = i => crimeCell(n, i);
  const cand = F.map(f => p.free.filter(i => clues.every(c => c.f !== f || BIN.includes(c.t) || c.t === 'alone' || one(p, c, i)))), placed = Array(n).fill(false), steps = [];
  const cut = (f, keep) => { const a = cand[f].filter(keep); if (a.length === cand[f].length) return false; if (!a.length) throw 'X'; cand[f] = a; return true; };
  const rooms = f => new Set(cand[f].map(i => p.room[i])), sure = f => { const s = rooms(f); return s.size === 1 ? [...s][0] : -1; };
  const step = () => {
    for (const f of F) if (!placed[f] && cand[f].length === 1) { const i = cand[f][0]; placed[f] = true; const own = clues.filter(c => c.f === f && !BIN.includes(c.t) && c.t !== 'alone');
      for (const g of F) if (g !== f) cut(g, j => crimeRow(p, j) !== crimeRow(p, i) && crimeCol(p, j) !== crimeCol(p, i));
      return { f, cell: i, text: `${own.length ? own.map(q).join(' ') + ' ' : ''}${nm(f)} passt nur noch auf ${cc(i)}. Reihe ${crimeRow(p, i) + 1} und Spalte ${AB[i % n]} sind damit besetzt.` }; }
    for (const c of clues) if (BIN.includes(c.t)) for (const [a, b, ok] of [[c.f, c.g, (i, j) => two(p, c, i, j)], [c.g, c.f, (i, j) => two(p, c, j, i)]])
      if (cut(a, i => cand[b].some(j => crimeRow(p, i) !== crimeRow(p, j) && crimeCol(p, i) !== crimeCol(p, j) && ok(i, j)))) return { f: a, text: `${q(c)} Zusammen mit den Möglichkeiten für ${nm(b)} bleibt für ${nm(a)}: ${list(cand[a].map(cc))}.` };
    for (const c of clues) if (c.t === 'alone') { const R = sure(c.f);
      for (const g of F) if (g !== c.f) { if (R >= 0 && cut(g, i => p.room[i] !== R)) return { f: g, text: `${q(c)} Das war ${p.rooms[R].im}. ${nm(g)} kann also nicht dort sein.` }; const S = sure(g); if (S >= 0 && cut(c.f, i => p.room[i] !== S)) return { f: c.f, text: `${nm(g)} ist sicher ${p.rooms[S].im}. ${q(c)} Dieser Raum fällt für ${nm(c.f)} weg.` }; } }
    for (const c of clues) if (c.t === 'alone' && cut(Z, i => sure(c.f) !== p.room[i])) return { f: Z, text: `${q(c)} Darum liegt ${nm(Z)} nicht in diesem Raum.` };
    const V = sure(Z);
    if (V >= 0) { const inn = F.filter(f => f !== Z && sure(f) === V), may = F.filter(f => f !== Z && cand[f].some(i => p.room[i] === V)); if (inn.length > 1 || !may.length) throw 'X';
      if (inn.length === 1) for (const g of may) if (g !== inn[0] && cut(g, i => p.room[i] !== V)) return { f: g, text: `${nm(inn[0])} war mit dem Tatort ${p.rooms[V].im}. Mehr als ein Bär darf dort nicht sein, also auch nicht ${nm(g)}.` };
      if (!inn.length && may.length === 1 && cut(may[0], i => p.room[i] === V)) return { f: may[0], text: `Der Tatort ist ${p.rooms[V].im}. Nur ${nm(may[0])} kann noch dorthin.` }; }
    for (const R of rooms(Z)) { const inn = F.filter(f => f !== Z && sure(f) === R), may = F.some(f => f !== Z && cand[f].some(i => p.room[i] === R));
      if ((inn.length > 1 || !may) && cut(Z, i => p.room[i] !== R)) return { f: Z, text: inn.length > 1 ? `${inn.slice(0, 2).map(nm).join(' und ')} waren beide ${p.rooms[R].im}. Der Tatort hatte aber nur einen Besucher, liegt also woanders.` : `${p.rooms[R].name}: Dorthin kann kein Bär mehr. Der Tatort liegt also woanders.` }; }
    for (const [fn, lab] of [[crimeRow, v => 'Reihe ' + (v + 1)], [crimeCol, v => 'Spalte ' + AB[v]]]) for (let v = 0; v < n; v++) { const who = F.filter(f => cand[f].some(i => fn(p, i) === v)); if (!who.length) throw 'X'; if (who.length === 1 && cut(who[0], i => fn(p, i) === v)) return { f: who[0], text: `In ${lab(v)} kann nur noch ${nm(who[0])} stehen. Es bleibt: ${list(cand[who[0]].map(cc))}.` }; }
    for (const f of F) if (!placed[f]) for (const g of F) if (g !== f && cand[g].length < 7) { const bad = cand[f].filter(i => cand[g].every(j => crimeRow(p, j) === crimeRow(p, i) || crimeCol(p, j) === crimeCol(p, i))); if (bad.length && cut(f, i => !bad.includes(i))) return { f, text: `Stünde ${nm(f)} auf ${list(bad.map(cc))}, bliebe für ${nm(g)} kein Feld mehr. Das fällt weg.` }; }
    return null;
  };
  try { for (let k = 0; k < 400; k++) { const s = step(); if (!s) break; s.text = s.text.replace(/(^|[.] |» )([a-zäöü])/g, (m, a, b) => a + b.toUpperCase()); steps.push(s); } } catch (e) { if (e !== 'X') throw e; return { ok: false, steps }; }
  return { ok: placed.every(Boolean), steps, pos: cand.map(c => c[0]) };
}
function crimeCount(p, clues, lim = 2) {   // unabhängiger Zähler ohne Logik-Löser
  const n = p.n, Z = n - 1, pos = Array(n).fill(-1); let cnt = 0;
  const dom = [...Array(n).keys()].map(f => p.free.filter(i => clues.every(c => c.f !== f || BIN.includes(c.t) || c.t === 'alone' || one(p, c, i)))), ord = [...Array(n).keys()].sort((a, b) => dom[a].length - dom[b].length);
  const go = (k, R, C) => { if (cnt >= lim) return; if (k === n) { const rm = pos.map(i => p.room[i]); if (rm.filter(x => x === rm[Z]).length === 2 && clues.every(c => c.t !== 'alone' || rm.filter(x => x === rm[c.f]).length === 1)) cnt++; return; }
    const f = ord[k]; for (const i of dom[f]) { const a = 1 << crimeRow(p, i), b = 1 << crimeCol(p, i); if (R & a || C & b) continue; pos[f] = i; if (clues.every(c => !BIN.includes(c.t) || pos[c.f] < 0 || pos[c.g] < 0 || two(p, c, pos[c.f], pos[c.g]))) go(k + 1, R | a, C | b); pos[f] = -1; } };
  go(0, 0, 0); return cnt;
}
function crimeCheck(p, at) {          // erster Widerspruch einer vollen Aufstellung oder ''
  const n = p.n, Z = n - 1, nm = f => f === Z ? p.scene : p.names[f], up = t => t[0].toUpperCase() + t.slice(1);
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if (crimeRow(p, at[a]) === crimeRow(p, at[b])) return up(`${nm(a)} und ${nm(b)} stehen in derselben Reihe.`); if (crimeCol(p, at[a]) === crimeCol(p, at[b])) return up(`${nm(a)} und ${nm(b)} stehen in derselben Spalte.`); }
  for (const c of p.raw) { const ok = c.t === 'alone' ? at.every((i, g) => g === c.f || p.room[i] !== p.room[at[c.f]]) : BIN.includes(c.t) ? two(p, c, at[c.f], at[c.g]) : one(p, c, at[c.f]); if (!ok) return `«${p.names[c.f]} ${clueText(p, c)}» Das stimmt noch nicht.`; }
  const k = at.filter(i => p.room[i] === p.room[at[Z]]).length; return k === 2 ? '' : k < 2 ? 'Beim Tatort war noch niemand. Genau ein Bär gehört in diesen Raum.' : 'Beim Tatort sind zu viele Bären. Nur einer war dort.';
}
function crime(seed, w, cast, n = 7) {
  const things = w.things;
  for (let t = 0; t < 3000; t++) {
    const r = rng(seed + '|krimi|' + n + '|' + t), Z = n - 1, F = [...Array(n).keys()], room = floorplan(r, n, n - 1);
    const defs = r.shuffle(w.rooms).slice(0, n - 1), obj = Array(n * n).fill(''), N = n * n;
    defs.forEach((d, k) => { const c = r.shuffle(F.flatMap(y => F.map(x => y * n + x)).filter(i => room[i] === k)); const m = Math.min(c.length - 2, Math.round(c.length * .48)); for (let q = 0; q < m; q++) obj[c[q]] = r.pick([...d.pal]); });
    const p = crimeCase({ n, room, obj, rooms: defs, things, cast: r.shuffle(cast).slice(0, n - 1), scene: w.scene.name }); p.names = p.cast.map(c => c.name);
    p.free = [...Array(N).keys()].filter(i => !obj[i] || things[obj[i]].on);
    let pos = null; for (let k = 0; k < 40 && !pos; k++) { const cols = r.shuffle(F), who = r.shuffle(F), q = Array(n); let ok = true; F.forEach(y => { const c = y * n + cols[y]; q[who[y]] = c; if (!p.free.includes(c)) ok = false; }); if (ok && F.filter(f => room[q[f]] === room[q[Z]]).length === 2 && !obj[q[Z]]) pos = q; }
    if (!pos) continue;
    const thief = F.find(f => f !== Z && room[pos[f]] === room[pos[Z]]), pool = [];
    const add = (f, wgt, c) => pool.push({ f, w: wgt * (.5 + r()), ...c });
    F.slice(0, Z).forEach(f => { const i = pos[f];
      if (obj[i]) add(f, 3, { t: 'on', o: obj[i] }); p.near[i].forEach(o => add(f, 2.6, { t: 'near', o })); add(f, 1.7, { t: 'room', k: room[i] });
      add(f, .9, { t: 'row', v: crimeRow(p, i) }); add(f, .9, { t: 'col', v: crimeCol(p, i) });
      const o = r.pick(Object.keys(things).filter(x => obj.includes(x) && !p.near[i].has(x)) || []); if (o) add(f, .8, { t: 'far', o }); add(f, .8, { t: 'notroom', k: r.pick(defs.map((_, k) => k).filter(k => k !== room[i])) });
      if (F.every(g => g === f || room[pos[g]] !== room[i])) add(f, 2.2, { t: 'alone' });
      F.slice(0, Z).forEach(g => { if (g === f) return; const j = pos[g], dy = crimeRow(p, i) - crimeRow(p, j), dx = crimeCol(p, i) - crimeCol(p, j);
        if (room[i] === room[j]) add(f, 2.6, { t: 'same', g }); if (Math.abs(dy) < 4) add(f, 1.1, { t: 'row2', g, d: dy }); if (Math.abs(dx) < 4) add(f, 1.1, { t: 'col2', g, d: dx }); }); });
    pool.sort((a, b) => b.w - a.w);
    let cl = F.slice(0, Z).map(f => pool.find(c => c.f === f)), res = crimeSolve(p, cl);
    const pair = (a, b) => BIN.includes(a.t) && BIN.includes(b.t) && a.g === b.f && a.f === b.g;
    for (const c of pool) { if (res.ok) break; if (cl.includes(c) || cl.filter(x => x.f === c.f).length > 1 || cl.some(x => pair(x, c) || (x.f === c.f && x.t === c.t))) continue; cl.push(c); res = crimeSolve(p, cl); }
    if (!res.ok || cl.some((a, i) => cl.some((b, j) => j > i && pair(a, b)))) continue;
    for (let i = cl.length - 1; i >= 0; i--) { const x = cl.filter((_, j) => j !== i); if (x.some(c => c.f === cl[i].f) && crimeSolve(p, x).ok) cl = x; }
    if (cl.length > n + 2 || cl.filter(c => c.t === 'row' || c.t === 'col').length > 2 || cl.filter(c => c.t === 'row2' || c.t === 'col2').length > 3 || new Set(cl.map(c => c.t)).size < 4) continue;
    res = crimeSolve(p, cl); if (res.steps.length < n * 2) continue;
    return { ...p, at: pos, thief, crime: room[pos[Z]], clues: F.slice(0, Z).map(f => cl.filter(c => c.f === f).map(c => clueText(p, c).slice(0, -1)).join(' und ') + '.'), raw: cl, steps: res.steps, test: () => crimeCount(p, cl), answer: pos.join('-') + ':' + thief };
  }
  throw new Error('Kein Fall für ' + seed);
}
/* ---------- 5 · Der Codezettel ---------- */
const ALL = [...Array(1000).keys()].map(n => String(n).padStart(3, '0'));
function judge(code, g) {
  let hit = 0, near = 0; const a = [], b = [];
  for (let i = 0; i < 3; i++) if (code[i] === g[i]) hit++; else { a.push(code[i]); b.push(g[i]); }
  for (const x of b) { const i = a.indexOf(x); if (i >= 0) { near++; a.splice(i, 1); } }
  return [hit, near];
}
function note(seed, code) {
  const r = rng(seed + '|zettel|' + code), same = (x, c) => { const j = judge(x, c.g); return j[0] === c.hit && j[1] === c.near; };
  const count = cl => ALL.filter(x => cl.every(c => same(x, c))).length;
  for (let t = 0; ; t++) {
    let cl = [], left = ALL;
    while (left.length > 1 && cl.length < 9) {
      let best = null;
      for (let i = 0; i < 25; i++) {
        const g = r.pick(ALL), [hit, near] = judge(code, g);
        if (hit + near > 2 || hit > 1 || new Set(g).size < 3 || cl.some(c => c.g === g)) continue;
        const c = { g, hit, near }, l = left.filter(x => same(x, c));
        if (l.length < left.length && (!best || l.length < best.l.length)) best = { c, l };
      }
      if (!best) break; cl.push(best.c); left = best.l;
    }
    if (left.length !== 1) continue;
    cl = minimise(cl, x => count(x) === 1);
    if ((cl.length < 4 || cl.length > 6) && t < 200) continue;
    return { clues: r.shuffle(cl), count: () => count(cl), answer: code };
  }
}

/* ---------- Bonus · Die Lichter (mit Bärenfigur) ---------- */
const press = (s, i) => { const y = Math.floor(i / 5), x = i % 5; s[i] ^= 1; DIRS.forEach(([a, b]) => { if (y + a >= 0 && y + a < 5 && x + b >= 0 && x + b < 5) s[(y + a) * 5 + x + b] ^= 1; }); };
function lights(seed) {
  const r = rng(seed + '|licht'), sol = r.shuffle([...Array(25).keys()]).slice(0, 7), s = Array(25).fill(0);
  sol.forEach(i => press(s, i)); return s.some(x => x) ? { start: s, sol } : lights(seed + '+');
}

/* ---------- Bonus · Die Geheimakte (Abenteuertruhe): drei Siegel ---------- */
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const chiffre = (wort, code) => [...wort].map((c, i) => AZ[(AZ.indexOf(c) + +code[i % 3]) % 26]).join('');
/* Fünf Aussagen, genau N Lügen, ein Komplize. sag(i) ist wahr oder falsch bei Komplize a und Wahrheiten t */
const wahr = (s, i, a, t) => ({ ich: () => a !== i, war: () => a === s.j, nicht: () => a !== s.j, luegt: () => !t[s.j], ehrlich: () => t[s.j], oder: () => a === s.j || a === s.k })[s.v]();
function alibis(aus, N) { const L = []; for (let a = 0; a < 5; a++) for (let m = 0; m < 32; m++) { const t = [0, 1, 2, 3, 4].map(i => !!(m >> i & 1)); if (t.filter(x => !x).length === N && aus.every((s, i) => wahr(s, i, a, t) === t[i])) L.push({ a, t }); } return L; }
function aussagen(seed) {
  const r = rng(seed + '|komplize');
  for (let z = 0; z < 20000; z++) {
    const N = 2 + r.int(2), aus = [0, 1, 2, 3, 4].map(i => { const o = r.shuffle([0, 1, 2, 3, 4].filter(x => x !== i)), v = r.pick(['ich', 'war', 'nicht', 'luegt', 'luegt', 'ehrlich', 'oder']); return { v, j: o[0], k: o[1] }; });
    const V = aus.map(s => s.v); if (new Set(V).size < 4 || V.filter(v => v === 'ich').length > 1 || !V.some(v => v === 'luegt' || v === 'ehrlich') || new Set(aus.map(s => s.v + s.j)).size < 5) continue;
    const L = alibis(aus, N); if (L.length === 1) return { aus, N, a: L[0].a, t: L[0].t };
  }
  throw new Error('Keine Aussagen für ' + seed);
}
/* Schiebebild 3 x 3, 8 = leeres Feld. Immer lösbar, weil es vom fertigen Bild aus gemischt wird */
const nachbar = b => [b > 2 && b - 3, b < 6 && b + 3, b % 3 > 0 && b - 1, b % 3 < 2 && b + 1].filter(x => x !== false);
function foto(seed) { const r = rng(seed + '|foto'), f = [0, 1, 2, 3, 4, 5, 6, 7, 8]; let b = 8, alt = -1; for (let i = 0; i < 26; i++) { const n = r.pick(nachbar(b).filter(x => x !== alt)); f[b] = f[n]; f[n] = 8; alt = b; b = n; } return f.every((x, i) => x === i) ? foto(seed + '+') : f; }
function schub(f) {                  // bester nächster Zug (A*)
  const h = s => s.reduce((n, x, i) => x === 8 ? n : n + Math.abs(i % 3 - x % 3) + Math.abs((i / 3 | 0) - (x / 3 | 0)), 0), Q = [[], []], put = (s, g, z) => { const k = g + h(s); (Q[k] ||= []).push([s, g, z]); }, seen = new Set(); put(f, 0, -1);
  for (let k = 0; k < 60; k++) for (const L = Q[k] ||= []; L.length;) { const [s, g, z] = L.pop(), key = s.join(''); if (seen.has(key)) continue; seen.add(key); if (!h(s)) return z; const b = s.indexOf(8); for (const n of nachbar(b)) { const t = s.slice(); t[b] = t[n]; t[n] = 8; put(t, g + 1, z < 0 ? n : z); } }
  return -1;
}
function akte(world, seed) {
  const W = root.KBW.WELT[world], s = world + '|' + seed, fall = puzzles(seed, world)[3], cast = fall.cast.slice(0, 6);
  return { wort: rng(s + '|kennwort').pick(W.kennwort), dieb: cast[fall.thief], leute: cast.filter((_, i) => i !== fall.thief), foto: foto(s), ...aussagen(s) };
}
/* ---------- Truhennummern ---------- */
const enc = (n, len) => { let s = ''; for (let i = 0; i < len; i++) { s = ABC[n & 31] + s; n >>>= 5; } return s; };
const dec = s => [...s].reduce((n, c) => n * 32 + ABC.indexOf(c), 0);
const check = s => enc(sha(VERSION + '|pruef|' + s)[0] >>> 22, 2);
const WORLDS = ['labor', 'schiff', 'winter', 'casino', 'gummi', 'detektiv', 'tempel', 'orakel'];
function clean(t) { return String(t || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/U/g, 'V'); }
const pretty = t => t.slice(0, 5) + '-' + t.slice(5);
function key(seed, answers) { let h = VERSION + '|' + seed + '|' + answers.join('|'); for (let i = 0; i < 400; i++) h = hex(sha(h)); return parseInt(h.slice(0, 8), 16) & 1023; }
const KIND = { order, scale, pipes, tents, duo, towers, pixel, path };
/* W = Inhalte der Welt aus welten.js: W.kap = drei Rätselarten, danach immer Krimi und Codezettel */
function puzzles(seed, world) {
  const W = root.KBW.WELT[world], s = world + '|' + seed;
  const p = W.kap.map(k => ({ kind: k.art, ...KIND[k.art](s, k) }));
  p.push({ kind: 'crime', ...crime(s, W, root.KBW.CAST.filter(c => c.id !== world)) }); return p;
}
const answers = p => p.map(x => x.answer);
/* Werkstatt: Truhe anlegen */
function makeChest(world, seed, code) {
  if (!/^\d{3}$/.test(code)) throw new Error('Der Code braucht drei Ziffern.');
  const body = (WORLDS.indexOf(world) + 1) + seed;
  return body + enc((+code) ^ key(seed, answers(puzzles(seed, world))), 2) + check(body + enc((+code) ^ key(seed, answers(puzzles(seed, world))), 2));
}
/* Bärenfigur anlegen: B + Welt + Seriennummer + Prüfzeichen */
function makeBear(world, serial) { const b = 'B' + (WORLDS.indexOf(world) + 1) + serial; return b + enc(sha(VERSION + '|baer|' + b)[0] >>> 17, 3); }
/* Geheimakte: A + Welt + Rätselnummer der Truhe + Prüfzeichen */
function makeAkte(world, seed) { const b = 'A' + (WORLDS.indexOf(world) + 1) + seed; return b + enc(sha(VERSION + '|akte|' + b)[0] >>> 17, 3); }
function read(token) {
  const t = clean(token); if (t.length !== 10) return null;
  if (t[0] === 'A') { const b = t.slice(0, 7), w = WORLDS[+t[1] - 1]; return w && t === makeAkte(w, t.slice(2, 7)) ? { type: 'akte', world: w, seed: t.slice(2, 7), token: t } : null; }
  if (t[0] === 'B') { const b = t.slice(0, 7), w = WORLDS[+t[1] - 1]; return w && t.slice(7) === enc(sha(VERSION + '|baer|' + b)[0] >>> 17, 3) ? { type: 'bear', world: w, serial: t.slice(2, 7), token: t } : null; }
  const w = WORLDS[+t[0] - 1]; if (!w || check(t.slice(0, 8)) !== t.slice(8)) return null;
  return { type: 'chest', world: w, seed: t.slice(1, 6), lock: t.slice(6, 8), token: t };
}
/* Erst mit den vier richtigen Lösungen entsteht der Schlosscode */
function unlock(chest, ans) { return String((dec(chest.lock) ^ key(chest.seed, ans)) % 1000).padStart(3, '0'); }
const randomSeed = () => { const a = new Uint32Array(1); (root.crypto || require('crypto').webcrypto).getRandomValues(a); return enc(a[0] & 33554431, 5); };

const api = { sha, hex, rng, WORLDS, KIND, flow, pipesDone, rot, crime, crimeSolve, crimeCheck, crimeCell, clueText, note, judge, lights, press, puzzles, answers, makeChest, makeBear, makeAkte, akte, chiffre, alibis, nachbar, schub, read, unlock, pretty, clean, randomSeed };
if (typeof module !== 'undefined') { root.KB = api; module.exports = api; } else root.KB = api;
})(typeof window !== 'undefined' ? window : globalThis);
