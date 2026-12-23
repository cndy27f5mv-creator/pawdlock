/* Pawdlock – Oberfläche */
{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), W = KBW.WELT, IDS = KB.WORLDS;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const DEMO = { labor: '481', schiff: '372', winter: '605', casino: '729', gummi: '158', detektiv: '946', tempel: '263', orakel: '817' };
const COL = ['#ffb800', '#7fd6b0', '#ff7a5c', '#8fc4ff', '#fff3dc'];
let chest = null, P = null, S = null, w = null, X = null;      // X = laufendes Kapitel { p, d, won }
const theme = id => { const f = W[id].farbe, r = document.documentElement.style; for (const k in f) r.setProperty('--' + k, f[k]); $('meta[name=theme-color]')?.setAttribute('content', f.deep); };
const face = (id, extra = '') => `<img src="img/${id}-kopf.webp" alt="" ${extra}>`;
const smooth = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const go = t => { if (location.hash === '#' + t) route(); else location.hash = t; };
const save = () => { if (S) store.set(S.key, S); };
const say = t => { const m = $('#msg'); if (m) { m.textContent = t; if (t) shake($('#board')); } };

/* ---------- Start ---------- */
function home(err = '') {
  chest = S = X = null; theme('labor'); document.title = 'Pawdlock – die Rätseltruhe';
  const got = store.get('kb-baeren', {}), all = IDS.every(x => got[x]);
  app.innerHTML = `<header class="hero">${Art.scene()}<div class="wrap"><div class="txt"><a class="brand" href="#">${face('labor')}<span>Pawdlock <small>die Rätseltruhe</small></span></a>
  <h1>Das Geschenk, das geknackt werden will</h1><p>In der Truhe wartet etwas für dich. Der Bär hat den Code vergessen, also musst du ihn dir erknobeln.</p>
  <form class="code" id="f"><input id="nr" aria-label="Truhennummer" placeholder="Truhennummer" autocomplete="off" maxlength="14"><button class="btn">Los</button></form><p class="err" id="err" role="alert">${err}</p></div><div class="stage">${Art.chest(false)}<img class="bear" src="img/labor.webp" alt="Professor Zottel, ein zerzauster Bär mit roten Augen"></div></div></header>
  <section class="band cream"><div class="wrap"><h2>So kommst du an den Schatz</h2><div class="steps">${[['Scannen', 'Der QR-Code auf der Truhe öffnet genau dein Rätsel.'], ['Knobeln', 'Fünf Kapitel, etwa 45 bis 75 Minuten, allein oder zusammen.'], ['Einstellen', 'Deine Lösung ergibt drei Ziffern für das Schloss.'], ['Öffnen', 'Riegel ziehen, Deckel auf, Geschenk raus.']].map(([h, t], i) => `<div>${Art.step[i]}<h3>${h}</h3><p>${t}</p></div>`).join('')}</div></div></section>
  <section class="band"><div class="wrap"><h2>Acht Bären, acht Welten</h2><p>Tippe auf eine Welt und spiele ihre Probetruhe.</p><div class="worlds">${IDS.map(x => `<button data-a="demo" data-w="${x}" class="world on" style="background:${W[x].karte}"><h3>${W[x].titel}</h3><p>${W[x].kurz}</p><img src="img/${x}.webp" alt="" loading="lazy"><b class="tag">Spielen</b></button>`).join('')}</div>
  <div style="margin-top:64px"><h2>Deine Bärenbande</h2><p>Unter jeder Bärenfigur steckt ein eigener Code. Er schaltet ein Bonusrätsel frei und bringt den Bären in deine Sammlung. Hast du alle acht, öffnet sich die letzte Tür.</p><div class="seals">${IDS.map(x => `<div class="seal ${got[x] ? 'got' : ''}"><img src="img/${x}-kopf.webp" alt="${got[x] ? W[x].host + ' gesammelt' : 'Noch nicht gesammelt'}" loading="lazy"></div>`).join('')}</div>${all ? '<div class="acts"><a class="btn" href="#finale">Die letzte Tür öffnen</a></div>' : ''}</div></div></section>
  <footer><div class="wrap">Pawdlock speichert deinen Spielstand nur auf deinem Gerät. Keine Anmeldung, kein Tracking.</div></footer>`;
  $('#f').onsubmit = e => { e.preventDefault(); const t = KB.read($('#nr').value); if (!t) { $('#err').textContent = 'Diese Nummer gibt es nicht. Bitte prüfe die zehn Zeichen.'; shake($('#f')); } else go(t.token); };
}
function route() {
  const h = location.hash.slice(1); scrollTo(0, 0); save();
  if (!h) return home(); if (h === 'finale') return finale();
  const t = KB.read(h);
  if (!t) return home('Dieser Code ist unvollständig oder beschädigt. Scanne ihn nochmals oder tippe die Nummer ein.');
  if (t.type === 'bear') return bonus(t);
  chest = t; w = W[t.world]; theme(t.world); P = KB.puzzles(t.seed, t.world);
  const key = 'kb2-' + t.token; S = store.get(key, null) || { key, ch: 0, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {} };
  render();
}
setInterval(() => { if (S && S.ch > 0 && S.ch < 6 && !document.hidden) { S.secs++; const t = $('#time'); if (t) t.textContent = clock(S.secs); if (S.secs % 5 === 0) save(); } }, 1000);

