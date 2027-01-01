/* Pawdlock – Oberfläche */
{
const $ = (s, r = document) => r.querySelector(s), app = $('#app'), W = KBW.WELT, IDS = KB.WORLDS.slice(0, 8);   // die neunte Welt gehört nur zur Special Edition
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const PROBE = KB.makeChest('labor', 'PR8BE', '000'), SCHLOSS = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M6 13V8a6 6 0 0 1 12 0v5" fill="none" stroke="currentColor" stroke-width="4"/><rect x="2" y="12" width="20" height="14" rx="4" fill="currentColor"/></svg>';   // Probe: nur das erste Kapitel, führt zu keinem echten Code
const COL = ['#ffb800', '#7fd6b0', '#ff7a5c', '#8fc4ff', '#fff3dc'];
/* Knifflig: Kapitel 3.5 ist das Zusatzrätsel. H = die knifflige Fassung dieser Truhe */
let H = null; const hart = () => H?.t === chest.token ? H : (H = { t: chest.token, ...Knifflig.raetsel(chest.seed, chest.world, P) }), fest = () => chest?.world === Bande.ID && !S.akte, hi = () => fest() ? S.wo === 'tafel' ? 21 : S.wo === 'zettel' ? 22 : S.wo === 'krimi' ? 3 : 5 + +S.wo[0] * 2 + (S.wo[2] === 'g') : ({ 3.5: 5, 4.2: 6, 4.4: 7, 4.6: 8 })[S.ch] ?? S.ch - 1, summe = () => S.hints.reduce((x, y) => x + (y || 0), 0), vorratT = () => fest() ? 6 : Knifflig.TIPPS, rest = () => Math.max(0, vorratT() - summe()), tippsGesamt = () => summe() + (S.mehr || 0);
/* Reihenfolge einer Truhe: drei Rätsel der Welt, (knifflig: Zusatzrätsel 3.5), Krimi 4, die Jagd nach dem Komplizen 4.2 Foto, 4.4 Geheimwort, 4.6 Aussagen, Codezettel 5 */
const REIHE = () => S.hart ? [1, 2, 3, 3.5, 4, 4.2, 4.4, 4.6, 5] : [1, 2, 3, 4, 4.2, 4.4, 4.6, 5];
/* Komplize dieser Truhe. Sein Geheimwort ist ein anderes als das in der Geheimakte, der Schlüssel dazu ist die Uhrzeit auf dem Foto. */
let KO = null; const komplize = () => { if (KO?.token === chest.token) return KO; const B = KB.akte(chest.world, chest.seed), z = KB.rng(chest.world + '|' + chest.seed + '|uhrzeit'), h = 1 + z.int(4), m = 1 + z.int(5), e = 1 + z.int(9), wort = z.pick(w.kennwort.filter(x => x !== B.wort)); return KO = { ...B, token: chest.token, wort, vor: 1, ziffern: `${h}${m}${e}`, zeit: `0${h}:${m}${e}`, geheim: KB.chiffre(wort, `${h}${m}${e}`), mit: B.leute[B.a] }; };
const stufe = () => S.probe || Digital.istDigital(chest) ? '' : `<fieldset class="k-stufe"><legend>Wie schwer soll es sein?</legend>${(fest() ? [[0, 'Normal', 'So viele Tipps du willst'], [1, 'Knifflig', 'Schwerere Rätsel, ein grösserer Krimi, nur sechs Tipps']] : [[0, 'Normal', 'Acht Rätsel, so viele Tipps du willst'], [1, 'Knifflig', 'Neun Rätsel, ein grösserer Krimi, nur drei Tipps']]).map(([v, n, s]) => `<button type="button" data-a="stufe" data-i="${v}" aria-pressed="${!!S.hart === !!v}"><b>${n}</b><span>${s}</span></button>`).join('')}</fieldset>`;
let DG = null;      // digitale Truhe: { n, v, m } aus dem Link
let chest = null, P = null, S = null, w = null, X = null;      // X = laufendes Kapitel { p, d, won }
const theme = id => { const f = W[id].farbe, r = document.documentElement.style; for (const k in f) r.setProperty('--' + k, f[k]); $('meta[name=theme-color]')?.setAttribute('content', f.deep); };
const face = (id, extra = '') => `<img src="img/${id}-kopf.webp" alt="" ${extra}>`;
const smooth = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const go = t => { if (location.hash === '#' + t) route(); else location.hash = t; };
const save = () => { if (S) store.set(S.key, S); };
const say = (t, still) => { const m = $('#msg'); if (m) { m.textContent = t; if (t && !still) shake($('#board')); } };
/* Truhen aus den gekauften PDFs: Online warten dieselben Rätsel wie auf dem Papier, damit die Tipps passen */
const PAPIER = new Set(['PX01Q', 'PX003', 'PX00X', 'PX009', 'PX001', 'PX004', 'PX00B', 'PX007']), neuW = id => PAPIER.has(chest?.seed) ? undefined : Neu.WELT[id];
const kleid = p => { const T = Thema.KRIMI[chest?.world]; if (T) { p.boden = T.boden; p.rahmen = T.rahmen; } return T; };

/* ---------- Start ---------- */
const FUSS = `<footer><div class="wrap"><nav aria-label="Fussbereich"><a href="#">Start</a><a href="#spielwiese">Spielwiese</a><a href="#truhen">Produkte</a><a href="#" onclick="event.preventDefault()" data-a="hin" data-w="herkunft">Woher kommen die Bären?</a><a href="${SHOP.etsy}" target="_blank" rel="noopener">Etsy-Shop</a><a href="mailto:${SHOP.mail}">${SHOP.mail}</a></nav><p>Gespielt wird hier, verkauft wird auf Etsy. Pawdlock speichert deinen Spielstand nur auf deinem Gerät. Keine Anmeldung, kein Tracking.</p><p>© 2027 Pawdlock. Unsere Texte, Rätsel und Gestaltung sind nur für den privaten Gebrauch. Bitte nicht kopieren oder weiterverkaufen. Die Bärenfiguren gehören zu den Killabears, dafür gelten deren eigene Rechte.</p></div></footer>`;
const anmelden = () => { $('#f').onsubmit = e => { e.preventDefault(); const t = KB.read($('#nr').value); if (!t) { $('#err').textContent = 'Diese Nummer gibt es nicht. Bitte prüfe die zehn Zeichen.'; shake($('#f')); } else go(t.token); }; };
/* Startseite: Bühne, Übersicht, Ablauf, Kaufhinweis */
function home(err = '') {
  chest = S = X = null; theme('labor'); document.title = 'Pawdlock – Rätseltruhe mit Zahlenschloss, das Geschenk zum Knacken';
  app.innerHTML = `${Start.html()}<section class="band trailer" id="film"><div class="wrap"><div><h2>Jede Truhe beginnt mit einem Film</h2><p>Neun Welten, acht Bären und jedes Mal ein verschwundener Code. Wer steckt dahinter? Das findest du in den Rätseln heraus.</p><div class="acts"><a class="btn" href="#probe">Zottels Film ansehen und losrätseln</a></div></div><video controls playsinline preload="none" poster="video/trailer.jpg" aria-label="Trailer: kurze Ausschnitte aus allen neun Welten"><source src="video/trailer.mp4?v=59" type="video/mp4"></video></div></section>${Start.finder()}<section class="band cream so" id="so"><div class="wrap"><h2>So kommst du an den Schatz</h2><p>So geht es mit der Truhe aus dem 3D-Drucker. Die digitale Truhe faltest du aus Papier, und den Code schreibst du aufs Schloss: <a href="#digital" style="color:inherit">so geht die digitale</a>.</p>${Ablauf.html()}</div></section>${Start.wohin(err)}${Start.kaufen()}${Start.herkunft()}${FUSS}`;
  Ablauf.start();
  let neu = false; try { neu = !err && !sessionStorage.getItem('intro') && !matchMedia('(prefers-reduced-motion:reduce)').matches; sessionStorage.setItem('intro', 1); } catch {} Start.start(neu);
  anmelden(); if (err) setTimeout(() => $('#ueb')?.scrollIntoView(), 60);
}
/* Bereich 1: alles zum Spielen */
/* Regal: gefundene Fundstücke, gespeichert auf dem Gerät. Der Regalcode nimmt sie auf ein anderes Gerät mit. */
const Regal = (() => {
  const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', da = () => store.get('kb-funde', {}), bb = () => store.get('kb-baeren', {});
  const pruef = (n, k = 'regal') => { let h = KB.sha(`pawdlock-${k}|${n}`)[0] >>> 12, s = ''; for (let i = 0; i < 3; i++) { s += ABC[h & 31]; h >>>= 5; } return s; };
  const bits = g => IDS.reduce((a, x, i) => a | (g[x] ? 1 << i : 0), 0), zwei = n => ABC[n >> 5] + ABC[n & 31];
  /* Sammelcode: S, dann Fundstücke, Bären und drei Prüfzeichen */
  const code = () => { const k = zwei(bits(da())) + zwei(bits(bb())); return 'S' + k + pruef(k, 'sammlung'); };
  const lies = t => { const c = t.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''), z = i => ABC.indexOf(c[i]) * 32 + ABC.indexOf(c[i + 1]); if ([...c].some(x => !ABC.includes(x))) return null;
    if (/^S.{7}$/.test(c)) return z(1) < 256 && z(3) < 256 && pruef(c.slice(1, 5), 'sammlung') === c.slice(5) ? [z(1), z(3)] : null;
    return /^F.{5}$/.test(c) && z(1) < 256 && pruef(z(1)) === c.slice(3) ? [z(1), 0] : null; };
  const neu = w => { const g = da(); if (!g[w]) { g[w] = 1; store.set('kb-funde', g); } };
  const innen = () => { const g = da(), n = IDS.filter(x => g[x]).length, b = IDS.filter(x => bb()[x]).length;
    return `<h2>Dein Regal</h2><p>${n === 8 ? 'Alle acht Fundstücke beisammen. Die ganze Bande ist dir etwas schuldig!' : 'Knack eine Truhe, egal ob gedruckt oder digital, und ihr Fundstück landet hier.'}</p><b class="r-n">${n} von 8 gefunden</b><ul>${IDS.map(x => `<li class="${g[x] ? 'da' : ''}"><img src="img/fund-${x}.webp" alt="" loading="lazy"><span>${g[x] ? FUND[x].n : 'Noch verschollen'}</span></li>`).join('')}</ul>
    <div class="r-um" id="sichern">${n + b ? `<div><h3>Sammlung sichern</h3><p>Deine Sammlung liegt nur in diesem Browser, ein Konto brauchst du nicht. Mach ein Foto vom Code, dann geht nichts verloren. Nach jedem neuen Fund gibt es einen neuen Code.</p><b class="r-code">${code().replace(/^(.{4})/, '$1-')}</b></div>` : ''}<form data-r><h3>Sammlung zurückholen</h3><label>Sammelcode eintippen<input maxlength="10" autocomplete="off" placeholder="z. B. S0A1-02K7"></label><button class="btn small">Übernehmen</button><p class="err" role="alert"></p></form></div>`; };
  document.addEventListener('submit', e => { const f = e.target.closest('[data-r]'); if (!f) return; e.preventDefault(); const n = lies(f.querySelector('input').value); if (!n) { f.querySelector('.err').textContent = 'Dieser Code stimmt nicht. Ein Sammelcode beginnt mit S und hat acht Zeichen.'; return; } const g = bb(); IDS.forEach((x, i) => { if (n[0] >> i & 1) neu(x); if (n[1] >> i & 1) g[x] ||= 'SAMML'; }); store.set('kb-baeren', g); const y = scrollY; $('#bande') ? spielwiese() : ($('#regal .wrap').innerHTML = innen()); scrollTo(0, y); $('#regal .r-n').setAttribute('role', 'status'); });
  return { neu, code, lies, html: () => `<section class="band regal" id="regal"><div class="wrap">${innen()}</div></section>` };
})();
function spielwiese() {
  chest = S = X = null; theme('labor'); document.title = 'Spielwiese – Pawdlock'; const got = store.get('kb-baeren', {}), all = IDS.every(x => got[x]);
  app.innerHTML = `${Start.seite('spielwiese', 'Spielwiese', 'Hier wird geknobelt. Starte deine Truhe, probier ein Rätsel aus oder schau in die acht Welten.', [['start', 'Losspielen'], ['digi', 'Digitale Truhe'], ['welten', 'Acht Welten'], ['regal', 'Fundstücke'], ['bande', 'Bärenbande']])}
  <section class="band cream" id="start"><div class="wrap sp"><div class="sp-k"><h2>Ich habe einen Code</h2>${Start.woCode()}${Start.nummer('')}</div><div class="sp-k sp-g"><div><h2>Einfach mal probieren</h2><p>Das erste Rätsel aus Professor Zottels Labor ist gratis.</p><a class="btn" href="#probe">Gratis spielen</a></div><img src="img/labor.webp" alt=""></div></div></section>
  <section class="band digi" id="digi"><div class="wrap"><div><h2>Die digitale Truhe</h2><p>Kein Warten auf die Post: Rätsel und Papiertruhe als PDF zum Ausdrucken, dazu die Truhe in 3D am Bildschirm. Zum Selberknacken oder Verschenken.</p><div class="acts"><a class="btn" href="#digital">Zur digitalen Truhe</a></div></div><img src="img/linie-digital.webp" alt="Papiertruhe und die Truhe auf einem Handy" loading="lazy"></div></section>
  <section class="band" id="welten"><div class="wrap"><h2>Acht Bären, acht Welten</h2><p>Jede Welt beginnt mit einem kurzen 3D-Film. Danach warten Rätsel, die es nur dort gibt. Der Krimi und der Codezettel gehören immer dazu, aber überall anders.</p><div class="worlds">${IDS.map((x, i) => `<button data-a="${i ? 'zu' : 'probe'}" data-w="${x}" class="world ${i ? '' : 'on'}" style="background:${W[x].karte}"><h3>${W[x].titel}</h3><p>${W[x].kurz}</p><img src="img/${x}.webp" alt="" loading="lazy">${i ? '<span class="zu"></span>' : ''}<b class="tag">${i ? SCHLOSS + 'In der Truhe' : 'Anspielen'}</b></button>`).join('')}</div><button class="neunte" data-s="special" style="background:${W.bande.karte}"><img src="img/bande.webp" alt="" loading="lazy"><span><b>Und eine neunte Welt</b>In der Special Edition treffen sich alle acht Bären zum Fest. Sechzehn Türen warten, und du entscheidest über den Weg.</span></button></div></section>
  ${Regal.html()}
  <section class="band cream" id="bande"><div class="wrap"><h2>Deine Bärenbande</h2><p>Zu jeder Bärenfigur gehört ein Code. Er öffnet das Geheimzimmer dieses Bären, mit drei Rätseln, die in keiner Truhe vorkommen. Auch die Abenteuertruhe bringt dir ihren Bären. Hast du alle acht, öffnet sich die letzte Tür.</p><b class="r-n">${IDS.filter(x => got[x]).length} von 8 Bären</b><div class="seals">${IDS.map(x => `<div class="seal ${got[x] ? 'got' : ''}"><img src="img/${x}-kopf.webp" alt="${got[x] ? W[x].host + ' gesammelt' : 'Noch nicht gesammelt'}" loading="lazy"></div>`).join('')}</div>${all ? '<div class="acts"><a class="btn" href="#finale">Die letzte Tür öffnen</a></div>' : ''}</div></section>${FUSS}`;
  anmelden();
}
/* Bereich 2: alles zu den Produkten */
function truhen() {
  chest = S = X = null; theme('labor'); document.title = 'Produkte – Pawdlock';
  app.innerHTML = `${Start.seite('truhen', 'Produkte', 'Für Erwachsene oder für Kids: Wähle aus, dreh es in 3D und gestalte selber. Kaufen kannst du auf Etsy.', [['finder', 'Was suchst du?'], ['linie', 'Truhen und Bären'], ['kids', 'Kids'], ['malbuch', 'Malbuch'], ['funde', 'Fundstücke'], ['echt', 'Fotos'], ['farben', 'Farben'], ['bau', 'Selber gestalten'], ['kaufen', 'Wo kaufen?'], ['extras', 'Ideen']])}${Start.finder()}${Start.linie()}${Start.kids()}${Start.malbuch()}${Start.funde()}${Start.echt()}${Start.farbwelt()}${Start.bau()}${Start.kaufen()}${Start.extras()}${FUSS}`;
  Start.start(false);
}
function route() {
  const [h, dz = ''] = location.hash.slice(1).split('~'); scrollTo(0, 0); save(); DG = dz[0] === 'd' ? Digital.auf(dz.slice(1)) : null; Musik.welt('');
  if (!h) return home(); if (h === 'finale') return finale(); if (h === 'probe') return probe(); if (/^(spielwiese|regal|bande)$/.test(h)) { spielwiese(); if (h !== 'spielwiese') requestAnimationFrame(() => $('#' + h).scrollIntoView()); return; } if (h === 'truhen') return truhen(); if (h === 'digital') return digital();
  const t = KB.read(h);
  if (!t) return home('Dieser Code ist unvollständig oder beschädigt. Scanne ihn nochmals oder tippe die Nummer ein.');
  if (t.type === 'digital') return zugang(t); if (t.type === 'bear') return bonus(t); if (t.type === 'akte') return akte(t);
  chest = t; w = W[t.world]; theme(t.world); P = KB.puzzles(t.seed, t.world);
  const key = 'kb2-' + t.token; S = store.get(key, null) || { key, ch: 0, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {} };
  render();
}
/* ---------- Digitale Truhe ---------- */
const sauber = t => (t || '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const digiBar = () => { document.title = 'Digitale Truhe – Pawdlock'; chest = S = X = null; };
function digital() {
  digiBar(); theme('labor');
  app.innerHTML = `<header class="s-kopfz dg">${Start.nav('spielwiese')}<div class="wrap dg-b"><div><h1>Die digitale Truhe</h1><p>Eine Truhe aus Papier zum Selberfalten, dazu immer neue Rätsel. Du entscheidest: am Handy spielen oder auf Papier drucken.</p><form class="code" id="f"><input id="nr" aria-label="Zugangscode" placeholder="Zugangscode" autocomplete="off" maxlength="14"><button class="btn">Öffnen</button></form><p class="err" id="err" role="alert"></p><div class="acts"><a class="btn alt" href="#probe">Gratis anspielen</a><a class="btn alt" href="${SHOP.artikel.digital || SHOP.etsy}" target="_blank" rel="noopener">Auf Etsy ansehen</a></div></div><div class="dg-3d" id="d3"><img src="img/truhe-dunkel.webp" alt="" class="b-post"></div></div></header>
  <section class="band cream" id="papier"><div class="wrap"><h2>Ausdrucken, basteln, knacken</h2><p>Auf Etsy wählst du deinen Bären und lädst das PDF mit der Papiertruhe und deinem Zugangscode herunter. Die Rätsel erstellst du hier. Jede Truhe hat andere, Lösungen aus dem Internet helfen also nicht.</p><div class="pa-b"><img src="img/papier-zu.webp" alt="Gefaltete Papiertruhe mit Schloss und zwei Siegeln"><div class="pa-s"><img src="img/papier-1.webp" alt="Seite mit der Vorgeschichte" loading="lazy"><img src="img/papier-2.webp" alt="Seite mit dem Krimi" loading="lazy"><img src="img/papier-3.webp" alt="Bastelbogen der Truhe" loading="lazy"></div></div><ol class="dg-s"><li><b>Zugangscode eingeben</b>Er steht in deinem PDF. Oben eintippen, öffnen, fertig.</li><li><b>Papier oder Handy</b>Auf Papier sind es fünf Rätsel in einem Heft zum Ausdrucken. Am Handy sind es acht, mit Tipps und einer Truhe in 3D.</li><li><b>Verschenken</b>Truhe falten, Geschenk hineinlegen, Siegel darauf. Das Heft oder die Karte mit dem QR-Code gibst du mit.</li><li><b>Immer neu</b>Mit deinem Code bekommst du so viele Truhen, wie du willst, jede mit anderen Rätseln.</li></ol></div></section>${Regal.html()}${FUSS}`;
  anmelden(); const z = [1, 4, 7]; Start.buehne($('#d3'), { ring: (i, r) => t3?.dreh(i, r) }).then(t => t3 = t); let t3 = null;
}
function zugang(t) {
  digiBar(); const key = 'kb-zug-' + t.token, st = store.get(key, null) || { w: '', l: [] }; const fest = /^DW([1-8])PDF/.exec(t.token); if (fest && !st.w) { st.w = IDS[fest[1] - 1]; store.set(key, st); } theme(st.w || 'labor'); let sel = st.w || '';
  const kopf = (h, p) => `<header class="s-kopfz dg">${Start.nav('spielwiese')}<div class="wrap dg-b"><div><h1>${h}</h1><p>${p}</p></div><div class="dg-3d" id="d3"><img src="img/truhe-dunkel.webp" alt="" class="b-post"></div></div></header>`;
  let t3 = null; const los = n => Start.buehne($('#d3'), { welt: sel || 'labor', name: n, ring: (i, r) => t3?.dreh(i, r) }).then(x => t3 = x);
  if (!st.w) {
    app.innerHTML = kopf('Welche Welt soll es sein?', 'Dein Code gilt für eine Welt. Tippe auf einen Bären und schau dir die Geschichte an.') + `<section class="band cream"><div class="wrap"><div class="w-welt dg-w">${IDS.map(x => `<button data-z="${x}" style="background:${W[x].karte}" aria-label="${W[x].titel}" aria-pressed="false">${face(x)}</button>`).join('')}</div><div class="dg-info" id="di"></div></div></section>${FUSS}`; los();
    app.onclick = e => { const b = e.target.closest('[data-z],[data-ok]'); if (!b) return; if (b.dataset.ok) { st.w = sel; store.set(key, st); app.onclick = null; return zugang(t); }
      sel = b.dataset.z; app.querySelectorAll('[data-z]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#di').innerHTML = `<h2>${W[sel].titel}</h2><p>${W[sel].intro[1]}</p><button class="btn" data-ok="1">Diese Welt nehmen</button>`; t3?.schild(sel); }; return;
  }
  app.innerHTML = kopf('Deine digitale Truhe', `${W[st.w].titel} gehört dir. Willst du selber knobeln oder jemandem eine Freude machen?`) + `<section class="band cream"><div class="wrap sp"><div class="sp-k sp-g"><div><h2>Selber spielen</h2><p>Du bekommst jedes Mal neue Rätsel. Den Code kennt niemand, auch du nicht.</p><div class="acts"><button class="btn" data-z="ich">Am Bildschirm spielen</button><button class="btn alt" data-z="papier">Auf Papier drucken</button></div><p class="klein">Bildschirm: acht Rätsel mit Tipps. Papier: fünf Rätsel in einem Heft, 8 Seiten A4.</p></div><img src="img/${st.w}.webp" alt=""></div>
  <form class="sp-k dg-f" id="gf"><h2>Verschenken</h2><p>Alle Felder sind freiwillig.</p><label>Name auf dem Schild<input id="gn" maxlength="14" autocomplete="off" placeholder="z. B. FÜR LENA"></label><label>Von wem?<input id="gv" maxlength="24" autocomplete="off" placeholder="z. B. Jan"></label><label>Nachricht unter dem doppelten Boden<textarea id="gm" maxlength="240" rows="3" placeholder="Ein Gruss, ein Gutscheincode oder wo das Geschenk versteckt ist"></textarea></label><button class="btn">Geschenk erstellen</button><div id="gl" role="status"></div></form></div>${st.l.length ? `<div class="wrap dg-l"><h2>Deine Truhen auf diesem Gerät</h2><ul>${st.l.map(x => `<li><a href="#${x.h}">${sauber(x.n) || 'Selber gespielt'}</a><span>${x.d}${Digital.istDigital(KB.read(x.h.split('~')[0])) ? ` · <a href="papier.html?m=${x.n ? 'geschenk' : 'selber'}#${x.h}">Heft</a>${x.n ? ` · <a href="papier.html?m=karte#${x.h}">Karte</a>` : ''}` : ''}</span></li>`).join('')}</ul></div>` : ''}</section>${FUSS}`; los();
  const merke = (h, n) => { st.l.unshift({ h, n, d: new Date().toLocaleDateString('de-CH') }); st.l.length = Math.min(st.l.length, 12); store.set(key, st); };
  app.onclick = e => { const b = e.target.closest('[data-z],[data-g]'); if (!b) return; if (b.dataset.z === 'ich') { const h = Digital.neu(st.w).t + '~d'; merke(h, ''); app.onclick = null; go(h); }
    if (b.dataset.z === 'papier') { const h = Digital.neu(st.w).t + '~d'; merke(h, ''); location.href = 'papier.html?m=selber#' + h; }
    if (b.dataset.g) { const u = $('#gu').value, k = () => navigator.clipboard.writeText(u).then(() => { b.textContent = 'Kopiert'; }).catch(() => { $('#gu').select(); }); b.dataset.g === 'teil' && navigator.share ? navigator.share({ title: 'Eine Truhe für dich', text: 'Ich habe eine verschlossene Truhe für dich. Bekommst du sie auf?', url: u }).catch(() => {}) : k(); } };
  $('#gn').oninput = e => t3?.schild(st.w, e.target.value.trim().toLocaleUpperCase('de-CH'));
  $('#gf').onsubmit = e => { e.preventDefault(); const o = { n: $('#gn').value.trim(), v: $('#gv').value.trim(), m: $('#gm').value.trim() }, c = Digital.neu(st.w), h = c.t + '~d' + Digital.pack(o); merke(h, o.n || 'Geschenk');
    $('#gl').innerHTML = `<p class="g-code">Nur für dich: Der Code ist <b>${c.code}</b>. Er gehört nur zu diesem Geschenk. Erstellst du ein neues, gibt es auch einen neuen Code.</p><ol class="g-weg"><li><b>Truhe falten:</b> Seiten 2 bis 4 in deinem PDF von Etsy.</li><li><b>Code aufschreiben:</b> ${c.code} ins helle Feld, das Schloss verdeckt ihn.</li><li><b>Geschenk hinein</b> und mit den Siegeln zukleben.</li><li><b>Rätsel dazugeben:</b> Wähle hier, wie gerätselt wird.</li></ol><div class="g-wahl"><a class="btn" target="_blank" href="papier.html?m=geschenk#${h}">Rätselheft drucken</a><span>Fünf Rätsel auf Papier, 8 Seiten. Ganz ohne Bildschirm.</span><a class="btn alt" target="_blank" href="papier.html?m=karte#${h}">Karte mit QR-Code drucken</a><span>Acht Rätsel am Handy. Die Karte legst du zur Truhe.</span></div><label>Oder als Link verschicken<input id="gu" readonly value="${location.origin + location.pathname}#${h}"></label><div class="acts"><button type="button" class="btn small" data-g="kopie">Link kopieren</button>${navigator.share ? '<button type="button" class="btn alt small" data-g="teil">Teilen</button>' : ''}</div><p class="klein">Name und Nachricht stecken im Link selbst und werden nirgends gespeichert. Schreib keine Passwörter hinein.</p>`; $('#gl').scrollIntoView({ block: 'nearest', behavior: smooth() }); };
}
function digiStart() {
  $('#m').innerHTML = `<section class="dg-buehne"><div class="wrap dg-b"><div><h1>${DG.n ? sauber(DG.n) : w.titel}</h1><p>${DG.v ? `${sauber(DG.v)} hat dir eine verschlossene Truhe geschickt.` : 'Diese Truhe ist verschlossen.'} Drei Ziffern öffnen sie.</p><p>«${w.intro[1]}»</p>${stufe()}<div class="acts"><button class="btn" data-a="start">${w.los}</button><button class="btn alt small" data-a="vor">Was ist passiert?</button></div></div><div class="dg-3d" id="d3"><img src="img/truhe-dunkel.webp" alt="" class="b-post"></div></div></section>`;
  let t3 = null; Start.buehne($('#d3'), { welt: chest.world, name: DG.n, ring: (i, r) => t3?.dreh(i, r) }).then(t => t3 = t);
}
function digiEnde() {
  const nurD = Digital.istDigital(chest), code = KB.unlock(chest, KB.answers(P)), hz = tippsGesamt(), A2 = KB.akte(chest.world, chest.seed), ak = KB.makeAkte(chest.world, chest.seed); store.set('kb-digi-' + ak, { c: KB.chiffre(A2.wort, code) });
  $('#m').innerHTML = `<section class="dg-buehne ende"><div class="wrap dg-b"><div id="dt"></div><div class="dg-3d" id="d3"><img src="img/truhe-dunkel.webp" alt="" class="b-post"></div></div></section>`; let t3 = null;
  const zeig = () => { if (S.geh) Regal.neu(chest.world); $('#dt').innerHTML = !S.geh ? `<h1>Geknackt!</h1><p>${S.hart ? 'Knifflig geschafft! ' : ''}${clock(S.secs)} Minuten, ${hz} ${hz === 1 ? 'Tipp' : 'Tipps'}. Aber die Truhe ist leer. Oder doch nicht? Im Boden ist ein auffälliges Astloch.</p><button class="btn" id="dc">Auf das Astloch drücken</button>`
      : `<h1>Doch nicht leer!</h1><p class="e-fund"><img src="img/fund-${chest.world}.webp" alt=""><span>Da liegt <b>${FUND[chest.world].m}</b>. ${FUND[chest.world].s}<br><a href="#regal">Steht jetzt in deinem Regal</a></span></p>${DG.m ? `<div class="brief"><b>Für dich</b><p>${sauber(DG.m).replace(/\n/g, '<br>')}</p>${DG.v ? `<i>${sauber(DG.v)}</i>` : ''}</div>` : ''}${nurD ? `<p>«${w.ende}»</p>` : `<div class="brief akt"><b>Geheimakte</b><p>«${w.ende}» Darunter steht ein verschlüsseltes Wort:</p><strong>${KB.chiffre(A2.wort, code)}</strong></div>`}<div class="acts">${nurD ? '' : `<a class="btn" href="#${ak}">Zweiten Fall lösen</a>`}${S.hart || nurD ? '' : '<button class="btn alt" data-a="nochhart">Jetzt knifflig spielen</button>'}<button class="btn alt" data-a="again">Nochmals spielen</button></div>`;
    $('#dc') && ($('#dc').onclick = () => { S.geh = 1; save(); t3?.geheim(1); setTimeout(zeig, t3 ? 1500 : 0); }); };
  zeig(); Start.buehne($('#d3'), { welt: chest.world, name: DG.n, code: [...code].map(Number), auf: true, weit: 1.2, gruss: !!DG.m }).then(t => { t3 = t; if (S.geh) setTimeout(() => t?.geheim(1), 900); });
}
/* ---------- Anspielen: ein Kapitel, dann der Cliffhanger ---------- */
function probe() {
  chest = KB.read(PROBE); w = W.labor; theme('labor'); P = KB.puzzles(chest.seed, 'labor');
  S = store.get('kb2-probe', null); if (!S || S.ch > 1) S = { key: 'kb2-probe', ch: 0, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {}, probe: 1 };
  render();
}
function neugier() {
  const p = P[3], n = p.n; kleid(p);
  $('#m').innerHTML = `<div class="wrap tz"><div><h1>Ein Dieb war im Labor!</h1><p style="font-size:19px;margin-top:14px">Der Kühlschrank ist offen, und jetzt merkt es auch der Professor: Sein Rezept mit dem Truhencode ist weg. Sechs Bären waren letzte Nacht hier. <b>Einer von ihnen war es.</b></p><div class="verd">${p.cast.slice(0, 6).map(b => `<span style="background:${b.bg}">${face(b.id)}</span>`).join('')}</div>
  <p>Wer es war, erfährst du in der ganzen Truhe. Es gibt sie zum Ausdrucken und Falten${SHOP.gedruckt ? '' : ', bald auch'} aus dem 3D-Drucker. Am Ende hast du drei Ziffern, und die Truhe geht auf.</p><div class="acts"><a class="btn" href="${SHOP.digital('labor')}" target="_blank" rel="noopener">Diese Truhe auf Etsy</a><button class="btn alt" data-a="hin" data-w="finder">Alle Truhen ansehen</button><button class="btn alt" data-a="hin" data-w="f">Ich habe einen Code</button></div></div>
  <div><div class="fall">${Art.plan(p, () => '')}<div><b>Wer hat das<br>Rezept gestohlen?</b></div></div><ul class="fehlt">${[Neu.WELT.labor.kurz[1], Neu.WELT.labor.kurz[2], 'Der Krimi mit sechs Verdächtigen', ...Neu.WELT.labor.kurz.slice(3), 'Der Codezettel', 'Die Truhe und was darin steckt'].map(t => `<li>${SCHLOSS}${t}</li>`).join('')}</ul></div></div>`;
}
function blick(x) {
  const V = W[x]; $('dialog')?.remove(); document.body.insertAdjacentHTML('beforeend', `<dialog aria-labelledby="dt"><div class="dk" style="background:${V.karte}"><h2 id="dt">${V.titel}</h2><p>«${V.intro[1]}»</p><img src="img/${x}.webp" alt="${V.host}"></div><div class="du"><b>Das wartet in dieser Truhe</b><ul>${(Neu.WELT[x] ? [...Neu.WELT[x].kurz.slice(0, 3), 'Ein Krimi: ' + V.krimi[0], ...Neu.WELT[x].kurz.slice(3)] : [...V.kap.map(k => k.titel), 'Ein Krimi: ' + V.krimi[0], 'Die Jagd nach dem Komplizen']).map(t => `<li>${SCHLOSS}${t}</li>`).join('')}</ul><p>Diese Welt bekommst du mit deiner Truhe: zum Ausdrucken sofort${SHOP.gedruckt ? ' oder gedruckt' : ', gedruckt bald'}.</p><div class="acts"><a class="btn small" href="${SHOP.digital(x)}" target="_blank" rel="noopener">Auf Etsy ansehen</a><button class="btn alt small" data-d="bau">In 3D ansehen</button><button class="btn alt small" data-d="nr">Ich habe einen Code</button><button class="btn alt small" data-d="x">Schliessen</button></div></div></dialog>`);
  const d = $('dialog'); d.onclick = e => { const b = e.target.closest('[data-d]'); if (e.target !== d && !b) return; d.close(); if (b?.dataset.d === 'nr') hin('f'); if (b?.dataset.d === 'bau') Start.waehle(x); }; d.onclose = () => d.remove(); d.showModal();
}
const SEITE = { finder: 'truhen', linie: 'truhen', bau: 'truhen', kaufen: 'truhen', welten: 'spielwiese', bande: 'spielwiese', digi: 'spielwiese', extras: 'truhen', echt: 'truhen', kids: 'truhen', malbuch: 'truhen', f: 'spielwiese', herkunft: '' };
const hin = id => { const g = () => { if ($('#bau') && /^(kids|malbuch|funde|farben|echt)$/.test(id)) Start.wer(id === 'kids' || id === 'malbuch' ? 'kids' : 'gross'); const e = $('#' + id); e?.scrollIntoView({ block: id === 'f' ? 'center' : 'start', behavior: smooth() }); if (id === 'f') { $('#nr').focus({ preventScroll: true }); const k = e.closest('.u-k,.sp-k') || e; k.classList.remove('blink'); void k.offsetWidth; k.classList.add('blink'); } }; if ($('#' + id)) g(); else { location.hash = SEITE[id] || ''; setTimeout(g, 140); } };
setInterval(() => { if (S && S.ch > 0 && S.ch < 6 && !S.fertig && !document.hidden) { S.secs++; const t = $('#time'); if (t) t.textContent = clock(S.secs); if (S.secs % 5 === 0) save(); } }, 1000);

/* ---------- Rahmen ---------- */
const bar = (id, mid, right) => `<div class="top"><div class="wrap"><a href="#" aria-label="Zur Startseite">${face(id)}</a>${mid}${Musik.knopf()}<div class="time" id="time">${right}</div></div></div>`;
const PFARBE = { 3.5: '#d3a6ff', 4.2: '#ffd36b', 4.4: '#9be0e8', 4.6: '#ff9fc4' }, prog = () => fest() ? festProg() : REIHE().map(c => Art.mini(PFARBE[c] || COL[c - 1], S.done.includes(c))).join('');
const isDone = () => X.done();
function render() {
  Musik.welt(chest.world); if (S.akte) return siegel();
  document.title = 'Pawdlock – ' + w.titel; const c = S.ch, id = chest.world;
  app.innerHTML = `<div class="game">${bar(id, `<div class="prog" role="img" aria-label="${S.done.length} von ${fest() ? 19 : REIHE().length} Rätseln gelöst">${prog()}</div>`, clock(S.secs))}<main id="m"></main></div>`;
  if (c === 0) { const los = () => DG ? digiStart() : intro(); if (!S.vor) return Vorher.zeig($('#m'), id, () => { S.vor = 1; save(); los(); }); return los(); } if (S.probe && c > 1) return neugier(); if (c === 6 && !S.fin && !S.probe) { X = null; return Vorher.schluss($('#m'), id, KB.unlock(chest, KB.answers(P)), () => { S.fin = 1; save(); render(); }); } if (c === 6) return fest() ? festEnde() : DG ? digiEnde() : end();
  if (fest()) return treffen();
  const eigen = !S.probe && neuW(id)?.[c]; if (eigen) return eigenes(eigen, c, id);
  const h = S.hart ? hart() : null, p = c === 3.5 ? h.extra : (h ? h.p : P)[c - 1], k = c === 3.5 ? Knifflig.EXTRA[id] : w.kap[c - 1]; X = { p, k, d: S.d[(h ? 'h' : '') + c] ||= {}, done: () => S.done.includes(c) };
  if (c < 4) { layout(id, k.titel, k.text, k.regel); KIND[k.art](); if (isDone()) X.win(); hints(); }
  else if (c === 4) { X.win = () => solved(Thema.KRIMI[id].satz + '!', `${p.cast[p.thief].name} war allein mit dem Tatort ${p.rooms[p.crime].im} und gibt alles zu. ${neuW(id)?.weg || 'Aber der Codezettel ist weg: Ein Komplize hat ihn mitgenommen!'}`); X.weiter = () => act.next(); layout(id, w.krimi[0], h ? w.krimi[1].replace('Sechs', 'Sieben') : w.krimi[1]); crime(); }
  else if (c < 5) { A = komplize(); X.k = null; X.p = null; (c === 4.2 ? bild : c === 4.4 ? kennwort : luegen)(); if (isDone()) X.win(); hints(); }
  else { const t = komplize().mit; const Z = Thema.ZETTEL[id]; layout(t.id, `Codezettel: ${Z.titel}`, `«${Z.zitat}» Das sagt ${t.name}.`, Z.regel + ' Die Zahlenreihe ist dein Notizblock.'); note(); hints(); }
}
/* Rätsel, die nur diese Welt hat (neu.js) */
function eigenes(k, c, id) {
  const B = komplize(); X = { k, p: k.bau(id + '|' + chest.seed, S.hart), d: S.d[(S.hart ? 'h' : '') + 'n' + c] ||= {}, done: () => S.done.includes(c) };
  if (k.art === 'duell') { X.k = { ...k, text: `${B.mit.name} hat den Codezettel und grinst: «Ein Duell, zwei Runden. Gewinnst du beide, gehört der Zettel dir.»`, ok: [k.ok[0], `${B.mit.name} schiebt dir den Codezettel über den Tisch.`] }; }
  const ein = t => t?.replace('§§', () => X.p.FL ? flottenListe(X.p.FL) : '').replace(/§/g, B.mit.name); X.k = { ...X.k, regel: ein(X.k.regel), ok: X.k.ok.map(ein) };
  layout(k.art === 'duell' ? B.mit.id : id, k.titel, X.k.text, X.k.regel);
  if (KIND[k.art]) KIND[k.art](); else { fin(); const ich = X; Neu.SPIEL[k.art]({ $, X, foot, say, win, save, face, gegner: B.mit, grid, icon: Art.icon, pruef: () => act.check(), akt: () => X, offen: () => X === ich && !isDone() }); }
  if (isDone()) X.win(); hints();
}
const flottenListe = L => [...new Set(L)].map(l => { const n = L.filter(x => x === l).length; return `${n === 1 ? 'einmal' : 'zweimal'} ${l} ${l === 1 ? 'Feld' : 'Felder'}`; }).join(', ').replace(/, ([^,]*)$/, ' und $1');
/* Ergänzt die Spielregel um die Bedienung, damit nichts zu erraten ist */
const klar = (t, k) => { const a = k?.art; if (!t || !a) return t;
  if (a === 'duo') { const e = x => ({ Sonnen: 'Sonne', Monden: 'Mond', Augen: 'Auge', Perlen: 'Perle', 'roten Chips': 'Rot', 'blauen Chips': 'Blau' })[x] || x; return `${t} Tippe einmal für ${e(k.a)}, zweimal für ${e(k.b)}, dreimal zum Leeren.`; }
  if (a === 'towers') return `${t} Tippe ein Feld so oft an, bis die Höhe stimmt.`;
  if (a === 'scale') return `${t} Stell jedes Gewicht mit Plus und Minus ein.`;
  if (a === 'pixel') return t.replace('Die Zahlen sagen, wie viele Felder in Folge gefüllt sind.', 'Die Zahlen am Rand sagen, wie viele Felder in dieser Reihe oder Spalte direkt nacheinander gefüllt sind. «2 1» heisst: zuerst zwei gefüllte, später noch ein gefülltes.');
  return t; };
const layout = (id, h, text, rule = '') => { rule = klar(rule, X?.k); $('#m').innerHTML = `<div class="wrap level" id="lv"><div class="lead">${face(id)}<div><h2>${h}</h2><p>${text}</p><button class="zu-regel" data-a="regel">So geht es</button></div></div><div class="board" id="board"></div><div class="paper" id="paper"><h3>So geht es</h3><p style="margin:8px 0 0">${rule}</p><div id="side"></div><div class="hint" id="hint"></div></div></div>`; };
function intro() {
  $('#m').innerHTML = `<section class="intro">${Art.scene(chest.world)}<div class="wrap"><div class="bubble"><h2>${w.intro[0]}</h2><p style="margin-top:12px">${w.intro[1]}</p><p>${w.intro[2]}</p>${stufe()}<div class="acts"><button class="btn" data-a="start">${w.los}</button><button class="btn alt small" data-a="vor">Was ist passiert?</button></div></div><img class="bear" src="img/${chest.world}.webp" alt="${w.host}"></div></section>`;
}
function solved(h, t) {
  const c = fest() ? S.wo : S.ch; if (!S.done.includes(c)) S.done.push(c); save(); const pr = $('.prog'); if (pr) pr.innerHTML = prog();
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
    $('#board').innerHTML = `<div class="scales">${p.scales.map(c => Art.scale(c, k.set)).join('')}</div><div class="vals">${N.map((h, i) => `<div class="val">${Art.small(k.set, i)}<button data-a="vu" data-i="${i}" aria-label="${h} schwerer">+</button><output id="v${i}" aria-label="${h}">${d.v[i] || '?'}</output><button data-a="vd" data-i="${i}" aria-label="${h} leichter">–</button></div>`).join('')}</div>${foot(k.knopf)}`;
    X.check = () => d.v.join('') === p.answer; X.bad = 'Mindestens eine Waage kippt noch.'; const at = i => `${N[i]}: ${p.values[i]} Gramm.`; X.tips = () => [at(0), at(2), at(1) + ' ' + at(3)];
  },
  pipes() {
    fin(); const { p, k, d } = X, N = p.N || 5, Q = p.src ?? 12, V = N * N; d.t ||= p.start.map(() => 0); d.fix ||= [];
    $('#board').innerHTML = `<div class="pipes" style="grid-template-columns:repeat(${N},1fr)">${p.start.map((_, i) => `<button data-a="pp" data-i="${i}" id="p${i}"></button>`).join('')}</div>${foot('')}`;
    X.draw = () => { const m = p.start.map((v, i) => d.fix.includes(i) ? p.cell[i] : KB.rot(v, d.t[i])), wet = KB.flow(N, Q, m);
      m.forEach((_, i) => { const b = $('#p' + i), fx = d.fix.includes(i); b.className = fx ? 'fix' : ''; b.innerHTML = `<svg viewBox="0 0 100 100" style="transform:rotate(${fx ? 0 : d.t[i] * 90}deg)">${Art.pipe(fx ? p.cell[i] : p.start[i], wet.has(i), i === Q, k.c)}</svg>`; b.setAttribute('aria-label', `Rohr ${i + 1}, ${wet.has(i) ? 'gefüllt' : 'leer'}${fx ? ', fest' : ''}`); });
      $('#msg').textContent = `${wet.size} von ${V} Rohren sind gefüllt`; return wet.size === V; }; X.draw();
    const ord = N > 5 ? [Q, 7, 28, 10, 25, 21, 2, 33, 18, 17] : [12, 6, 18, 8, 16, 2, 10, 14, 22, 0]; X.tips = () => ['Fünf Rohre sitzen jetzt fest am richtigen Platz.', 'Nochmals fünf Rohre sind fest.', 'Alle Rohre sind gedreht.'];
    X.tip = n => { d.fix = n > 2 ? [...Array(V).keys()] : ord.slice(0, n * 5); if (X.draw()) win(); };
  },
  tents() { const q = X.p.N || 6, z = X.p.Z || 7; grid({ N: q, H: q, max: 2, given: i => X.p.tree.includes(i) ? 9 : 0, sol: X.p.sol.map(v => v || 2), eq: (a, s) => (a === 1) === (s === 1),
    show: v => v === 9 ? Art.tree(X.k.stern) : v === 1 ? Art.tent(X.k.stern) : v === 2 ? '<i>×</i>' : '', top: X.p.col, left: X.p.row, tip: [4, 6], words: ['Vier Felder sind verraten.', 'Sechs weitere Felder sind verraten.', 'Alles ist aufgedeckt.'], bad: () => cntOf(1) !== z ? `Es müssen ${z === 7 ? 'sieben' : 'zehn'} ${X.k.zelte} sein.` : `Mindestens ein ${X.k.zelt} steht noch falsch.` }); },
  duo() { const g = X.k.gross; grid({ N: g ? 8 : 6, H: g ? 8 : 6, cls: g ? 'acht' : '', max: 2, given: i => X.p.given[i], sol: X.p.sol, show: v => v ? Art.stone(X.k.form, v, X.k) : '', tip: g ? [7, 10] : [4, 6], words: [g ? 'Sieben Felder sind gefüllt.' : 'Vier Felder sind gefüllt.', g ? 'Zehn weitere Felder sind gefüllt.' : 'Sechs weitere Felder sind gefüllt.', 'Alles ist gefüllt.'], bad: () => cntOf(0) ? 'Da sind noch leere Felder.' : 'Mindestens ein Stein liegt falsch.' }); },
  towers() { const e = X.p.edge, g = X.k.gross, N = g ? 5 : 4; grid({ N, H: N, max: N, given: i => g ? X.p.given[i] : 0, sol: X.p.sol, show: v => v ? Art.tower(v, g) + `<b>${v}</b>` : '', top: e.slice(0, N), right: e.slice(N, 2 * N), bottom: e.slice(2 * N, 3 * N), left: e.slice(3 * N), cls: 'big', tip: g ? [3, 4] : [2, 3], words: [g ? 'Drei Türme stehen.' : 'Zwei Türme stehen.', g ? 'Vier weitere Türme stehen.' : 'Drei weitere Türme stehen.', 'Alle Türme stehen.'], bad: () => cntOf(0) ? 'Da fehlen noch Türme.' : 'Mindestens ein Turm hat die falsche Höhe.' }); },
  pixel() { grid({ N: X.p.W || 7, H: X.p.H || 8, max: 2, given: () => 0, sol: X.p.sol.map(v => v || 2), eq: (a, s) => (a === 1) === (s === 1), show: v => v === 1 ? `<u style="background:${X.k.c}"></u>` : v === 2 ? '<i>×</i>' : '', top: X.p.col.map(c => c.join('<br>')), left: X.p.row.map(c => c.join(' ')), cls: 'px', tip: [8, 12], words: ['Acht Felder sind verraten.', 'Zwölf weitere Felder sind verraten.', 'Das ganze Bild ist da.'], bad: () => 'Das Bild stimmt noch nicht mit den Zahlen überein.' }); },
  path() {
    fin(); const { p, k, d } = X, N = k.gross ? 6 : 5, T = N * N, A = N === 6 ? 5 : 4; d.v ||= p.given.slice(); d.sel ??= -1; d.fix ||= [];
    X.draw = () => { const used = new Set(d.v.filter(Boolean)); $('#board').innerHTML = `<div class="path" style="--n:${N}">${d.v.map((v, i) => { const g = p.given[i] || d.fix.includes(i), ln = [[1, 'r'], [N, 'd']].map(([o, c]) => (o === 1 && i % N === N - 1) || i + o >= T || !v || !d.v[i + o] || Math.abs(v - d.v[i + o]) !== 1 ? '' : `<s class="${c}"></s>`).join(''); return `<button data-a="ps" data-i="${i}" class="${g ? 'fix' : ''} ${d.sel === i ? 'sel' : ''}" aria-label="Feld ${i + 1}${v ? ', Zahl ' + v : ', leer'}">${ln}<b>${v || ''}</b></button>`; }).join('')}</div><div class="nums">${[...Array(T)].map((_, i) => i + 1).filter(n => !p.given.includes(n)).map(n => `<button data-a="pn" data-i="${n}" class="${used.has(n) ? 'off' : ''}">${n}</button>`).join('')}<button data-a="pn" data-i="0" aria-label="Feld leeren">⌫</button></div>${foot(k.knopf)}`; }; X.draw();
    X.check = () => d.v.join('-') === p.answer; X.bad = 'Der Weg hat noch eine Lücke oder einen Fehler.';
    const o = fixCells(T, 0, 0); X.tips = () => [A === 5 ? 'Fünf Zahlen sind eingetragen.' : 'Vier Zahlen sind eingetragen.', 'Fünf weitere Zahlen sind eingetragen.', 'Der ganze Weg ist eingetragen.'];
    X.tip = n => { const F = (n > 2 ? [...Array(T).keys()] : o(9).filter(i => !p.given[i]).slice(0, n === 1 ? A : A + 5)); F.forEach(i => { const q = d.v.indexOf(p.sol[i]); if (q >= 0 && q !== i) d.v[q] = 0; d.v[i] = p.sol[i]; }); d.fix = F; X.draw(); };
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
/* «stand neben einem Tisch und sass auf einem Hocker» klingt widersprüchlich: Ortsangaben immer mit «war» */
const satz = t => { t = t.replace(/\bstand (direkt neben|nicht neben|genau|in der|in Reihe|in Spalte)/g, 'war $1'); const i = t.indexOf(' und war '); return i > 0 && /\bwar /.test(t.slice(0, i)) ? t.replace(' und war ', ' und ') : t; };
const badge = (p, f) => f === p.n - 1 ? { b: '!', bg: '#ffd3cf', name: p.kurz } : p.cast[f];
function crime() {
  const { p, d } = X, n = p.n, Z = n - 1; p.kurz = X.kurz || w.scene.kurz; if (!p.rein) { p.clues = p.clues.map(satz); p.rein = 1; } d.at ||= Array(n).fill(-1); d.x ||= []; d.m ||= {}; d.sel ??= -1; if (d.mode === 'set') { d.mode = ''; d.sel = -1; } d.mode ||= ''; d.log ||= []; d.hist ||= []; X.neu = X.hops = -1; X.m = null;
  $('#lv').classList.add('krimi'); const TH = kleid(p), BILD = TH?.bild || Art.sceneIcon;
  $('#paper').innerHTML = `<h3>So geht es</h3><ol class="k-regel"><li>Setz alle Figuren auf den Plan, auch ${p.scene}.</li><li><b>In jeder Reihe und jeder Spalte steht genau eine Figur.</b></li><li>Jede Aussage unten stimmt. «Neben» heisst Seite an Seite im selben Raum, nicht schräg.</li><li>Wer mit dem Tatort allein im selben Raum war, ist der Täter.</li></ol><h3>${TH?.titel || 'Die Aussagen'}</h3>${TH ? `<p class="k-spur"><b>Spur</b>${Thema.spur(p, chest.world)}</p>` : ''}<div class="cards" id="cards"></div><details><summary>Bedienung und weitere Regeln</summary><ul><li>Tippe eine Figur an und dann ein Feld. Tippst du eine gesetzte Figur auf dem Plan an, verschwindet sie wieder.</li><li>«Buchstabe» merkt sich, wo eine Figur stehen könnte. «Notiz» markiert Felder, auf denen sicher niemand steht.</li><li>Auf Hocker, Kissen, Teppich und Ähnlichem darf man stehen. Auf Tisch, Kiste, Regal und anderen Hindernissen nicht.</li></ul></details>`;
  const av = f => f === Z ? `<svg viewBox="0 0 60 60">${BILD}</svg>` : face(p.cast[f].id);
  X.draw = () => {
    const done = isDone() || X.fall, taeter = p.at[p.thief], rows = new Set(), cols = new Set(); d.at.forEach(i => { if (i >= 0) { rows.add(Math.floor(i / n)); cols.add(i % n); } });
    const body = (x, y) => p.room.map((_, i) => { const f = d.at.indexOf(i), ms = Object.keys(d.m).filter(k => d.m[k].includes(i)); let s = '';
      if (f < 0 && !done && (rows.has(Math.floor(i / n)) || cols.has(i % n))) s += `<rect x="${x(i)}" y="${y(i)}" width="60" height="60" fill="#241634" opacity=".34"/>`;
      if (f < 0 && ms.length) { const per = ms.length <= 4 ? 2 : 3, g = 60 / per; s += `<rect x="${x(i) + 3}" y="${y(i) + 3}" width="54" height="54" rx="9" fill="#fff" opacity=".78"/>` + ms.map((k, q) => { const cx = x(i) + g * (q % per) + g / 2, cy = y(i) + g * Math.floor(q / per) + g / 2, fs = per === 2 ? 16 : 11.5; return `<circle cx="${cx}" cy="${cy}" r="${g / 2 - 2.6}" fill="${badge(p, +k).bg}" stroke="${INK}" stroke-width="2"/><text x="${cx}" y="${cy + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${INK}">${badge(p, +k).b}</text>`; }).join(''); }
      if (f < 0 && d.x.includes(i)) s += `<path d="M${x(i) + 18} ${y(i) + 18}l24 24m0-24l-24 24" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M${x(i) + 18} ${y(i) + 18}l24 24m0-24l-24 24" stroke="#d3160e" stroke-width="5" stroke-linecap="round"/>`;
      return s + `<rect class="hit" data-a="cc" data-i="${i}" x="${x(i)}" y="${y(i)}" width="60" height="60" fill="transparent" role="button" tabindex="0" aria-label="${KB.crimeCell(n, i)}, ${p.rooms[p.room[i]].name}${p.obj[i] ? ', ' + p.things[p.obj[i]].n : ''}${f >= 0 ? ', ' + badge(p, f).name : ''}"/>`; }).join('');
    /* Figuren liegen zuoberst, auch über den Raumschildern. Nach der Lösung sind Täter und Tatort markiert. */
    const oben = (x, y) => (done ? [taeter, p.at[Z]].map(i => `<rect class="k-markiert" x="${x(i) + 2}" y="${y(i) + 2}" width="56" height="56" rx="10" pointer-events="none"/>`).join('') : '') + d.at.map((i, f) => { if (i < 0) return ''; const b = badge(p, f), X0 = x(i), Y0 = y(i); return `<g transform="translate(${X0 + 30} ${Y0 + 30})" pointer-events="none"><g class="${X.neu === f ? 'k-plop' : ''}"><circle r="27" fill="${b.bg}" stroke="${INK}" stroke-width="4"/>${f === Z ? `<g transform="translate(-21 -21) scale(.7)">${BILD}</g>` : `<image href="img/${b.id}-kopf.webp" x="-23" y="-24" width="46" height="46"/><circle cx="19" cy="19" r="10" fill="${INK}"/><text x="19" y="23.6" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${b.b}</text>`}</g></g>`; }).join('');
    const chip = f => `<button data-a="cs" data-i="${f}" class="${d.sel === f ? 'sel' : ''} ${d.at[f] >= 0 ? 'used' : ''}" style="--c:${badge(p, f).bg}" aria-label="${badge(p, f).name}" aria-pressed="${d.sel === f}">${av(f)}<i>${badge(p, f).b}</i></button>`;
    const alle = !d.at.includes(-1), sag = X.m?.t || (d.mode === 'no' ? 'Notiz: Tippe Felder an, auf denen sicher niemand steht.' : d.mode === 'mark' ? (d.sel < 0 ? 'Buchstabe: Wähle zuerst eine Figur.' : `Buchstabe: Tippe alle Felder an, auf denen ${badge(p, d.sel).name} stehen könnte.`) : d.sel >= 0 ? `${badge(p, d.sel).name} ausgewählt. Tippe auf ein Feld.` : alle ? 'Alle stehen. Tippe auf «Bestätigen».' : 'Tippe eine Figur an und dann ein Feld.');
    $('#board').innerHTML = Art.plan(p, body, oben) + (done ? `<p class="msg" id="msg" role="status">Fall gelöst. ${p.names[p.thief]} war allein beim Tatort, ${p.rooms[p.crime].im}.</p>`
      : `<p class="msg ${X.m?.w ? 'warn' : ''}" id="msg" role="status">${sag}</p><div class="chips k-nur" style="--n:${n}">${[...Array(n).keys()].map(chip).join('')}</div><p class="k-nur k-aus">${d.sel < 0 ? '' : d.sel === Z ? `Gesucht ist, wo ${p.scene} lag. Nur der Täter war im selben Raum.` : `${p.names[d.sel]} ${p.clues[d.sel]}`}</p><div class="tools">${[['cm', 'mark', '✎', 'Buchstabe'], ['cm', 'no', '✕', 'Notiz'], ['cx', '', '⌫', 'Alles leeren'], ['cu', '', '↶', 'Rückgängig'], ['ct', '', '?', S.hart ? `Tipp (${rest()})` : 'Tipp'], ['ck', '', '✓', 'Bestätigen']].map(([k, m, z, t]) => `<button data-a="${k}" data-m="${m}" class="${m && d.mode === m ? 'sel' : ''} ${k === 'ck' ? 'gut' : ''}" ${m ? `aria-pressed="${d.mode === m}"` : ''} ${(k === 'cu' && !d.hist.length) || (k === 'ck' && !alle) || (k === 'ct' && S.hart && !rest()) ? 'disabled' : ''}><i aria-hidden="true">${z}</i>${t}</button>`).join('')}</div>
      <div class="acts">${S.hart ? leichter() : d.log.length > 2 ? '<button class="btn alt small" data-a="cl">Lösung zeigen</button>' : ''}</div>${d.log.length ? `<div class="tip"><b>Tipp ${d.log.length}</b><br>${d.log[d.log.length - 1]}</div>` : ''}`);
    $('#cards').innerHTML = [...Array(n).keys()].map(f => { const b = badge(p, f), k = 'c-' + f; return `<button data-a="cs" data-i="${f}" class="card ${d.sel === f && !done ? 'sel' : ''} ${d.at[f] >= 0 ? 'steht' : ''} ${X.hops === f ? 'hops' : ''}"><span class="av" style="background:${b.bg}">${av(f)}</span><span class="bd"><b><i>${b.b}</i>${f === Z ? b.name : b.name}</b><em class="${d.at[f] >= 0 ? 'ok' : ''}">${f === Z ? 'Tatort' : TH?.wer[b.id] || 'Verdächtig'}${d.at[f] >= 0 ? ' · ' + KB.crimeCell(n, d.at[f]) : ''}</em>${f === Z ? `Gesucht ist, wo ${p.scene} lag. Nur der Täter war im selben Raum.` : p.names[f] + ' ' + p.clues[f]}</span></button>`; }).join(''); X.neu = X.hops = -1; X.m = null;
  };
  X.draw(); if (isDone()) X.win();
}
/* Fall gelöst: erst den Täter auf dem Plan zeigen, dann das Fenster mit der Auflösung */
function ueberfuehrt() {
  const { p, d } = X, t = p.cast[p.thief], TH = kleid(p), K = X, finale = !X.weiter, zeit = finale ? '' : `<p class="k-zeit">Zeit bis hier: <b>${clock(S.secs)}</b>${X.hilfe ? ' · mit Hilfe' : ''}</p>`;
  d.ask = false; d.sel = -1; X.fall = 1; X.draw(); const auf = X.weiter || (() => {}); X.win(); $('.plan')?.scrollIntoView({ block: 'center', behavior: smooth() });
  setTimeout(() => { if (X !== K) return; fenster(`<div class="k-sieg"><span class="k-stempel">${TH?.stempel || 'Gelöst'}</span><h2 id="kft">${t.name} war es!</h2><div class="k-duo"><span style="background:${t.bg}">${face(t.id)}</span><span style="background:#ffd3cf"><svg viewBox="0 0 60 60">${TH?.bild || Art.sceneIcon}</svg></span></div><p>${t.name} war allein mit dem Tatort ${p.rooms[p.crime].im}.${finale ? '' : ' ' + (fest() ? 'Das Gästebuch liegt unter der Jacke.' : neuW(chest?.world)?.dialog(t.name) || `Aber der Codezettel ist weg. ${t.name} hatte einen Komplizen, und der hat ihn!`)}</p>${zeit}</div>`, finale ? 'Super!' : fest() ? 'Gästebuch öffnen' : neuW(chest?.world)?.knopf || 'Dem Komplizen nach', auf); }, 1500);
}
const snap = d => { d.hist.push(JSON.stringify([d.at, d.x, d.m])); if (d.hist.length > 40) d.hist.shift(); };

/* ---------- Codezettel ---------- */
function note() {
  const code = KB.unlock(chest, KB.answers(P)), TZ = Thema.ZETTEL[chest.world], N = Thema.zettel(chest.world, chest.seed + (S.hart ? 'h' : ''), code), d = X.d;
  d.v ||= [0, 0, 0]; d.no ||= [];
  $('#board').innerHTML = `<div class="slip z-${chest.world}"><h3>${TZ.titel}</h3>${N.L.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div><div class="pad" role="group" aria-label="Notizen: Ziffern streichen">${[...'0123456789'].map(x => `<button data-a="no" data-i="${x}" class="${d.no.includes(x) ? 'off' : ''}" aria-pressed="${d.no.includes(x)}">${x}</button>`).join('')}</div><div class="dials">${d.v.map((x, i) => `<div class="dial">${TZ.namen ? `<small>${TZ.namen[i].replace(/^D(er|ie) /, '')}</small>` : ''}<button data-a="du" data-i="${i}" aria-label="Ring ${i + 1} hoch">+</button><output id="d${i}">${x}</output><button data-a="dd" data-i="${i}" aria-label="Ring ${i + 1} runter">–</button></div>`).join('')}</div>${foot('Code prüfen')}`;
  if (DG) { $('.dials').insertAdjacentHTML('beforebegin', '<div class="dg-3d klein" id="d3"></div>'); $('.board .acts .btn').textContent = 'Riegel ziehen'; Start.buehne($('#d3'), { welt: chest.world, name: DG.n, code: d.v, ring: (i, r) => act[r > 0 ? 'du' : 'dd'](null, i) }).then(t => { X.t = t; }); }
  X.check = () => { const ok = d.v.join('') === code; if (!ok) X.t?.ruettle(); return ok; }; X.win = () => { if (!S.done.includes(5)) S.done.push(5); S.ch = 6; S.wo = ''; save(); render(); scrollTo(0, 0); }; X.bad = TZ.luege ? 'Klemmt. Bei diesem Code ist nicht genau ein Satz gelogen.' : 'Klemmt. Dieser Code widerspricht mindestens einer Zeile.'; X.tip = null;
  X.tips = () => [`Diese Ziffern kommen nicht vor: ${[...'0123456789'].filter(x => !code.includes(x)).slice(0, 4).join(', ')}.`, `Die erste Ziffer ist ${code[0]}.`, `Der Code ist ${code}.`];
}
function end() {
  Regal.neu(chest.world);
  const code = KB.unlock(chest, KB.answers(P)), h = tippsGesamt(); S.datum ||= new Date().toLocaleDateString('de-CH');
  $('#m').innerHTML = `<section class="intro">${Art.scene(chest.world)}<div class="wrap" style="display:block"><div class="end" style="position:relative"><h1>Geknackt!</h1><div class="end-3d" id="e3">${Art.chest(true, [...code], chest.world)}</div><div class="digits" aria-label="Dein Code">${code}</div><p style="font-size:20px;margin-top:12px">Stell die drei Ziffern am Schloss ein, zieh den Riegel nach links und öffne den Deckel.</p><div class="facts"><div><b>${clock(S.secs)}</b>Minuten</div><div><b>${h}</b>${h === 1 ? 'Tipp' : 'Tipps'}</div>${S.hart ? '<div><b>Knifflig</b>geschafft</div>' : ''}</div><p>«${w.ende}»<br>${w.host}</p><p class="e-fund"><img src="img/fund-${chest.world}.webp" alt=""><span>Such gut: Irgendwo in der Truhe liegt noch <b>${FUND[chest.world].m}</b>. Behalte das Fundstück, du hast es dir verdient. Hier steht es auch <a href="#regal">in deinem Regal</a>.</span></p><div class="acts" style="justify-content:center">${S.hart ? '' : '<button class="btn" data-a="nochhart">Jetzt knifflig spielen</button>'}<button class="btn alt" data-a="again">Nochmals spielen</button></div>${urkunde(`für ${S.hart ? 'neun knifflige' : 'acht'} Rätsel, einen Dieb und seinen Komplizen in`)}</div></div></section>`;
  Start.schluss($('#e3'), code, chest.world); urkundeAn();
}
const vorrat = () => rest() ? `Noch ${rest()} ${rest() === 1 ? 'Tipp' : 'Tipps'} für die ganze Truhe.` : `Deine ${vorratT() === 6 ? 'sechs' : 'drei'} Tipps sind aufgebraucht.`, leichter = () => '<button class="btn alt small" data-a="leicht">Auf Normal wechseln</button>';
function hints() {
  if (isDone() || !X.tips) return; const n = S.hints[hi()] || 0, T = X.tips(), r = S.hart ? rest() : 9;
  $('#hint').innerHTML = `<div class="acts">${n < 3 && r ? `<button class="btn alt small" data-a="tip">${['Tipp zeigen', 'Zweiter Tipp', 'Lösung zeigen'][n]}</button>` : ''}${S.hart ? leichter() : ''}</div>${S.hart ? `<p class="vorrat">${vorrat()}</p>` : ''}${T.slice(0, n).map(t => `<div class="tip">${t}</div>`).join('')}`;
}
/* ---------- Neunte Welt: Das grosse Bärentreffen (Special Edition) ----------
   S.wo: '' Karte, '0-h' bis '7-g' Türen, 'tafel', 'krimi', 'zettel' */
const WEG = () => WEG.t === chest.token ? WEG.r : (WEG.t = chest.token, WEG.r = Bande.route(chest.seed)), war = i => S.done.includes(i + '-h') || S.done.includes(i + '-g'), stempel = () => S.done.filter(x => /^\d-[hg]$/.test(x)).length, ZAHLW = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];
const festProg = () => WEG().map((s, i) => `<span class="f-st ${war(i) ? 'da' : ''}" style="background:${W[s.h].karte}">${face(s.h)}</span>`).join('');
/* Offen sind immer die nächsten zwei Häuser und alle, in denen man schon war */
const offeneH = () => { let n = 0; return WEG().map((_, i) => war(i) || n++ < 2); };
function treffen() {
  const id = Bande.ID, wo = S.wo ||= ''; S.ch = 1;
  if (!wo) return festKarte();
  if (/^\d/.test(wo)) { const s = WEG()[+wo[0]], x = s[wo[2]], T = Bande.TUER[x][wo[2]], k = Neu.WELT[x][T.k]; theme(s.h); Musik.welt(s.h);
    X = { k: { ...k, titel: T.t, text: T.x, ok: T.ok }, p: k.bau(id + '|' + x + '|' + chest.seed, S.hart), d: S.d[(S.hart ? 'h' : '') + wo] ||= {}, done: () => S.done.includes(wo) };
    layout(x, T.t, `«${T.x}»`, k.regel.replace('§§', () => X.p.FL ? flottenListe(X.p.FL) : ''));
    if (KIND[k.art]) KIND[k.art](); else { fin(); const ich = X; Neu.SPIEL[k.art]({ $, X, foot, say, win, save, face, gegner: W[x], grid, icon: Art.icon, pruef: () => act.check(), akt: () => X, offen: () => X === ich && !isDone() }); }
  } else { theme(id);
    if (wo === 'tafel') { X = { k: { ok: ['Alle sitzen', 'Endlich Ruhe am Tisch. Nur vor einem Teller liegt Konfetti und daneben ein leerer Platz: Hier lag das Gästebuch!'] }, p: Bande.tafel(chest.seed, S.hart), d: S.d[(S.hart ? 'h' : '') + wo] ||= {}, done: () => S.done.includes(wo) }; festTafel(); }
    else if (wo === 'krimi') { const h = S.hart ? hart().p[3] : P[3]; X = { p: h, d: S.d[(S.hart ? 'h' : '') + wo] ||= {}, done: () => S.done.includes(wo) }; X.win = () => solved('Ertappt!', `${h.cast[h.thief].name} war allein mit dem Gästebuch ${h.rooms[h.crime].im} und gibt es heraus.`); X.weiter = () => { S.wo = 'zettel'; save(); render(); scrollTo(0, 0); }; layout(h.cast[h.thief].id === 'x' ? id : 'labor', w.krimi[0], S.hart ? w.krimi[1].replace('Sechs', 'Sieben') : w.krimi[1]); $('.lead img').outerHTML = face(id); crime(); }
    else { const h = P[3], t = h.cast[h.thief], Z = Thema.ZETTEL[id]; X = { d: S.d[(S.hart ? 'h' : '') + wo] ||= {}, done: () => false }; layout(t.id, Z.titel, `«${Z.zitat}» Das sagt ${t.name}.`, Z.regel + ' Die Zahlenreihe ist dein Notizblock.'); note(); } }
  $('.lead').insertAdjacentHTML('beforebegin', '<button class="btn alt small f-zur" data-a="karte">Zur Festkarte</button>');
  if (isDone()) X.win(); hints();
}
function festKarte() {
  theme(Bande.ID); Musik.welt(Bande.ID); X = null; const R = WEG(), auf = offeneH(), n = R.filter((_, i) => war(i)).length, st = stempel(), fertig = n === 8;
  const tuer = (i, s, a) => { const x = s[a], T = Bande.TUER[x][a], wo = i + '-' + a, da = S.done.includes(wo); return `<button class="f-tuer ${da ? 'da' : ''}" data-a="tuer" data-w="${wo}" ${auf[i] ? '' : 'disabled'} style="--k:${W[x].karte}"><span class="f-bogen">${face(x)}${da ? `<i class="f-stempel">${Art.pfote}</i>` : ''}</span><b>${T.t}</b><small>${a === 'h' ? '' : W[x].host + ' ist da. '}${T.a}</small></button>`; };
  const letzte = [['tafel', 'Die Festtafel', 'Acht Bären, ein runder Tisch, viel Streit', fertig], ['krimi', 'Wer hat das Gästebuch?', 'Ein Krimi mit der ganzen Bande', S.done.includes('tafel')], ['zettel', 'Das Gästebuch', 'Viele falsche Tipps, drei richtige Ziffern', S.done.includes('krimi')]];
  $('#m').innerHTML = `<section class="f-karte"><div class="wrap"><div class="f-kopf"><div><h1>${S.fertig ? 'Noch mehr Türen' : n ? 'Wohin jetzt?' : 'Such dir eine Tür aus'}</h1><p>${S.fertig ? `Die Truhe ist offen, aber hinter ${16 - st === 1 ? 'einer Tür' : (16 - st < 9 ? ZAHLW[16 - st] : 16 - st) + ' Türen'} warst du noch nicht. Hast du alle sechzehn Stempel, wird deine Urkunde golden.` : fertig ? 'Alle acht Stempel sind da. Im Festsaal wartet man auf dich.' : 'In jedem Haus gibt es zwei Türen: das Rätsel des Gastgebers oder das seines Besuchs. Eine genügt. Zwei Häuser sind immer offen, du entscheidest über den Weg.'}</p></div><div class="f-zahl"><b>${st}</b><span>von 16 Stempeln</span></div></div>
  <ol class="f-weg">${R.map((s, i) => `<li class="${war(i) ? 'da' : auf[i] ? 'auf' : 'zu'}" style="--w:${W[s.h].farbe.wall};--d:${W[s.h].farbe.deep}"><div class="f-haus"><div class="f-schild"><span>${i + 1}</span><h2>${W[s.h].titel}</h2><p>${war(i) ? 'Gestempelt' : auf[i] ? `Bei ${W[s.h].host}` : 'Noch verschlossen'}</p></div><div class="f-paar">${tuer(i, s, 'h')}<em>oder</em>${tuer(i, s, 'g')}</div></div></li>`).join('')}</ol>
  <div class="f-saal"><h2>Im Festsaal</h2><div>${letzte.map(([k, t, x, a], i) => `<button data-a="tuer" data-w="${k}" ${a && !(k === 'zettel' && S.fertig) ? '' : 'disabled'} class="${S.done.includes(k) || (k === 'zettel' && S.fertig) ? 'da' : ''}"><i>${S.done.includes(k) || (k === 'zettel' && S.fertig) ? Art.pfote : a ? i + 1 : SCHLOSS}</i><span><b>${t}</b><small>${x}</small></span></button>`).join('')}</div></div>
  ${S.fertig ? '<div class="acts" style="justify-content:center"><button class="btn" data-a="orden">Zu deiner Urkunde</button></div>' : ''}</div></section>`;
  const z = $('.f-weg li.auf'); if (n && z && !S.fertig) setTimeout(() => z.scrollIntoView({ block: 'center', behavior: smooth() }), 250); else if (fertig && !S.fertig) setTimeout(() => $('.f-saal')?.scrollIntoView({ block: 'center', behavior: smooth() }), 250);
}
/* Festtafel: zwei Bären antippen tauscht ihre Plätze. Zottel sitzt fest. */
function festTafel() {
  fin(); const { p, d } = X, C = KBW.CAST; if (!d.o) { const r = KB.rng(chest.seed + '|stuhl'); do d.o = [0, ...r.shuffle([1, 2, 3, 4, 5, 6, 7])]; while (d.o.join() === p.sitz.join()); d.sel = -1; d.fix = [0]; }
  layout('bande', 'Die Festtafel', 'Alle reden durcheinander, und niemand sitzt am richtigen Platz. Bring Ordnung an den runden Tisch.', 'Tippe zwei Bären an, um ihre Plätze zu tauschen. Zottel sitzt schon richtig. Der Pfeil zeigt den Uhrzeigersinn. Erledigte Hinweise kannst du durchstreichen.');
  $('#side').innerHTML = cluesHtml(p.clues);
  X.draw = () => { $('#board').innerHTML = `<div class="f-tisch"><div class="f-platte"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 30A31 31 0 0 1 74 30" fill="none" stroke="#2a180c66" stroke-width="3" stroke-linecap="round"/><path d="M76 20v13H63" fill="none" stroke="#2a180c66" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#2a180c" stroke-width="2.500" stroke-linejoin="round"><path d="M30 66V54Q50 62 70 54V66Q50 76 30 66Z" fill="#ff9fc4"/><path d="M30 54Q50 44 70 54 50 64 30 54Z" fill="#fff3dc"/><path d="M50 52V40" stroke-width="4"/></g><path d="M50 30Q55 37 50 41 45 37 50 30Z" fill="#ffb800" stroke="#2a180c" stroke-width="2"/></svg></div>${d.o.map((b, i) => { const a = i * Math.PI / 4; return `<button data-a="nx" data-i="${i}" class="${d.sel === i ? 'sel' : ''} ${d.fix.includes(i) ? 'fix' : ''}" style="left:${50 + 40 * Math.sin(a)}%;top:${50 - 40 * Math.cos(a)}%;--c:${C[b].bg}" aria-label="Platz ${i + 1}: ${C[b].name}${d.fix.includes(i) ? ', fest' : ''}" aria-pressed="${d.sel === i}">${face(C[b].id)}<b>${C[b].name.replace('Kapitän ', '').replace('Seher ', '')}</b></button>`; }).join('')}</div>${foot('Zu Tisch bitten')}`; };
  X.tu = i => { if (d.fix.includes(i)) return say(`${C[d.o[i]].name} sitzt schon richtig.`, 1); if (d.sel < 0) d.sel = i; else { [d.o[d.sel], d.o[i]] = [d.o[i], d.o[d.sel]]; d.sel = -1; } X.draw(); };
  X.draw(); X.check = () => d.o.join() === p.sitz.join(); X.bad = 'Es wird noch gestritten. Mindestens ein Hinweis passt nicht.';
  const o = KB.rng(chest.seed + '|tafeltipp').shuffle([1, 2, 3, 4, 5, 6, 7]); X.tips = () => ['Zwei Bären sitzen jetzt richtig.', 'Zwei weitere Bären sitzen richtig.', 'Alle sitzen am richtigen Platz.'];
  X.tip = n => { const F = n > 2 ? o : o.slice(0, n * 2); F.forEach(i => { const q = d.o.indexOf(p.sitz[i]); [d.o[q], d.o[i]] = [d.o[i], d.o[q]]; }); d.fix = [0, ...F]; d.sel = -1; X.draw(); };
}
function festEnde() {
  Regal.neu(Bande.ID); S.fertig = 1; theme(Bande.ID); Musik.welt(Bande.ID); const code = KB.unlock(chest, KB.answers(P)), h = tippsGesamt(), st = stempel(), gold = st === 16; S.datum ||= new Date().toLocaleDateString('de-CH'); save();
  const reihe = S.done.filter(x => /^\d-[hg]$/.test(x));
  $('#m').innerHTML = `<section class="intro">${Art.scene(Bande.ID)}<div class="wrap" style="display:block"><div class="end" style="position:relative"><h1>Geknackt!</h1><div class="end-3d" id="e3">${Art.chest(true, [...code], Bande.ID)}</div><div class="digits" aria-label="Dein Code">${code}</div><p style="font-size:20px;margin-top:12px">Stell die drei Ziffern am Schloss ein, zieh den Riegel nach links und öffne den Deckel.</p><div class="facts"><div><b>${clock(S.secs)}</b>Minuten</div><div><b>${st}/16</b>Stempel</div><div><b>${h}</b>${h === 1 ? 'Tipp' : 'Tipps'}</div>${S.hart ? '<div><b>Knifflig</b>geschafft</div>' : ''}</div><p>«${w.ende}»<br>${w.host}</p><p class="e-fund"><img src="img/fund-bande.webp" alt=""><span>Such gut: Irgendwo in der Truhe liegt noch <b>${FUND.bande.m}</b>. ${FUND.bande.s}</span></p>
  <div class="acts" style="justify-content:center">${gold ? '' : `<button class="btn" data-a="karte">Die anderen Türen öffnen</button>`}${S.hart ? '' : '<button class="btn alt" data-a="nochhart">Jetzt knifflig spielen</button>'}<button class="btn alt" data-a="again">Nochmals spielen</button></div>
  <div class="urk bande ${gold ? 'gold' : ''}" id="urk"><div class="u-b">${Bande.ACHT.map(x => `<img src="img/${x}.webp" alt="">`).join('')}</div><small>Pawdlock Special Edition</small><h2>${gold ? 'Goldene Bandenurkunde' : 'Bandenurkunde'}</h2><p>Hiermit gehört</p><output id="un">${S.name ? S.name.replace(/[&<>"]/g, '') : '&nbsp;'}</output><p>zur Bärenbande. Besucht wurden alle acht Bären, ${gold ? 'und jede der sechzehn Türen ging auf.' : `und ${st < 9 ? ZAHLW[st] : st} von sechzehn Türen gingen auf.`}</p><div class="u-weg" aria-label="Dein Weg">${reihe.map(x => { const s = WEG()[+x[0]]; return `<span style="background:${W[s[x[2]]].karte}">${face(s[x[2]])}</span>`; }).join('')}</div><div class="us"><span>${S.datum}<br>Truhe ${KB.pretty(chest.token)}${S.hart ? '<br>Knifflig gespielt' : ''}</span></div></div>
  <form class="code" id="uf" style="margin:20px auto 0"><input id="ui" aria-label="Dein Name für die Urkunde" placeholder="Dein Name" maxlength="24" style="text-transform:none" value="${(S.name || '').replace(/[&<>"]/g, '')}"><button class="btn">Drucken</button></form></div></div></section>`;
  Start.schluss($('#e3'), code, Bande.ID); urkundeAn();
}
/* ---------- Geheimzimmer der Bären und Finale ---------- */
const GZ = (() => { const t = i => ['Licht aus', 'Rätsel', 'Foto', 'Meisterstück'][i]; return (n, k) => `<ol class="gz-p" aria-label="Fortschritt">${[...Array(n)].map((_, i) => `<li class="${i < k ? 'war' : i === k ? 'ist' : ''}"${i === k ? ' aria-current="step"' : ''}>${i < k ? '✓' : i + 1}<span>${t(i)}</span></li>`).join('')}</ol>`; })();
function bonus(t) {
  save(); chest = S = X = null; const V = W[t.world], G = Geheim.T[t.world], nr = Digital.nummer(t), N = nr ? 4 : 3, no = String(nr).padStart(3, '0'), key = 'kb2-' + t.token; theme(t.world); document.title = `${V.host} – Geheimzimmer`;
  const L = KB.lights(t.token), st = store.get(key, null) || {}; st.p ||= Array(25).fill(0); st.k ||= 0; st.z ||= {}; let tip = -1, sieg = false, wort = ''; const R = {}, hol = k => { const r = R[k] ||= Geheim.raetsel(t, k); st.z[k] ||= r.A.start(r.p); return { ...r, d: st.z[k] }; }, merk = () => store.set(key, st);
  const fertig = () => { const g = store.get('kb-baeren', {}); g[t.world] = t.serial; store.set('kb-baeren', g); return IDS.every(x => g[x]); };
  const rahmen = (innen, k) => { Musik.welt(t.world); app.innerHTML = `<div class="game">${bar(t.world, GZ(N, k), '')}${innen}</div>`; };
  const ende = () => { const all = fertig(); theme(t.world);
    rahmen(`${nr ? `<section class="at-kopf"><div class="wrap dg-b"><div><h1>${V.host}</h1><p class="at-nr">Nr. ${no}</p><p>Dieser Bär ist ein nummeriertes Einzelstück, und du kennst jetzt sein Geheimnis:</p><p class="gz-geh">«${G.g}»</p></div><div class="dg-3d" id="d3"></div></div></section>` : ''}<div class="wrap gz-e"><img src="img/geheim-${t.world}.webp" alt="Das geflickte Foto: ${V.host}"><div><h2>Willkommen in der Bande!</h2><p>${V.host} gehört jetzt zu deiner Sammlung. ${all ? 'Damit hast du alle acht Bären. Die letzte Tür geht auf!' : 'Hast du alle acht Bären, öffnet sich die letzte Tür.'}</p><div class="paper"><h3>Aus der Geheimakte</h3><p style="margin:8px 0 0">«${V.akte}»</p></div><div class="acts"><a class="btn" href="#${all ? 'finale' : 'bande'}">${all ? 'Die letzte Tür öffnen' : 'Meine Sammlung ansehen'}</a><a class="btn alt" href="#regal">Sammlung sichern</a>${nr ? '<button class="btn alt" data-b="film">Film nochmals ansehen</button>' : ''}<button class="btn alt" data-b="neu">Nochmals spielen</button></div></div></div>`, N);
    if (nr) Start.figur($('#d3'), t.world); };
  const film = () => { const z = () => { st.film = 1; merk(); ende(); }; nr ? Vorher.baer(app, t.world, no, G.g, V.host, z) : z(); };
  const kopf = (h, p) => `<div class="lead">${face(t.world)}<div><h2 id="gzh" tabindex="-1">${h}</h2><p>${p}</p><button class="zu-regel" data-b="regel">So geht es</button></div></div>`;
  const hilfe = (r, los) => `<div class="paper" id="paper"><h3>So geht es</h3><p style="margin:8px 0 0">${r}</p>${los ? '' : '<div class="acts"><button class="btn alt small" data-b="tip">Tipp zeigen</button><button class="btn alt small" data-b="re">Neu beginnen</button></div>'}</div>`;
  const geschafft = ['Klick! Die Geheimtür geht auf', 'Gelöst!', 'Das Foto ist geflickt', 'Meisterhaft!'];
  const weiter = k => `<div class="won"><div><h3>${geschafft[k]}</h3><p>${k === N - 1 ? (nr ? `${V.host} hat noch etwas für dich.` : 'Das war das letzte Rätsel.') : `Noch ${N - 1 - k === 1 ? 'ein Rätsel' : (N - 1 - k) + ' Rätsel'}.`}</p></div><button class="btn" data-b="weiter">${k === N - 1 ? (nr ? 'Geheimnis erfahren' : 'Zur Bande') : 'Weiter'}</button></div>`;
  const draw = () => { const k = st.k; if (k >= N) return st.film || !nr ? ende() : film();
    if (!k) { const s = L.start.slice(); st.p.forEach((v, i) => v && KB.press(s, i)); const n = s.filter(x => x).length; sieg = !n;
      return rahmen(`<div class="wrap level">${kopf(`${V.host}${nr ? ` Nr. ${no}` : ''} zeigt dir sein Geheimzimmer`, `«${V.bonus}» Dahinter warten noch ${N - 1 === 2 ? 'zwei' : 'drei'} Rätsel.`)}<div class="board" id="board"><div class="lights">${s.map((v, i) => `<button data-l="${i}" class="${v ? 'on' : ''} ${tip === i ? 'tipon' : ''}" aria-label="Lampe ${i + 1}, ${v ? 'an' : 'aus'}"></button>`).join('')}</div>${sieg ? weiter(0) : `<p class="msg" role="status">${n} ${n === 1 ? 'Lampe brennt' : 'Lampen brennen'} noch</p>`}</div>${hilfe('Schalte alle Lampen aus. Jede Lampe schaltet sich selbst und ihre direkten Nachbarn um: oben, unten, links und rechts.', sieg)}</div>`, 0); }
    const { A, p, d } = hol(k); sieg = A.gut(p, d); if (!sieg && !wort && A.voll(p, d)) wort = 'Alles ausgefüllt, aber etwas stimmt noch nicht.';
    rahmen(`<div class="wrap level">${kopf(k === 1 ? G.n : k === 2 ? 'Das zerrissene Foto' : G.m, `«${k === 1 ? G.t : k === 2 ? G.f : G.mt}»`)}<div class="board gz ${sieg ? 'ok' : ''}" id="board">${A.html(p, d, t.world)}${sieg ? weiter(k) : `<p class="msg" role="status">${wort}</p>`}</div>${hilfe(k === 2 ? 'Tippe zwei Schnipsel an, um sie zu tauschen. Was schon richtig liegt, hat keinen Rand mehr.' : G.r, sieg)}</div>`, k); wort = ''; };
  const neuZeichnen = oben => { const y = scrollY, f = document.activeElement?.dataset, q = f && ['l', 'z', 'w', 'h', 'b', 'i'].find(a => f[a] !== undefined), v = q && f[q]; draw(); if (oben) { scrollTo(0, 0); $('#gzh')?.focus({ preventScroll: true }); } else { scrollTo(0, y); if (q) app.querySelector(`[data-${q}="${v}"]`)?.focus({ preventScroll: true }); if (sieg) $('.won')?.scrollIntoView({ block: 'nearest', behavior: smooth() }); } };
  app.onclick = e => { const b = e.target.closest('[data-l],[data-b],[data-z],[data-i],[data-w],[data-h]'); if (!b || !app.contains(b)) return; const D = b.dataset, k = st.k;
    if (D.b === 'weiter') { st.k++; merk(); return st.k >= N ? (scrollTo(0, 0), draw()) : neuZeichnen(true); } if (D.b === 'film') return film(); if (D.b === 'regel') return act.regel(); if (D.b === 'neu') { st.k = 0; st.p.fill(0); st.z = {}; st.film = 0; merk(); return neuZeichnen(true); }
    if (k >= N || sieg) return;
    if (!k) { if (D.l) { st.p[D.l] ^= 1; tip = -1; } else if (D.b === 're') { st.p.fill(0); tip = -1; } else if (D.b === 'tip') tip = [...Array(25).keys()].find(i => (L.sol.includes(i) ? 1 : 0) !== st.p[i]); else return; }
    else { const { A, p, d } = hol(k); if (D.b === 're') st.z[k] = A.start(p); else if (D.b === 'tip') { A.hilf(p, d); wort = 'Ein Schritt ist gemacht.'; } else if (D.b) return; else wort = A.tip(p, d, D) || ''; }
    merk(); neuZeichnen(); };
  draw();
}
function finale() {
  const g = store.get('kb-baeren', {}); if (!IDS.every(x => g[x])) return home('Die letzte Tür öffnet sich erst mit allen acht Bären.');
  chest = null; w = W.labor; theme('tempel'); document.title = 'Pawdlock – die letzte Tür'; const seed = IDS.map(x => g[x]).join('');
  const V = { things: KBW.T, rooms: ['schiff', 'winter', 'casino', 'gummi', 'detektiv', 'tempel', 'orakel'].map((x, i) => W[x].rooms[i % 3]), scene: { name: 'die goldene Honigwabe' } }, key = 'kb2-finale-' + seed;
  S = store.get(key, null) || { key, ch: 4, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {} };
  X = { p: KB.crime(seed, V, KBW.CAST, 8), d: S.d[4] ||= {}, kurz: 'Wabe', done: () => S.done.includes(4) };
  X.win = () => { S.done.includes(4) || S.done.push(4); save(); const t = X.p.cast[X.p.thief].name; $('#board').innerHTML = `<div class="won"><div><h3>Die letzte Tür ist offen</h3><p>${t} hatte die Honigwabe versteckt, damit ihr alle zusammenkommt. Es gibt ein Fest, und du bist Ehrengast. Danke fürs Knacken!</p></div><a class="btn" href="#">Zur Bande</a></div>`; };
  Musik.welt('orakel'); app.innerHTML = `<div class="game">${bar('tempel', '<b style="margin:auto">Die letzte Tür</b>', clock(S.secs))}<main id="m"></main></div>`;
  layout('tempel', 'Das grosse Treffen', 'Alle acht Bären sind da, doch die goldene Honigwabe fehlt. Sieben Bären waren im Haus. Nur einer war mit der Wabe im selben Raum.'); crime();
}
/* Urkunde mit Namen, zum Drucken */
const urkunde = wofuer => `<div class="urk" id="urk"><small>Pawdlock</small><h2>Meisterknacker</h2><p>Diese Urkunde bekommt</p><output id="un">${S.name ? S.name.replace(/[&<>"]/g, '') : '&nbsp;'}</output><p>${wofuer} <b>${w.titel}</b>.</p><div class="us">${face(chest.world)}<span>${S.datum ||= new Date().toLocaleDateString('de-CH')}<br>${w.host}</span></div></div>
  <form class="code" id="uf" style="margin:20px auto 0"><input id="ui" aria-label="Dein Name für die Urkunde" placeholder="Dein Name" maxlength="24" style="text-transform:none" value="${(S.name || '').replace(/[&<>"]/g, '')}"><button class="btn">Drucken</button></form>`;
const urkundeAn = () => { $('#ui').oninput = e => { S.name = e.target.value; $('#un').textContent = S.name || ' '; save(); }; $('#uf').onsubmit = e => { e.preventDefault(); print(); }; };
/* ---------- Geheimakte (Abenteuertruhe und digitale Truhe): Kennwort vom Papier, dann zwei Rätsel zum Versteck. ----------
   Foto, Geheimwort und Aussagen stehen auch hier, gehören aber zur Truhe: A.vor ist dort gesetzt. */
let A = null;
function akte(t) {
  chest = t; w = W[t.world]; theme(t.world); A = KB.akte(t.world, t.seed); const key = 'kb2-' + t.token;
  S = store.get(key, null) || { key, akte: 1, ch: 1, done: [], hints: [0, 0, 0], secs: 0, d: {}, off: {} }; siegel();
}
const wachs = i => `<svg viewBox="0 0 44 44" width="38" height="38"><path d="M22 3l5 4 6-1 2 6 6 3-2 6 3 6-5 4-1 6-7 0-4 5-5-3-6 2-3-6-6-2 1-6-4-5 5-4 0-7 6-1 3-6z" fill="${S.done.includes(i) ? '#ffb800' : '#26222d'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${S.done.includes(i) ? `<path d="M14 23l6 6 11-13" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="22" y="29" text-anchor="middle" font-family="Lilita" font-size="19" fill="#fff3dc">${i}</text>`}</svg>`;
function siegel() {
  document.title = 'Pawdlock – Geheimakte'; const c = S.ch, id = chest.world;
  app.innerHTML = `<div class="game">${bar(id, `<div class="wachs" role="img" aria-label="${S.done.length} von 3 Siegeln gebrochen">${[1, 2, 3].map(wachs).join('')}</div>`, clock(S.secs))}<main id="m"></main></div>`;
  if (c > 3) return schluss();
  X = { d: S.d[c] ||= {}, done: () => S.done.includes(c) }; c === 1 ? kennwort() : versteck(c); if (isDone()) X.win(); hints();
}
/* Zwei Rätselarten, die in dieser Welt noch nicht vorkamen */
const SPUR = { labor: ['path', 'pixel'], schiff: ['pixel', 'towers'], winter: ['path', 'pixel'], casino: ['path', 'pixel'], gummi: ['path', 'pixel'], detektiv: ['tents', 'towers'], tempel: ['tents', 'towers'], orakel: ['path', 'pixel'] };
const SPURTEXT = { path: { titel: 'Die Fluchtspur', text: 'Vom Tatort führen 25 Fussabdrücke hinaus. Die meisten Nummern sind verwischt. Setz den Weg wieder zusammen.', knopf: 'Spur folgen' }, tents: { titel: 'Das Nachtlager', text: 'Die beiden haben im Freien übernachtet. Finde heraus, wo ihre Zelte standen.', knopf: 'Lager prüfen' },
  pixel: { titel: 'Das Zeichen am Versteck', text: 'An der Wand ist ein Zeichen eingeritzt, aber nur die Zahlen am Rand sind noch lesbar. Male es nach.', knopf: 'Zeichen prüfen' }, towers: { titel: 'Der Kistenstapel', text: 'Im Versteck stapeln sich Kisten. Vom Rand sieht man nur einen Teil. Wie hoch sind die Stapel?', knopf: 'Stapel prüfen', stock: 'Kisten' } };
function versteck(c) {
  const art = SPUR[chest.world][c - 2], von = IDS.map(x => W[x].kap.find(k => k.art === art)).find(Boolean), sn = w.scene.name, T = SPURTEXT[art];
  X.k = { ...von, ...T, regel: art === 'towers' ? von.regel.replace('Chips', 'Kisten') : von.regel, ok: c === 2 ? ['Das zweite Siegel bricht', 'Du bist dem Versteck ganz nah.'] : ['Das letzte Siegel bricht', `Hier ist es also: ${sn} ist wieder da!`] }; X.p = KB.KIND[art](chest.world + '|' + chest.seed + '|akte' + c, X.k);
  layout(chest.world, T.titel, T.text, X.k.regel); KIND[art]();
}
function kennwort() {
  if (A.vor) return geheimwort();
  const n = A.wort.length, dg = store.get('kb-digi-' + chest.token, null); X.win = () => solved('Das erste Siegel bricht', `«${A.wort}» war das Kennwort. Jetzt erfährst du, wohin die Diebe gelaufen sind.`);
  layout(chest.world, 'Das Kennwort', `Du bist also in der Akte. ${A.dieb.name} und ${A.leute[A.a].name} haben alles zugegeben. Aber ${w.scene.name} fehlt noch immer! Wer das Versteck finden will, braucht das Kennwort${dg ? '. Unter dem doppelten Boden stand: <b class="chif">' + dg.c + '</b>' : ' von deinem Papier.'}`, (dg ? '' : 'Auf der Geheimakte aus deiner Truhe steht ein verschlüsseltes Wort. ') + ' Was die Truhe geöffnet hat, öffnet auch dieses Wort.');
  $('#board').innerHTML = `<form class="kenn" id="kf"><label for="kw">Kennwort mit ${n} Buchstaben</label><input id="kw" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="${n + 3}" value="${X.d.v || ''}" ${isDone() ? 'disabled' : ''}></form>${foot('Siegel brechen')}`;
  const rein = v => v.toUpperCase().replace(/[^A-Z]/g, ''); $('#kw').oninput = e => { X.d.v = rein(e.target.value); }; $('#kf').onsubmit = e => { e.preventDefault(); act.check(); };
  X.check = () => rein($('#kw').value) === A.wort; X.bad = 'Das Siegel hält. Prüfe Buchstabe für Buchstabe.'; X.tip = null;
  X.tips = () => ['Nimm deinen Truhencode. Gehe beim ersten Buchstaben so viele Schritte im Alphabet zurück, wie die erste Ziffer sagt. Zweiter Buchstabe, zweite Ziffer. Beim vierten Buchstaben beginnst du wieder mit der ersten Ziffer. Vor A kommt Z.', `Das Kennwort beginnt mit ${A.wort.slice(0, 2)} und endet auf ${A.wort.at(-1)}.`, `Das Kennwort ist ${A.wort}.`];
}
/* Geheimwort auf der Rückseite des Fotos, Schlüssel ist die Uhrzeit */
function geheimwort() {
  const n = A.wort.length, [a, b, c] = A.ziffern; X.win = () => solved('Das war das Geheimwort', `«${A.wort}»! Jetzt reden die anderen fünf Bären.`);
  layout(chest.world, 'Das Geheimwort', `Auf der Rückseite des Fotos steht ein verschlüsseltes Wort: <b class="chif">${A.geheim}</b> Die Zeugen reden nur, wenn du es entschlüsselst.`, 'Den Schlüssel hast du schon gesehen: Er steht vorne auf dem Foto.');
  $('#board').innerHTML = `<div class="fotoklein"><svg viewBox="0 0 300 300" role="img" aria-label="Foto von der Tatnacht, ${A.zeit} Uhr">${fotoBild()}</svg></div><form class="kenn" id="kf"><label for="kw">Geheimwort mit ${n} Buchstaben</label><input id="kw" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="${n + 3}" value="${X.d.v || ''}" ${isDone() ? 'disabled' : ''}></form>${foot('Wort prüfen')}`;
  const rein = v => v.toUpperCase().replace(/[^A-Z]/g, ''); $('#kw').oninput = e => { X.d.v = rein(e.target.value); }; $('#kf').onsubmit = e => { e.preventDefault(); act.check(); };
  X.check = () => rein($('#kw').value) === A.wort; X.bad = 'Die Zeugen schweigen. Prüfe Buchstabe für Buchstabe.'; X.tip = null;
  X.tips = () => [`Die Uhrzeit ist der Schlüssel: ${A.zeit}, also ${a}, ${b} und ${c}. Gehe beim ersten Buchstaben ${a} ${a === '1' ? 'Schritt' : 'Schritte'} im Alphabet zurück, beim zweiten ${b}, beim dritten ${c}. Dann beginnt es wieder mit ${a}. Vor A kommt Z.`, `Das Wort beginnt mit ${A.wort.slice(0, 2)} und endet auf ${A.wort.at(-1)}.`, `Das Geheimwort ist ${A.wort}.`];
}
const fotoBild = () => { const f = w.farbe, b = A.dieb.id; return `<rect width="300" height="300" fill="${f.wall}"/><path d="M0 70h300M0 140h300M60 0v70M190 0v70M120 70v70M250 70v70" stroke="${f.tile}" stroke-width="7"/><rect y="236" width="300" height="64" fill="${f.deep}"/><circle cx="238" cy="52" r="27" fill="#ffe9a8" stroke="${INK}" stroke-width="5"/><path d="M130 236h160v-14H130zM146 236v52M274 236v52" fill="${INK}" stroke="${INK}" stroke-width="9"/><g fill="#17131c"><circle cx="212" cy="142" r="43"/><circle cx="176" cy="106" r="17"/><circle cx="248" cy="106" r="17"/><path d="M166 222q-6-52 46-52t46 52z"/></g><text x="212" y="161" text-anchor="middle" font-family="Lilita" font-size="54" fill="${f.glow}">?</text><image href="img/${b}.webp" x="4" y="58" width="136" height="236" preserveAspectRatio="xMidYMax meet"/><g transform="translate(206 246) scale(.84)">${Thema.KRIMI[chest.world].bild}</g><text x="12" y="28" font-family="Rubik" font-weight="700" font-size="18" fill="#fff">${A.zeit}</text>`; };
function bild() {
  const d = X.d; d.f ||= A.foto.slice(); const F = fotoBild(); let tip = -1;
  X.win = () => solved('Ein Foto von der Tatnacht', `Um ${A.zeit} Uhr steht ${A.dieb.name} da, und im Schatten noch jemand: der Komplize! ${neuW(chest.world)?.[4.4] ? 'Das Foto ist voller Pfotenabdrücke.' : 'Auf der Rückseite ist ein Wort notiert.'}`);
  layout(chest.world, 'Das zerrissene Foto', `Der Codezettel ist weg! ${A.dieb.name} hatte einen Komplizen, und der hat das Beweisfoto zerschnitten. Schieb die Teile zusammen.`, 'Tippe ein Teil neben der Lücke an, dann rutscht es hinein. Die Lücke gehört am Schluss nach unten rechts.');
  X.draw = () => { const fertig = isDone(), leer = d.f.indexOf(8); $('#board').innerHTML = `<div class="schieb ${fertig ? 'ganz' : ''}">${d.f.map((x, i) => x === 8 && !fertig ? '<span></span>' : `<button data-a="fs" data-i="${i}" class="${tip === i ? 'tipon' : ''}" ${!fertig && KB.nachbar(leer).includes(i) ? '' : 'tabindex="-1"'} aria-label="Bildteil ${x + 1} auf Platz ${i + 1}"><svg viewBox="${x % 3 * 100} ${(x / 3 | 0) * 100} 100 100">${F}</svg></button>`).join('')}</div>${foot('')}`; };
  X.zieh = i => { const b = d.f.indexOf(8); if (isDone() || !KB.nachbar(b).includes(i)) return; d.f[b] = d.f[i]; d.f[i] = 8; tip = -1; const ok = d.f.every((x, k) => x === k); if (ok) S.done.push(S.ch); X.draw(); save(); if (ok) X.win(); };
  X.hilf = () => { tip = KB.schub(d.f); X.draw(); }; X.ganz = () => { d.f = [0, 1, 2, 3, 4, 5, 6, 7, 8]; S.done.push(S.ch); X.draw(); X.win(); };
  X.draw(); X.knopf = () => { if (!isDone()) $('#hint').innerHTML = `<div class="acts">${S.hart && !rest() ? '' : `<button class="btn alt small" data-a="fh">Nächster Zug</button>${S.hart ? '' : '<button class="btn alt small" data-a="fg">Foto zusammensetzen</button>'}`}${S.hart ? leichter() : ''}</div>${S.hart ? `<p class="vorrat">${vorrat()}</p>` : ''}`; }; X.knopf();
}
function luegen() {
  const d = X.d, L = A.leute, N = A.N, z = ['', 'eine', 'zwei', 'drei'][N], m = d.m ||= [0, 0, 0, 0, 0]; d.wer ??= -1; const nm = i => L[i].name;
  const satz = s => ({ ich: 'Ich war es nicht.', war: `${nm(s.j)} war es.`, nicht: `${nm(s.j)} war es nicht.`, luegt: `${nm(s.j)} lügt.`, ehrlich: `${nm(s.j)} sagt die Wahrheit.`, oder: `Es war ${nm(s.j)} oder ${nm(s.k)}.` })[s.v];
  X.win = () => solved('Der Komplize ist gefunden', `${nm(A.a)} stand in der Tatnacht im Schatten, gibt es zu und rückt den Codezettel heraus.`);
  layout(chest.world, 'Fünf Aussagen', `Wer war der Schatten auf dem Foto? Fünf Bären sagen aus, und einer davon war der Komplize. Genau ${z} von ihnen lügen.`, `Entscheide bei jeder Aussage, ob sie wahr oder gelogen ist. Es sind genau ${z} Lügen. Auch wer nicht Komplize ist, kann lügen. Tippe am Schluss auf den Komplizen.`);
  X.draw = () => { const f = isDone(); $('#board').innerHTML = `<div class="aus">${L.map((b, i) => `<div><span class="av" style="background:${b.bg}">${face(b.id)}</span><p><b>${b.name}</b>«${satz(A.aus[i])}»</p><div class="wl"><button data-a="lw" data-i="${i}" data-v="1" class="${m[i] === 1 ? 'w' : ''}" aria-pressed="${m[i] === 1}">Wahr</button><button data-a="lw" data-i="${i}" data-v="2" class="${m[i] === 2 ? 'l' : ''}" aria-pressed="${m[i] === 2}">Lüge</button></div></div>`).join('')}</div><p class="zahl">Lügen markiert: ${m.filter(x => x === 2).length} von ${N}</p><div class="chips" style="--n:5">${L.map((b, i) => `<button data-a="lk" data-i="${i}" style="--c:${b.bg}" class="${d.wer === i ? 'sel' : ''}" aria-label="${b.name} ist der Komplize" aria-pressed="${d.wer === i}">${face(b.id)}</button>`).join('')}</div>${f ? '' : foot('Komplizen überführen')}`; };
  X.check = () => d.wer === A.a && m.every((x, i) => x === (A.t[i] ? 1 : 2)); X.bad = () => m.includes(0) ? 'Entscheide zuerst bei jeder Aussage: wahr oder Lüge?' : d.wer < 0 ? 'Tippe unten auf den Komplizen.' : 'So geht es nicht auf. Mindestens etwas davon stimmt nicht.';
  const eh = A.t.indexOf(true), lu = A.t.indexOf(false); X.tip = null;
  X.tips = () => ['Nimm an, ein bestimmter Bär war es. Welche Aussagen wären dann wahr, welche gelogen? Passt die Anzahl der Lügen nicht, war er es nicht. Probiere so alle fünf durch.', `${nm(eh)} sagt die Wahrheit, ${nm(lu)} lügt.`, `${nm(A.a)} war der Komplize. Gelogen haben ${A.t.map((x, i) => x ? '' : nm(i)).filter(Boolean).join(' und ')}.`];
  X.draw();
}
function schluss() {
  const g = store.get('kb-baeren', {}); g[chest.world] ||= chest.seed; store.set('kb-baeren', g); const all = IDS.every(x => g[x]);
  $('#m').innerHTML = `<section class="intro">${Art.scene(chest.world)}<div class="wrap" style="display:block"><div class="end" style="position:relative"><h1>Fall abgeschlossen</h1><p style="font-size:20px;margin-top:14px">${A.dieb.name} und ${A.leute[A.a].name} haben alles erzählt.</p><p style="font-size:19px">«${w.nachspiel}»<br>${w.host}</p>
  ${urkunde('für elf Rätsel, drei Siegel und einen vollständig gelösten Fall in')}
  <p style="margin-top:22px">${w.host} gehört jetzt zu deiner Bärenbande.</p><div class="acts" style="justify-content:center"><a class="btn alt" href="#${all ? 'finale' : ''}">${all ? 'Die letzte Tür öffnen' : 'Zur Bande'}</a></div></div></div></section>`; save();
  urkundeAn();
}
/* ---------- Bedienung ---------- */
const fenster = (html, knopf, tu) => { $('dialog')?.remove(); document.body.insertAdjacentHTML('beforeend', `<dialog class="k-frage" aria-labelledby="kft">${html}<div class="acts"><button class="btn" data-j="1">${knopf}</button></div></dialog>`); const g = $('dialog'); g.onclick = e => { const b = e.target.closest('[data-j]'); if (!b && e.target !== g) return; g.close(); if (b && tu) tu(); }; g.onclose = () => g.remove(); g.showModal(); };
const frage = (h, t, ja, tu) => { $('dialog')?.remove(); document.body.insertAdjacentHTML('beforeend', `<dialog class="k-frage" aria-labelledby="kft"><h2 id="kft">${h}</h2><p>${t}</p><div class="acts"><button class="btn" data-j="1">${ja}</button><button class="btn alt" data-j="">Abbrechen</button></div></dialog>`); const g = $('dialog'); g.onclick = e => { const b = e.target.closest('[data-j]'); if (!b && e.target !== g) return; g.close(); if (b?.dataset.j) tu(); }; g.onclose = () => g.remove(); g.showModal(); };
const step = (el, i, v) => { $('#' + el + i).textContent = v; };
const act = {
  tuer(b) { S.wo = b.dataset.w; save(); render(); scrollTo(0, 0); }, karte() { S.wo = ''; S.ch = 1; save(); render(); scrollTo(0, 0); }, orden() { S.ch = 6; S.wo = ''; save(); render(); scrollTo(0, 0); },
  nx(b, i) { if (!isDone()) X.tu(i); },
  fs(b, i) { X.zieh(i); }, fh() { if (S.hart) { if (!rest()) return; S.hints[hi()] = (S.hints[hi()] || 0) + 1; } X.hilf(); X.knopf(); }, fg() { X.ganz(); }, lw(b, i) { if (isDone()) return; const v = +b.dataset.v, m = X.d.m; m[i] = m[i] === v ? 0 : v; X.draw(); hints(); save(); }, lk(b, i) { if (isDone()) return; X.d.wer = i; X.draw(); save(); },
  probe() { go('probe'); }, zu(b) { blick(b.dataset.w); }, hin(b) { hin(b.dataset.w); }, ablauf(b) { Ablauf.waehle(+b.dataset.i); }, ablaufPause() { Ablauf.pause(); }, ablaufSchritt(b) { Ablauf.schritt(+b.dataset.i); },
  vor() { Vorher.zeig($('#m'), chest.world, () => render()); scrollTo(0, 0); }, start() { S.ch = 1; save(); render(); scrollTo(0, 0); }, next() { if (fest()) { S.wo = ''; S.ch = 1; } else if (S.akte) S.ch++; else { const L = REIHE(); S.ch = S.ch < 1 ? 1 : L[L.indexOf(S.ch) + 1] || 6; } save(); render(); scrollTo(0, 0); },
  again() { S = { key: S.key, vor: 1, hart: S.hart, ch: 0, done: [], hints: [0, 0, 0, 0, 0], secs: 0, d: {}, off: {} }; save(); render(); scrollTo(0, 0); },
  off(b) { const k = b.dataset.k; S.off[k] = !S.off[k]; b.classList.toggle('off', S.off[k]); b.setAttribute('aria-pressed', S.off[k]); },
  check() { if (isDone()) return; X.check() ? win() : say(typeof X.bad === 'function' ? X.bad() : X.g ? X.g.bad() : X.bad); },
  tip() { if (S.hart && !rest()) return; const h = hi(); S.hints[h] = (S.hints[h] || 0) + 1; X.tip?.(S.hints[h]); hints(); },
  stufe(b, i) { S.hart = i; save(); document.querySelectorAll('.k-stufe button').forEach(x => x.setAttribute('aria-pressed', x === b)); const pr = $('.prog'); if (pr) pr.innerHTML = prog(); },
  leicht() { frage('Auf Normal wechseln?', 'Du bekommst wieder beliebig viele Tipps. Gelöste Kapitel bleiben gelöst, das aktuelle Rätsel beginnt neu.', 'Wechseln', () => { S.mehr = tippsGesamt(); S.hints = [0, 0, 0, 0, 0]; S.off = {}; S.hart = 0; if (S.ch === 3.5) S.ch = 4; save(); render(); scrollTo(0, 0); }); },
  nochhart() { if (Digital.istDigital(chest)) return; act.again(); S.hart = 1; save(); render(); },
  fl(b, i) { if (isDone()) return; const d = X.d; if (d.sel < 0) d.sel = i; else { [d.o[d.sel], d.o[i]] = [d.o[i], d.o[d.sel]]; d.sel = -1; } X.draw(); $(`.shelf button:nth-child(${i + 1})`).focus({ preventScroll: true }); },
  vu(b, i) { if (isDone()) return; const v = X.d.v; v[i] = v[i] % 9 + 1; step('v', i, v[i]); }, vd(b, i) { if (isDone()) return; const v = X.d.v; v[i] = v[i] <= 1 ? 9 : v[i] - 1; step('v', i, v[i]); },
  pp(b, i) { if (isDone() || X.d.fix.includes(i)) return; X.d.t[i]++; if (X.draw()) win(); },
  regel() { $('#paper')?.scrollIntoView({ block: 'start', behavior: smooth() }); },
  gc(b, i) { if (isDone() || X.g.given(i) || X.d.fix.includes(i)) return; X.d.v[i] = (X.d.v[i] + 1) % (X.g.max + 1); b.innerHTML = X.g.show(X.d.v[i]); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/Wert \d+/, 'Wert ' + X.d.v[i])); say(''); },
  ps(b, i) { if (isDone() || X.p.given[i] || X.d.fix.includes(i)) return; X.d.sel = i; X.draw(); },
  pn(b, n) { const d = X.d; if (isDone()) return; if (d.sel < 0) return say('Wähle zuerst ein leeres Feld.'); const q = d.v.indexOf(n); if (n && q >= 0) { if (d.fix.includes(q)) return; d.v[q] = 0; } d.v[d.sel] = n; X.draw(); },
  /* Krimi: Figur antippen, Feld antippen. Danach ist wieder keine Figur gewählt. */
  cs(b, i) { const d = X.d; if (isDone() || X.fall) return; const card = b.classList.contains('card'), an = d.sel !== i; d.sel = an ? i : -1; if (d.mode === 'no') d.mode = ''; if (an) X.hops = i; X.draw(); if (card && an && innerWidth < 861) $('#board').scrollIntoView({ block: 'start', behavior: smooth() }); },
  cm(b) { const d = X.d; d.mode = d.mode === b.dataset.m ? '' : b.dataset.m; X.draw(); },
  cc(b, i) { const { p, d } = X; if (isDone() || X.fall) return; const was = d.at.indexOf(i), o = p.obj[i], zu = o && !p.free.includes(i), nm = f => badge(p, f).name, nein = t => { X.m = { t, w: 1 }; X.draw(); const h = $(`.hit[data-i="${i}"]`); h.classList.add('nein'); };
    if (d.mode === 'no') { if (was >= 0) return; if (zu) return nein('Hier kann ohnehin niemand stehen.'); snap(d); d.x = d.x.includes(i) ? d.x.filter(v => v !== i) : [...d.x, i]; return X.draw(); }
    if (d.mode === 'mark') { if (d.sel < 0) return nein('Wähle zuerst eine Figur, deren Buchstaben du setzen willst.'); if (was >= 0) return nein(`Hier steht schon ${nm(was)}.`); if (zu) return nein(`${p.things[o].n}: Da kann niemand stehen.`); snap(d); const m = d.m[d.sel] ||= []; d.m[d.sel] = m.includes(i) ? m.filter(v => v !== i) : [...m, i]; const c = d.m[d.sel].length; X.m = { t: `${nm(d.sel)} ist jetzt auf ${c === 1 ? 'einem Feld' : c + ' Feldern'} möglich.` }; return X.draw(); }
    if (was >= 0 && (d.sel < 0 || d.sel === was)) { snap(d); d.at[was] = -1; d.sel = -1; X.m = { t: `${nm(was)} entfernt.` }; return X.draw(); }
    if (d.sel < 0) return nein('Wähle zuerst eine Figur aus.');
    if (zu) return nein(`${p.things[o].n}: Da darf niemand stehen.`);
    snap(d); if (was >= 0) d.at[was] = -1; d.at[d.sel] = i; d.x = d.x.filter(v => v !== i); X.neu = d.sel; d.sel = -1; X.draw(); },
  cu() { const d = X.d; if (!d.hist.length) return; [d.at, d.x, d.m] = JSON.parse(d.hist.pop()); X.draw(); },
  cx() { frage('Alles leeren?', 'Alle Figuren, Buchstaben und Notizen werden entfernt.', 'Leeren', () => { const d = X.d; snap(d); d.at = d.at.map(() => -1); d.x = []; d.m = {}; d.sel = -1; X.draw(); save(); }); },
  ct() { if (S.hart && !rest()) return; const { p, d } = X, bad = d.at.findIndex((v, f) => v >= 0 && v !== p.at[f]); S.hints[3]++;
    if (bad >= 0) { const nm = bad === p.n - 1 ? p.scene : p.names[bad]; d.log.push(`${nm[0].toUpperCase() + nm.slice(1)} steht noch nicht richtig. Schau dir diese Figur nochmals an.`); return X.draw(); }
    d.st ??= -1; do d.st++; while (d.st < p.steps.length - 1 && d.at[p.steps[d.st].f] >= 0); const s = p.steps[Math.min(d.st, p.steps.length - 1)]; d.log.push(s.text); d.sel = s.f; d.mode = ''; X.hops = s.f; if (d.st >= p.steps.length - 1) d.st = -1; X.draw(); },
  cl() { frage('Lösung zeigen?', 'Alle Figuren springen auf ihr richtiges Feld. Danach geht die Geschichte weiter.', 'Lösung zeigen', () => { const { p, d } = X; S.hints[3]++; X.hilfe = 1; d.at = p.at.slice(); d.x = []; d.m = {}; d.sel = -1; ueberfuehrt(); save(); }); },
  ck() { const m = KB.crimeCheck(X.p, X.d.at); if (m) fenster(`<h2 id="kft">Noch nicht ganz …</h2><p>${m}</p>`, 'Weiter knobeln'); else ueberfuehrt(); },
  no(b, i) { const d = X.d, x = String(i); d.no = d.no.includes(x) ? d.no.filter(v => v !== x) : [...d.no, x]; b.classList.toggle('off'); b.setAttribute('aria-pressed', d.no.includes(x)); },
  du(b, i) { const v = X.d.v; v[i] = (v[i] + 1) % 10; step('d', i, v[i]); X.t?.dreh(i, 1); }, dd(b, i) { const v = X.d.v; v[i] = (v[i] + 9) % 10; step('d', i, v[i]); X.t?.dreh(i, -1); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; act[b.dataset.a](b, +b.dataset.i); save(); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.hit')) { e.preventDefault(); const i = e.target.dataset.i; e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); $(`.hit[data-i="${i}"]`)?.focus(); } });
addEventListener('hashchange', () => { $('dialog')?.remove(); app.onclick = null; route(); });
route();
}
