/* Pawdlock – Schwierigkeit «Knifflig»
   Frische Rätsel 1 bis 3, ein grosses Zusatzrätsel und ein Krimi mit 8 x 8 Feldern.
   Der Truhencode hängt nur an den normalen Rätseln (engine.js) und bleibt gleich. */
(function (root) {
const KB = root.KB, W = root.KBW.WELT, CAST = root.KBW.CAST, bereich = n => [...Array(n).keys()];

/* ---------- Gleichgewicht 8 x 8 ---------- */
function duo8(seed) {
  const N = 8, T = 64, r = KB.rng(seed + '|duo8'), L = [];
  for (let i = 0; i < N; i++) L.push(bereich(N).map(k => i * N + k), bereich(N).map(k => k * N + i));
  const passt = (g, i) => [L[Math.floor(i / N) * 2], L[(i % N) * 2 + 1]].every(l => { let a = 0, b = 0; for (let k = 0; k < N; k++) { const v = g[l[k]]; if (v === 1) a++; if (v === 2) b++; if (v && k > 1 && v === g[l[k - 1]] && v === g[l[k - 2]]) return false; } return a <= 4 && b <= 4; });
  const kann = (g, i) => [1, 2].filter(v => { g[i] = v; const k = passt(g, i); g[i] = 0; return k; });
  const loese = (g, max, zufall) => { let n = 0, out = null; const go = () => { let best = -1, bo = null;
    for (let i = 0; i < T; i++) if (!g[i]) { const o = kann(g, i); if (!o.length) return; if (best < 0 || o.length < bo.length) { best = i; bo = o; if (o.length === 1) break; } }
    if (best < 0) { n++; out = g.slice(); return; } for (const v of zufall ? r.shuffle(bo) : bo) { g[best] = v; go(); g[best] = 0; if (n >= max) return; } }; go(); return { n, out }; };
  /* Zufallsfeld über ein paar feste Startsteine */
  let voll = null; while (!voll) { const g = Array(T).fill(0); r.shuffle(bereich(T)).slice(0, 7).forEach(i => { g[i] = 1 + r.int(2); if (!passt(g, i)) g[i] = 0; }); voll = loese(g, 1, true).out; }
  const g = voll.slice(); let da = T; for (const i of r.shuffle(bereich(T))) { if (da <= 20) break; const v = g[i]; g[i] = 0; if (loese(g.slice(), 2).n !== 1) g[i] = v; else da--; }
  return { N, given: g, sol: voll, test: () => loese(g.slice(), 2).n };
}

/* ---------- Türme 5 x 5 ---------- */
const sicht = a => { let m = 0, n = 0; for (const x of a) if (x > m) { m = x; n++; } return n; };
const P5 = (() => { const o = [], go = (p, r) => { if (!r.length) o.push(p); else r.forEach((v, i) => go([...p, v], r.filter((_, j) => j !== i))); }; go([], [1, 2, 3, 4, 5]); return o.map(p => ({ p, l: sicht(p), r: sicht(p.slice().reverse()) })); })();
function tuerme5(seed) {
  const N = 5, r = KB.rng(seed + '|tuerme5');
  const zaehle = (e, vor, max = 2) => { let n = 0; const S = [], zeile = bereich(N).map(y => P5.filter(q => (!e[15 + y] || q.l === e[15 + y]) && (!e[5 + y] || q.r === e[5 + y]) && q.p.every((v, x) => !vor[y * N + x] || vor[y * N + x] === v)));
    const go = y => { if (y === N) { for (let x = 0; x < N; x++) { const c = S.map(q => q.p[x]); if ((e[x] && sicht(c) !== e[x]) || (e[10 + x] && sicht(c.slice().reverse()) !== e[10 + x])) return; } n++; return; }
      for (const q of zeile[y]) { if (S.some(s => s.p.some((v, x) => v === q.p[x]))) continue; S.push(q); go(y + 1); S.pop(); if (n >= max) return; } }; go(0); return n; };
  for (;;) {
    const S = []; const bau = () => { if (S.length === N) return true; for (const q of r.shuffle(P5)) { if (S.some(s => s.p.some((v, x) => v === q.p[x]))) continue; S.push(q); if (bau()) return true; S.pop(); } return false; }; bau();
    const sol = S.flatMap(q => q.p), sp = x => S.map(q => q.p[x]), edge = [...bereich(N).map(x => sicht(sp(x))), ...S.map(q => q.r), ...bereich(N).map(x => sicht(sp(x).reverse())), ...S.map(q => q.l)], given = Array(25).fill(0);
    /* zwei Türme stehen schon, dann so viele Randzahlen wie nötig */
    r.shuffle(bereich(25)).slice(0, 2).forEach(i => { given[i] = sol[i]; }); if (zaehle(edge, given) !== 1) continue;
    let da = 20; for (const i of r.shuffle(bereich(20))) { if (da <= 13) break; const v = edge[i]; edge[i] = 0; if (zaehle(edge, given) !== 1) edge[i] = v; else da--; }
    return { N, sol, edge, given, test: () => zaehle(edge, given) };
  }
}

/* ---------- Zahlenweg 6 x 6 ---------- */
const NB = bereich(36).map(i => [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([a, b]) => [Math.floor(i / 6) + a, i % 6 + b]).filter(([y, x]) => y >= 0 && x >= 0 && y < 6 && x < 6).map(([y, x]) => y * 6 + x));
function weg6(seed) {
  const T = 36, r = KB.rng(seed + '|weg6'); let voll = null;
  /* Start mit Schlangenlinie, dann Enden umhängen: ergibt immer einen vollen Weg */
  { let w = bereich(T).map(k => { const y = Math.floor(k / 6); return y * 6 + (y % 2 ? 5 - k % 6 : k % 6); }); for (let k = 0; k < 500; k++) { if (r() < .5) w.reverse(); const e = w[T - 1], z = r.pick(NB[e].filter(x => x !== w[T - 2])), i = w.indexOf(z); w = [...w.slice(0, i + 1), ...w.slice(i + 1).reverse()]; } voll = Array(T); w.forEach((c, k) => { voll[c] = k + 1; }); }
  const abst = (a, b) => Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) + Math.abs(a % 6 - b % 6); let zu = 0;
  const zaehle = giv => { const at = {}; giv.forEach((v, i) => { if (v) at[v] = i; }); const nr = Object.keys(at).map(Number).sort((a, b) => a - b), da = giv.map(v => v > 0); let n = 0; zu = 0;
    const go = (c, k) => { if (n > 1 || ++zu > 60000) return; if (k === T) { n++; return; } const nx = nr.find(x => x > k); if (nx && abst(c, at[nx]) > nx - k) return; if (nx === k + 1) { if (abst(c, at[nx]) === 1) go(at[nx], k + 1); return; } for (const x of NB[c]) if (!da[x]) { da[x] = true; go(x, k + 1); da[x] = false; } };
    go(at[1], 1); return zu > 60000 ? 9 : n; };
  const g = voll.slice(); let da = T; for (const i of r.shuffle(bereich(T))) { if (da <= 11) break; if (g[i] === 1 || g[i] === T) continue; const v = g[i]; g[i] = 0; if (zaehle(g) !== 1) g[i] = v; else da--; }
  return { N: 6, given: g, sol: voll, test: () => zaehle(g), answer: voll.join('-') };
}

/* ---------- Das Zusatzrätsel jeder Welt, zwischen Kapitel 3 und Krimi ---------- */
const d8 = (a, b) => `Fülle das Feld mit ${a} und ${b}. In jeder Reihe und Spalte liegen vier von jeder Sorte. Nie liegen drei gleiche direkt neben- oder untereinander.`;
const t5 = s => `Setze Türme mit 1 bis 5 ${s}. In jeder Reihe und Spalte kommt jede Höhe einmal vor. Die Zahl am Rand sagt, wie viele Türme man von dort sieht: Höhere verdecken niedrigere dahinter. Zwei Türme stehen schon.`;
const w6 = 'Verbinde 1 bis 36 zu einem Weg. Aufeinanderfolgende Zahlen liegen direkt neben- oder untereinander. Wähle ein Feld und dann die Zahl.';
const EXTRA = {
  labor: { art: 'duo', a: 'Säure', b: 'Lauge', c1: '#e1251b', c2: '#2f6fdb', form: 'pearl', titel: 'Die Gegenprobe', text: 'Bevor jemand verdächtigt wird, prüft der Professor die Beweise. Säure und Lauge müssen sich im ganzen Kasten die Waage halten.', ok: ['Neutral!', 'Keine Explosion. Dafür leuchten jetzt Pfotenabdrücke am Boden auf.'], knopf: 'Probe prüfen' },
  schiff: { art: 'towers', titel: 'Der Ausguck', text: 'Jemand hat die Fässer an Deck verschoben, damit man vom Ausguck nichts mehr sieht. Stell sie wieder richtig auf.', stock: 'Fässern', ok: ['Freie Sicht', 'Von oben sieht man eine nasse Spur quer über das Deck.'], knopf: 'Fässer aufstellen' },
  winter: { art: 'path', titel: 'Spuren im Schnee', text: 'Der Dieb ging 36 Schritte durch den Schnee und hat die meisten davon verwischt. Finde seinen ganzen Weg.', ok: ['Spur gefunden', 'Sie führt einmal um die Station und wieder hinein. Es war also jemand von drinnen.'], knopf: 'Spur verfolgen' },
  casino: { art: 'path', titel: 'Der Fluchtweg', text: 'Die Kameras haben nur einzelne Schritte aufgenommen. Setz die 36 Schritte durch den Spielsaal zusammen.', ok: ['Weg gefunden', 'Der Weg endet nicht am Ausgang. Der Dieb ist noch im Haus.'], knopf: 'Weg prüfen' },
  gummi: { art: 'duo', a: 'Himbeere', b: 'Zitrone', c1: '#e0457b', c2: '#ffcf33', form: 'pearl', titel: 'Die grosse Mischung', text: 'Die Presse öffnet das Lager nur für eine perfekte Mischung. Himbeere und Zitrone, genau halb und halb.', ok: ['Perfekt gemischt', 'Das Lager geht auf. In der Masse steckt ein Pfotenabdruck, der nicht von Glibber ist.'], knopf: 'Presse starten' },
  detektiv: { art: 'towers', titel: 'Die Aktenstapel', text: 'Der Dieb hat die Aktenstapel umgebaut, um sich dahinter zu verstecken. Stell die Szene nach.', stock: 'Akten', ok: ['Szene nachgestellt', 'Von hier aus war das Geständnis gut zu sehen. Der Dieb kannte sich aus.'], knopf: 'Szene prüfen' },
  tempel: { art: 'towers', titel: 'Die Pagoden', text: 'Im Hof stehen 25 Pagoden, und jede hat ihren Platz. Erst wenn alle stimmen, öffnet sich der Gästeflügel.', stock: 'Stockwerken', ok: ['Der Flügel öffnet sich', 'Dahinter sitzen sieben Gäste. Alle schauen ganz unschuldig durch ihre Masken.'], knopf: 'Pagoden prüfen' },
  orakel: { art: 'path', titel: 'Der rote Faden', text: 'Ich spüre einen Faden, der durch 36 Träume führt. An manchen Stellen ist er noch zu fassen.', ok: ['Der Faden hält', 'Am Ende hängt eine Klammer. Mit der war mein Orakelbuch zugebunden.'], knopf: 'Faden ziehen' }
};
const MACH = { duo: duo8, towers: tuerme5, path: weg6 };
Object.values(EXTRA).forEach(k => { k.gross = 1; k.regel = k.art === 'duo' ? d8(k.a, k.b) : k.art === 'towers' ? t5(k.stock) : w6; });

/* Grosser Krimi. Der Täter bleibt derselbe Bär wie im normalen Fall, weil Codezettel und Geheimakte ihn nennen. */
function fall(s, welt, taeter) {
  const wer = CAST.filter(c => c.id !== welt); let best = null;
  for (let k = 0; k < 3; k++) { const c = KB.crime(s + '|' + k, W[welt], wer, 8); if (!best || c.steps.length > best.c.steps.length) best = { c, k }; }
  const alt = best.c.cast[best.c.thief].id; if (alt === taeter) return best.c;
  const tausch = wer.slice(), a = tausch.findIndex(c => c.id === alt), b = tausch.findIndex(c => c.id === taeter); [tausch[a], tausch[b]] = [tausch[b], tausch[a]];
  return KB.crime(s + '|' + best.k, W[welt], tausch, 8);
}
function raetsel(seed, welt, normal) {
  const s = welt + '|' + seed + '|knifflig', t = normal[3].cast[normal[3].thief].id;
  return { p: [...W[welt].kap.map(k => ({ kind: k.art, ...KB.KIND[k.art](s, k) })), { kind: 'crime', ...fall(s, welt, t) }], extra: MACH[EXTRA[welt].art](s) };
}
root.Knifflig = { raetsel, EXTRA, TIPPS: 3, duo8, tuerme5, weg6 };
})(window);