/* ---------- Rahmen ---------- */
const bar = (id, mid, right) => `<div class="top"><div class="wrap"><a href="#" aria-label="Zur Startseite">${face(id)}</a>${mid}<div class="time" id="time">${right}</div></div></div>`;
const prog = () => COL.map((x, i) => Art.mini(x, S.done.includes(i + 1))).join('');
const isDone = () => X.done();
function render() {
  document.title = 'Pawdlock – ' + w.titel; const c = S.ch, id = chest.world;
  app.innerHTML = `<div class="game">${bar(id, `<div class="prog" role="img" aria-label="${S.done.length} von 5 Kapiteln gelöst">${prog()}</div>`, clock(S.secs))}<main id="m"></main></div>`;
  if (c === 0) return intro(); if (c === 6) return end();
  const p = P[c - 1], k = w.kap[c - 1]; X = { p, k, d: S.d[c] ||= {}, done: () => S.done.includes(c) };
  if (c < 4) { layout(id, k.titel, k.text, k.regel); KIND[k.art](); if (isDone()) X.win(); hints(); }
  else if (c === 4) { X.win = () => solved('Erwischt!', `${p.cast[p.thief].name} war allein mit dem Tatort ${p.rooms[p.crime].im} und rückt den Codezettel heraus.`); layout(id, ...w.krimi); crime(); }
  else { const t = P[3].cast[P[3].thief]; layout(t.id, 'Der Codezettel', `«${w.zettel}» Das sagt ${t.name}.`, 'Jede Zeile ist ein falscher Versuch. Daneben steht, wie gut er war. Nur ein Code passt zu allen Zeilen. Die Zahlenreihe ist dein Notizblock.'); note(); hints(); }
}
const layout = (id, h, text, rule = '') => { $('#m').innerHTML = `<div class="wrap level" id="lv"><div class="lead">${face(id)}<div><h2>${h}</h2><p>${text}</p></div></div><div class="board" id="board"></div><div class="paper" id="paper"><h3>So geht es</h3><p style="margin:8px 0 0">${rule}</p><div id="side"></div><div class="hint" id="hint"></div></div></div>`; };
function intro() {
  $('#m').innerHTML = `<section class="intro">${Art.scene(chest.world)}<div class="wrap"><div class="bubble"><h2>${w.intro[0]}</h2><p style="margin-top:12px">${w.intro[1]}</p><p>${w.intro[2]}</p><button class="btn" data-a="start">${w.los}</button></div><img class="bear" src="img/${chest.world}.webp" alt="${w.host}"></div></section>`;
}
function solved(h, t) {
  const c = S.ch; if (!S.done.includes(c)) S.done.push(c); save(); const pr = $('.prog'); if (pr) pr.innerHTML = prog();
  $('#hint') && ($('#hint').innerHTML = ''); $('#won')?.remove(); $('#msg') && ($('#msg').textContent = '');
  document.querySelectorAll('#board .acts').forEach(a => a.remove());
  $('#board').insertAdjacentHTML('beforeend', `<div class="won" id="won" style="margin-top:16px"><div><h3>${h}</h3><p>${t}</p></div><button class="btn" data-a="next">Weiter</button></div>`);
  $('#won').scrollIntoView({ block: 'center', behavior: smooth() }); $('#won button').focus({ preventScroll: true });
}
const foot = b => `<p class="msg" id="msg" role="status"></p>${b ? `<div class="acts"><button class="btn" data-a="check">${b}</button></div>` : ''}`;
const cluesHtml = l => `<ul class="clues">${l.map((t, i) => { const k = S.ch + '-' + i; return `<li><button data-a="off" data-k="${k}" class="${S.off[k] ? 'off' : ''}" aria-pressed="${!!S.off[k]}">${t}</button></li>`; }).join('')}</ul>`;
const fixCells = (n, a, b) => { const o = KB.rng(chest.seed + '|tipp|' + S.ch).shuffle([...Array(n).keys()]); return h => h > 2 ? o : o.slice(0, h === 1 ? a : h === 2 ? a + b : 0); };

/* ---------- Rätselarten ----------
   Jede setzt X.check (Lösung ok?), X.bad (Meldung), X.tips (drei Texte) und X.tip (Wirkung eines Tipps) */
const win = () => X.win(), fin = () => { X.win = () => solved(...X.k.ok); };
const KIND = {
  order() {
    fin(); const { p, k, d } = X; if (!d.o) { d.o = p.order.slice().sort((a, b) => ((a * 5 + 3) % 7) - ((b * 5 + 3) % 7)); d.sel = -1; if (d.o.join('') === p.answer) d.o.push(d.o.shift()); }
    const nm = i => k.items[i].name, soft = s => s.replace(/^(Akte )/, '$1<br>').replace(/(saft|honig|trunk|sud|tee|milch|flagge|kakao|sirup|zucker|keks)$/, '&shy;$1');
    X.draw = () => { $('#board').innerHTML = `<div class="shelf ${k.form}">${d.o.map((f, i) => `<button data-a="fl" data-i="${i}" class="${d.sel === i ? 'sel' : ''}" aria-label="Platz ${i + 1}: ${nm(f)}" aria-pressed="${d.sel === i}">${soft(nm(f))}${Art.item(k.form, f)}</button>`).join('')}</div>${foot(k.knopf)}`; }; X.draw();
    $('#side').innerHTML = cluesHtml(p.clues); X.check = () => d.o.join('') === p.answer; X.bad = 'Es rührt sich nichts. Mindestens ein Hinweis passt noch nicht.';
    const at = f => `${nm(f)}: Platz ${p.order.indexOf(f) + 1} von links.`; X.tips = () => [at(p.order[2]), at(p.order[4]), 'Von links: ' + p.order.map(nm).join(', ') + '.'];
  },
  scale() {
    fin(); const { p, k, d } = X, N = KBW.SET[k.set]; d.v ||= [0, 0, 0, 0];
    $('#board').innerHTML = `<div class="scales">${p.scales.map(c => Art.scale(c, k.set)).join('')}</div><div class="vals">${N.map((h, i) => `<div class="val">${Art.small(k.set, i)}<button data-a="vu" data-i="${i}" aria-label="${h} schwerer">+</button><output id="v${i}" aria-label="${h}">${d.v[i] || '–'}</output><button data-a="vd" data-i="${i}" aria-label="${h} leichter">–</button></div>`).join('')}</div>${foot(k.knopf)}`;
    X.check = () => d.v.join('') === p.answer; X.bad = 'Mindestens eine Waage kippt noch.'; const at = i => `${N[i]}: ${p.values[i]} Gramm.`; X.tips = () => [at(0), at(2), at(1) + ' ' + at(3)];
  },
  pipes() {
    fin(); const { p, k, d } = X; d.t ||= p.start.map(() => 0); d.fix ||= [];
    $('#board').innerHTML = `<div class="pipes">${p.start.map((_, i) => `<button data-a="pp" data-i="${i}" id="p${i}"></button>`).join('')}</div>${foot('')}`;
    X.draw = () => { const m = p.start.map((v, i) => d.fix.includes(i) ? p.cell[i] : KB.rot(v, d.t[i])), wet = KB.flow(5, 12, m);
      m.forEach((_, i) => { const b = $('#p' + i), fx = d.fix.includes(i); b.className = fx ? 'fix' : ''; b.innerHTML = `<svg viewBox="0 0 100 100" style="transform:rotate(${fx ? 0 : d.t[i] * 90}deg)">${Art.pipe(fx ? p.cell[i] : p.start[i], wet.has(i), i === 12, k.c)}</svg>`; b.setAttribute('aria-label', `Rohr ${i + 1}, ${wet.has(i) ? 'gefüllt' : 'leer'}${fx ? ', fest' : ''}`); });
      $('#msg').textContent = `${wet.size} von 25 Rohren sind gefüllt`; return wet.size === 25; }; X.draw();
    const ord = [12, 6, 18, 8, 16, 2, 10, 14, 22, 0]; X.tips = () => ['Fünf Rohre sitzen jetzt fest am richtigen Platz.', 'Nochmals fünf Rohre sind fest.', 'Alle Rohre sind gedreht.'];
    X.tip = n => { d.fix = n > 2 ? [...Array(25).keys()] : ord.slice(0, n * 5); if (X.draw()) win(); };
  },
  tents() { grid({ N: 6, H: 6, max: 2, given: i => X.p.tree.includes(i) ? 9 : 0, sol: X.p.sol.map(v => v || 2), eq: (a, s) => (a === 1) === (s === 1),
    show: v => v === 9 ? Art.tree(X.k.stern) : v === 1 ? Art.tent(X.k.stern) : v === 2 ? '<i>×</i>' : '', top: X.p.col, left: X.p.row, tip: [4, 6], words: ['Vier Felder sind verraten.', 'Sechs weitere Felder sind verraten.', 'Alles ist aufgedeckt.'], bad: () => cntOf(1) !== 7 ? `Es müssen sieben ${X.k.zelte} sein.` : `Mindestens ein ${X.k.zelt} steht noch falsch.` }); },
  duo() { grid({ N: 6, H: 6, max: 2, given: i => X.p.given[i], sol: X.p.sol, show: v => v ? Art.stone(X.k.form, v, X.k) : '', tip: [4, 6], words: ['Vier Felder sind gefüllt.', 'Sechs weitere Felder sind gefüllt.', 'Alles ist gefüllt.'], bad: () => cntOf(0) ? 'Da sind noch leere Felder.' : 'Mindestens ein Stein liegt falsch.' }); },
  towers() { const e = X.p.edge; grid({ N: 4, H: 4, max: 4, given: () => 0, sol: X.p.sol, show: v => v ? Art.tower(v) + `<b>${v}</b>` : '', top: e.slice(0, 4), right: e.slice(4, 8), bottom: e.slice(8, 12), left: e.slice(12), cls: 'big', tip: [2, 3], words: ['Zwei Türme stehen.', 'Drei weitere Türme stehen.', 'Alle Türme stehen.'], bad: () => cntOf(0) ? 'Da fehlen noch Türme.' : 'Mindestens ein Turm hat die falsche Höhe.' }); },
  pixel() { grid({ N: 7, H: 8, max: 2, given: () => 0, sol: X.p.sol.map(v => v || 2), eq: (a, s) => (a === 1) === (s === 1), show: v => v === 1 ? `<u style="background:${X.k.c}"></u>` : v === 2 ? '<i>×</i>' : '', top: X.p.col.map(c => c.join('<br>')), left: X.p.row.map(c => c.join(' ')), cls: 'px', tip: [8, 12], words: ['Acht Felder sind verraten.', 'Zwölf weitere Felder sind verraten.', 'Das ganze Bild ist da.'], bad: () => 'Das Bild stimmt noch nicht mit den Zahlen überein.' }); },
  path() {
    fin(); const { p, k, d } = X; d.v ||= p.given.slice(); d.sel ??= -1; d.fix ||= [];
    X.draw = () => { const used = new Set(d.v.filter(Boolean)); $('#board').innerHTML = `<div class="path">${d.v.map((v, i) => { const g = p.given[i] || d.fix.includes(i), ln = [[1, 'r'], [5, 'd']].map(([o, c]) => (o === 1 && i % 5 === 4) || i + o > 24 || !v || !d.v[i + o] || Math.abs(v - d.v[i + o]) !== 1 ? '' : `<s class="${c}"></s>`).join(''); return `<button data-a="ps" data-i="${i}" class="${g ? 'fix' : ''} ${d.sel === i ? 'sel' : ''}" aria-label="Feld ${i + 1}${v ? ', Zahl ' + v : ', leer'}">${ln}<b>${v || ''}</b></button>`; }).join('')}</div><div class="nums">${[...Array(25)].map((_, i) => i + 1).filter(n => !p.given.includes(n)).map(n => `<button data-a="pn" data-i="${n}" class="${used.has(n) ? 'off' : ''}">${n}</button>`).join('')}<button data-a="pn" data-i="0" aria-label="Feld leeren">⌫</button></div>${foot(k.knopf)}`; }; X.draw();
    X.check = () => d.v.join('-') === p.answer; X.bad = 'Der Weg hat noch eine Lücke oder einen Fehler.';
    const o = fixCells(25, 4, 5); X.tips = () => ['Vier Zahlen sind eingetragen.', 'Fünf weitere Zahlen sind eingetragen.', 'Der ganze Weg ist eingetragen.'];
    X.tip = n => { const F = (n > 2 ? [...Array(25).keys()] : o(9).filter(i => !p.given[i]).slice(0, n === 1 ? 4 : 9)); F.forEach(i => { const q = d.v.indexOf(p.sol[i]); if (q >= 0 && q !== i) d.v[q] = 0; d.v[i] = p.sol[i]; }); d.fix = F; X.draw(); };
  }
};
const cntOf = v => X.d.v.filter((x, i) => !X.g.given(i) && x === v).length;
function grid(g) {
  fin(); const { k, d } = X; X.g = g; const T = g.N * g.H; d.v ||= Array(T).fill(0); d.fix ||= []; const eq = g.eq || ((a, b) => a === b);
  X.draw = () => { const L = !!g.left, R = !!g.right, lab = v => v === 0 || v === undefined ? '' : v, zero = g.cls === 'big' ? lab : v => v;
    const cell = i => { const gv = g.given(i), fx = gv || d.fix.includes(i), v = gv || d.v[i]; return `<button data-a="gc" data-i="${i}" id="g${i}" class="${fx ? 'fix' : ''}" aria-label="Reihe ${Math.floor(i / g.N) + 1}, Spalte ${i % g.N + 1}, Wert ${v}">${g.show(v)}</button>`; };
    let h = ''; if (g.top) h += (L ? '<em></em>' : '') + g.top.map(v => `<em class="t">${zero(v)}</em>`).join('') + (R ? '<em></em>' : '');
    for (let y = 0; y < g.H; y++) h += (L ? `<em class="l">${zero(g.left[y])}</em>` : '') + [...Array(g.N).keys()].map(x => cell(y * g.N + x)).join('') + (R ? `<em>${zero(g.right[y])}</em>` : '');
    if (g.bottom) h += '<em></em>' + g.bottom.map(v => `<em>${zero(v)}</em>`).join('') + '<em></em>';
    $('#board').innerHTML = `<div class="grid ${g.cls || ''}" style="grid-template-columns:${L ? 'auto ' : ''}repeat(${g.N},1fr)${R ? ' auto' : ''}">${h}</div>${foot(k.knopf)}`; };
  X.draw(); X.check = () => [...Array(T).keys()].every(i => g.given(i) || eq(d.v[i], g.sol[i]));
  const o = fixCells(T, 0, 0); X.tips = () => g.words;
  X.tip = n => { const F = n > 2 ? [...Array(T).keys()].filter(i => !g.given(i)) : o(9).filter(i => !g.given(i)).slice(0, n === 1 ? g.tip[0] : g.tip[0] + g.tip[1]); F.forEach(i => { d.v[i] = g.sol[i]; }); d.fix = F; X.draw(); };
}

/* ---------- Krimi ---------- */
const badge = (p, f) => f === p.n - 1 ? { b: '!', bg: '#ffd3cf', name: p.kurz } : p.cast[f];
function crime() {
  const { p, d } = X, n = p.n, Z = n - 1; p.kurz = X.kurz || w.scene.kurz; d.at ||= Array(n).fill(-1); d.x ||= []; d.m ||= {}; d.mode ||= 'set'; d.sel ??= 0; d.log ||= []; d.hist ||= [];
  $('#lv').classList.add('krimi');
  $('#paper').innerHTML = `<h3>Die Aussagen</h3><div class="cards" id="cards"></div><details><summary>Spielregeln</summary><ul><li>In jeder Reihe und jeder Spalte steht genau eine Figur. ${p.scene[0].toUpperCase() + p.scene.slice(1)} zählt mit.</li><li>Nur ein Bär war mit dem Tatort im selben Raum: der Täter.</li><li>«Neben» heisst Seite an Seite im selben Raum, nicht schräg.</li><li>Auf Hocker, Kissen, Teppich und Ähnlichem darf man stehen. Auf Tisch, Kiste, Regal und anderen Hindernissen nicht.</li></ul></details>`;
  const av = f => f === Z ? `<svg viewBox="0 0 60 60">${Art.sceneIcon}</svg>` : face(p.cast[f].id);
  X.draw = () => {
    const done = isDone(), rows = new Set(), cols = new Set(); d.at.forEach(i => { if (i >= 0) { rows.add(Math.floor(i / n)); cols.add(i % n); } });
    const body = (x, y) => p.room.map((_, i) => { const f = d.at.indexOf(i), walk = p.free.includes(i), xs = d.x.includes(i), ms = Object.keys(d.m).filter(k => d.m[k].includes(i)), hit = !p.obj[i] || walk; let s = '';
      if (f >= 0) { const b = badge(p, f); s = `<rect x="${x(i) + 4}" y="${y(i) + 4}" width="52" height="52" rx="14" fill="${b.bg}" stroke="${INK}" stroke-width="3.4"/>${f === Z ? `<g transform="translate(${x(i) + 9} ${y(i) + 9}) scale(.7)">${Art.sceneIcon}</g>` : `<image href="img/${b.id}-kopf.webp" x="${x(i) + 6}" y="${y(i) + 5}" width="48" height="48"/><rect x="${x(i) + 38}" y="${y(i) + 38}" width="19" height="19" rx="7" fill="${INK}"/><text x="${x(i) + 47.5}" y="${y(i) + 52.5}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">${b.b}</text>`}`; }
      else if (walk && xs) s = `<path d="M${x(i) + 20} ${y(i) + 20}l20 20m0-20l-20 20" stroke="#a3140d" stroke-width="5" stroke-linecap="round"/>`;
      else if (walk && (rows.has(Math.floor(i / n)) || cols.has(i % n))) s = `<circle cx="${x(i) + 30}" cy="${y(i) + 30}" r="4.5" fill="${INK}" opacity=".42"/>`;
      if (f < 0 && ms.length) s += ms.map((k, q) => `<g transform="translate(${x(i) + 4 + q % 3 * 18} ${y(i) + 4 + Math.floor(q / 3) * 18})"><rect width="17" height="17" rx="5.5" fill="${badge(p, +k).bg}" stroke="${INK}" stroke-width="2"/><text x="8.5" y="13" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${badge(p, +k).b}</text></g>`).join('');
      return s + (hit ? `<rect class="hit" data-a="cc" data-i="${i}" x="${x(i)}" y="${y(i)}" width="60" height="60" fill="transparent" role="button" tabindex="0" aria-label="${KB.crimeCell(n, i)}, ${p.rooms[p.room[i]].name}${p.obj[i] ? ', ' + p.things[p.obj[i]].n : ''}${f >= 0 ? ', ' + badge(p, f).name : ''}"/>` : ''); }).join('');
    const chip = f => `<button data-a="cs" data-i="${f}" class="${d.sel === f ? 'sel' : ''} ${d.at[f] >= 0 ? 'used' : ''}" style="--c:${badge(p, f).bg}" aria-label="${badge(p, f).name}" aria-pressed="${d.sel === f}">${av(f)}<i>${badge(p, f).b}</i></button>`;
    $('#board').innerHTML = Art.plan(p, body) + (d.ask || done ? `<p class="msg" id="msg" role="status">Alle stehen richtig. Wer war beim Tatort?</p><div class="chips" style="--n:${Z}">${p.cast.map((b, f) => `<button data-a="ca" data-i="${f}" style="--c:${b.bg}" aria-label="${b.name}">${av(f)}<i>${b.b}</i></button>`).join('')}</div>`
      : `<div class="chips" style="--n:${n}">${[...Array(n).keys()].map(chip).join('')}</div><div class="tools">${[['set', 'Setzen'], ['mark', 'Kürzel'], ['no', 'Kreuz']].map(([m, t]) => `<button data-a="cm" data-m="${m}" class="${d.mode === m ? 'sel' : ''}" aria-pressed="${d.mode === m}">${t}</button>`).join('')}<button data-a="cu" ${d.hist.length ? '' : 'disabled'}>Zurück</button><button data-a="cx">Leeren</button></div><p class="msg" id="msg" role="status">${{ set: `${badge(p, d.sel).name}: Tippe auf ein Feld.`, mark: `Merke dir, wo ${badge(p, d.sel).name} stehen könnte.`, no: 'Markiere Felder, auf denen niemand steht.' }[d.mode]}</p>
      <div class="acts"><button class="btn" data-a="ck" ${d.at.includes(-1) ? 'disabled' : ''}>Prüfen</button><button class="btn alt small" data-a="ct">Nächster Schritt</button>${d.log.length > 2 ? '<button class="btn alt small" data-a="cl">Lösung zeigen</button>' : ''}</div>${d.log.length ? `<div class="tip"><b>Tipp ${d.log.length}</b><br>${d.log[d.log.length - 1]}</div>` : ''}`);
    $('#cards').innerHTML = [...Array(n).keys()].map(f => { const b = badge(p, f), k = 'c-' + f; return `<button data-a="cs" data-i="${f}" class="card ${d.sel === f && !done ? 'sel' : ''}"><span class="av" style="background:${b.bg}">${av(f)}</span><span class="bd"><b><i>${b.b}</i>${f === Z ? b.name : b.name}</b><em class="${d.at[f] >= 0 ? 'ok' : ''}">${f === Z ? 'Tatort' : 'Verdächtig'}${d.at[f] >= 0 ? ' · ' + KB.crimeCell(n, d.at[f]) : ''}</em>${f === Z ? `Gesucht ist, wo ${p.scene} lag. Nur der Täter war im selben Raum.` : p.names[f] + ' ' + p.clues[f]}</span></button>`; }).join('');
  };
  X.draw(); if (isDone()) X.win();
}
const snap = d => { d.hist.push(JSON.stringify([d.at, d.x, d.m])); if (d.hist.length > 40) d.hist.shift(); };

/* ---------- Codezettel ---------- */
function note() {
  const code = KB.unlock(chest, KB.answers(P)), N = KB.note(chest.seed, code), d = X.d, z = n => n === 1 ? 'Eine Ziffer' : 'Zwei Ziffern';
  d.v ||= [0, 0, 0]; d.no ||= [];
  const txt = c => !c.hit && !c.near ? 'Keine Ziffer stimmt.' : [c.hit ? `${z(c.hit)} am richtigen Platz.` : '', c.near ? `${z(c.near)} richtig, aber am falschen Platz.` : ''].join(' ');
  $('#board').innerHTML = `<div class="slip">${N.clues.map(c => `<div><b>${c.g}</b><span>${txt(c)}</span></div>`).join('')}</div><div class="pad" role="group" aria-label="Notizen: Ziffern streichen">${[...'0123456789'].map(x => `<button data-a="no" data-i="${x}" class="${d.no.includes(x) ? 'off' : ''}" aria-pressed="${d.no.includes(x)}">${x}</button>`).join('')}</div><div class="dials">${d.v.map((x, i) => `<div class="dial"><button data-a="du" data-i="${i}" aria-label="Ring ${i + 1} hoch">+</button><output id="d${i}">${x}</output><button data-a="dd" data-i="${i}" aria-label="Ring ${i + 1} runter">–</button></div>`).join('')}</div>${foot('Code prüfen')}`;
  X.check = () => d.v.join('') === code; X.win = () => { if (!S.done.includes(5)) S.done.push(5); S.ch = 6; save(); render(); scrollTo(0, 0); }; X.bad = 'Klemmt. Dieser Code widerspricht mindestens einer Zeile.'; X.tip = null;
  X.tips = () => [`Diese Ziffern kommen nicht vor: ${[...'0123456789'].filter(x => !code.includes(x)).slice(0, 4).join(', ')}.`, `Die erste Ziffer ist ${code[0]}.`, `Der Code ist ${code}.`];
}
function end() {
  const code = KB.unlock(chest, KB.answers(P)), h = S.hints.reduce((a, b) => a + b, 0);
  $('#m').innerHTML = `<section class="intro">${Art.scene(chest.world)}<div class="wrap" style="display:block"><div class="end" style="position:relative"><h1>Geknackt!</h1>${Art.chest(true, [...code], chest.world)}<div class="digits" aria-label="Dein Code">${code}</div><p style="font-size:20px;margin-top:12px">Stell die drei Ziffern am Schloss ein, zieh den Riegel nach links und öffne den Deckel.</p><div class="facts"><div><b>${clock(S.secs)}</b>Minuten</div><div><b>${h}</b>${h === 1 ? 'Tipp' : 'Tipps'}</div></div><p>«${w.ende}»<br>${w.host}</p><div class="acts" style="justify-content:center"><button class="btn alt" data-a="again">Nochmals spielen</button></div></div></div></section>`;
}
function hints() {
  if (isDone() || !X.tips) return; const n = S.hints[S.ch - 1], T = X.tips();
  $('#hint').innerHTML = `<div class="acts">${n < 3 ? `<button class="btn alt small" data-a="tip">${['Tipp zeigen', 'Zweiter Tipp', 'Lösung zeigen'][n]}</button>` : ''}</div>${T.slice(0, n).map(t => `<div class="tip">${t}</div>`).join('')}`;
}
/* ---------- Bonus und Finale ---------- */
function bonus(t) {
  save(); chest = S = X = null; const V = W[t.world]; theme(t.world); document.title = 'Pawdlock – Bonusrätsel'; const L = KB.lights(t.token), key = 'kb2-' + t.token, st = store.get(key, null) || { p: Array(25).fill(0) }; let tip = -1;
  const draw = () => {
    const s = L.start.slice(); st.p.forEach((v, i) => v && KB.press(s, i)); const left = s.filter(x => x).length, won = !left; let all = false;
    if (won) { const g = store.get('kb-baeren', {}); g[t.world] = t.serial; store.set('kb-baeren', g); all = IDS.every(x => g[x]); }
    app.innerHTML = `<div class="game">${bar(t.world, '<b style="margin:auto">Bonusrätsel</b>', '')}<div class="wrap level"><div class="lead">${face(t.world)}<div><h2>${won ? 'Willkommen in der Bande!' : 'Licht aus!'}</h2><p>${won ? V.host + ' gehört jetzt zu deiner Sammlung.' : V.bonus}</p></div></div>
    <div class="board" id="board">${won ? `<div class="won"><div><h3>Aus der Geheimakte</h3><p>«${V.akte}»</p></div><a class="btn" href="#${all ? 'finale' : ''}">${all ? 'Die letzte Tür öffnen' : 'Zur Sammlung'}</a></div>` : `<div class="lights">${s.map((v, i) => `<button data-l="${i}" class="${v ? 'on' : ''} ${tip === i ? 'tipon' : ''}" aria-label="Lampe ${i + 1}, ${v ? 'an' : 'aus'}"></button>`).join('')}</div><p class="msg" role="status">${left} ${left === 1 ? 'Lampe brennt' : 'Lampen brennen'} noch</p>`}</div>
    <div class="paper"><h3>So geht es</h3><p style="margin:8px 0 0">Jede Lampe schaltet sich selbst und ihre direkten Nachbarn um: oben, unten, links und rechts.</p>${won ? '' : '<div class="acts"><button class="btn alt small" data-b="tip">Tipp zeigen</button><button class="btn alt small" data-b="re">Neu beginnen</button></div>'}</div></div></div>`;
  };
  app.onclick = e => { const b = e.target.closest('[data-l],[data-b]'); if (!b) return;
    if (b.dataset.l) { st.p[b.dataset.l] ^= 1; tip = -1; } else if (b.dataset.b === 're') { st.p.fill(0); tip = -1; } else tip = [...Array(25).keys()].find(i => (L.sol.includes(i) ? 1 : 0) !== st.p[i]);
    store.set(key, st); draw(); };
  draw();
}
function finale() {
  const g = store.get('kb-baeren', {}); if (!IDS.every(x => g[x])) return home('Die letzte Tür öffnet sich erst mit allen acht Bären.');
  chest = null; w = W.labor; theme('tempel'); document.title = 'Pawdlock – die letzte Tür'; const seed = IDS.map(x => g[x]).join('');
  const V = { things: KBW.T, rooms: ['schiff', 'winter', 'casino', 'gummi', 'detektiv', 'tempel', 'orakel'].map((x, i) => W[x].rooms[i % 3]), scene: { name: 'die goldene Honigwabe' } }, key = 'kb2-finale-' + seed;
  S = store.get(key, null) || { key, ch: 4, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {} };
  X = { p: KB.crime(seed, V, KBW.CAST, 8), d: S.d[4] ||= {}, kurz: 'Wabe', done: () => S.done.includes(4) };
  X.win = () => { S.done.includes(4) || S.done.push(4); save(); const t = X.p.cast[X.p.thief].name; $('#board').innerHTML = `<div class="won"><div><h3>Die letzte Tür ist offen</h3><p>${t} hatte die Honigwabe versteckt, damit ihr alle zusammenkommt. Es gibt ein Fest, und du bist Ehrengast. Danke fürs Knacken!</p></div><a class="btn" href="#">Zur Bande</a></div>`; };
  app.innerHTML = `<div class="game">${bar('tempel', '<b style="margin:auto">Die letzte Tür</b>', clock(S.secs))}<main id="m"></main></div>`;
  layout('tempel', 'Das grosse Treffen', 'Alle acht Bären sind da, doch die goldene Honigwabe fehlt. Sieben Bären waren im Haus. Nur einer war mit der Wabe im selben Raum.'); crime();
}
/* ---------- Bedienung ---------- */
const step = (el, i, v) => { $('#' + el + i).textContent = v; };
const act = {
  demo(b) { const x = b.dataset.w, t = KB.makeChest(x, '7K3QF', DEMO[x]); try { localStorage.removeItem('kb2-' + t); } catch {} go(t); },
  start() { S.ch = 1; save(); render(); scrollTo(0, 0); }, next() { S.ch++; save(); render(); scrollTo(0, 0); },
  again() { S = { key: S.key, ch: 0, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {} }; save(); render(); scrollTo(0, 0); },
  off(b) { const k = b.dataset.k; S.off[k] = !S.off[k]; b.classList.toggle('off', S.off[k]); b.setAttribute('aria-pressed', S.off[k]); },
  check() { if (isDone()) return; X.check() ? win() : say(typeof X.bad === 'function' ? X.bad() : X.g ? X.g.bad() : X.bad); },
  tip() { S.hints[S.ch - 1]++; X.tip?.(S.hints[S.ch - 1]); hints(); },
  fl(b, i) { if (isDone()) return; const d = X.d; if (d.sel < 0) d.sel = i; else { [d.o[d.sel], d.o[i]] = [d.o[i], d.o[d.sel]]; d.sel = -1; } X.draw(); $(`.shelf button:nth-child(${i + 1})`).focus({ preventScroll: true }); },
  vu(b, i) { if (isDone()) return; const v = X.d.v; v[i] = v[i] % 9 + 1; step('v', i, v[i]); }, vd(b, i) { if (isDone()) return; const v = X.d.v; v[i] = v[i] <= 1 ? 9 : v[i] - 1; step('v', i, v[i]); },
  pp(b, i) { if (isDone() || X.d.fix.includes(i)) return; X.d.t[i]++; if (X.draw()) win(); },
  gc(b, i) { if (isDone() || X.g.given(i) || X.d.fix.includes(i)) return; X.d.v[i] = (X.d.v[i] + 1) % (X.g.max + 1); b.innerHTML = X.g.show(X.d.v[i]); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/Wert \d+/, 'Wert ' + X.d.v[i])); say(''); },
  ps(b, i) { if (isDone() || X.p.given[i] || X.d.fix.includes(i)) return; X.d.sel = i; X.draw(); },
  pn(b, n) { const d = X.d; if (isDone()) return; if (d.sel < 0) return say('Wähle zuerst ein leeres Feld.'); const q = d.v.indexOf(n); if (n && q >= 0) { if (d.fix.includes(q)) return; d.v[q] = 0; } d.v[d.sel] = n; X.draw(); },
  cs(b, i) { if (isDone()) return; const card = b.classList.contains('card'); X.d.sel = i; if (X.d.mode === 'no') X.d.mode = 'set'; X.draw(); if (card && innerWidth < 861) $('#board').scrollIntoView({ block: 'start', behavior: smooth() }); }, cm(b) { X.d.mode = b.dataset.m; X.draw(); },
  cc(b, i) { const d = X.d; if (isDone() || d.ask) return; snap(d); const was = d.at.indexOf(i);
    if (d.mode === 'no') { if (was < 0) d.x = d.x.includes(i) ? d.x.filter(v => v !== i) : [...d.x, i]; }
    else if (d.mode === 'mark') { const m = d.m[d.sel] ||= []; d.m[d.sel] = m.includes(i) ? m.filter(v => v !== i) : [...m, i]; }
    else if (was === d.sel) d.at[was] = -1; else { if (was >= 0) d.at[was] = -1; d.at[d.sel] = i; d.x = d.x.filter(v => v !== i); const nx = d.at.indexOf(-1); if (nx >= 0) d.sel = nx; } X.draw(); },
  cu() { const d = X.d; [d.at, d.x, d.m] = JSON.parse(d.hist.pop()); X.draw(); }, cx() { const d = X.d; snap(d); d.at = d.at.map(() => -1); d.x = []; d.m = {}; X.draw(); },
  ct() { const { p, d } = X, bad = d.at.findIndex((v, f) => v >= 0 && v !== p.at[f]); S.hints[3]++;
    if (bad >= 0) { const nm = bad === p.n - 1 ? p.scene : p.names[bad]; d.log.push(`${nm[0].toUpperCase() + nm.slice(1)} steht noch nicht richtig. Schau dir diese Figur nochmals an.`); return X.draw(); }
    d.st ??= -1; do d.st++; while (d.st < p.steps.length - 1 && d.at[p.steps[d.st].f] >= 0); const s = p.steps[Math.min(d.st, p.steps.length - 1)]; d.log.push(s.text); d.sel = s.f; if (d.st >= p.steps.length - 1) d.st = -1; X.draw(); },
  cl() { const { p, d } = X; S.hints[3]++; d.at = p.at.slice(); d.x = []; d.m = {}; d.ask = true; X.draw(); },
  ck() { const m = KB.crimeCheck(X.p, X.d.at); if (m) say(m); else { X.d.ask = true; X.draw(); } },
  ca(b, i) { if (isDone()) return; i === X.p.thief ? win() : say(`${X.p.names[i]} war nicht beim Tatort. Schau auf den Raum mit dem roten Zettel.`); },
  no(b, i) { const d = X.d, x = String(i); d.no = d.no.includes(x) ? d.no.filter(v => v !== x) : [...d.no, x]; b.classList.toggle('off'); b.setAttribute('aria-pressed', d.no.includes(x)); },
  du(b, i) { const v = X.d.v; v[i] = (v[i] + 1) % 10; step('d', i, v[i]); }, dd(b, i) { const v = X.d.v; v[i] = (v[i] + 9) % 10; step('d', i, v[i]); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; act[b.dataset.a](b, +b.dataset.i); save(); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.hit')) { e.preventDefault(); const i = e.target.dataset.i; e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); $(`.hit[data-i="${i}"]`)?.focus(); } });
addEventListener('hashchange', () => { app.onclick = null; route(); });
route();
}
