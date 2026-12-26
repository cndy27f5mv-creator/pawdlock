/* Pawdlock – Startseite: Bühne mit 3D-Truhe, Produktlinie, Truhe gestalten */
const Start = (() => {
  const W = KBW.WELT, IDS = KB.WORLDS, $ = (s, r = document) => r.querySelector(s), CODE = '703', PF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ART = {
    truhe: { n: 'Geschenktruhe', f: 'Zum Verschenken', k: 'Du legst dein Geschenk hinein. Die beschenkte Person muss sich den Code erknobeln.', d: ['Truhe mit echtem Zahlenschloss', 'Fünf eigene Rätsel im Browser', 'Doppelter Boden und Schatz-Chip', '4 Gutscheinkarten und Codekarte für dich'] },
    abenteuer: { n: 'Abenteuertruhe', f: 'Zum Selberknacken', k: 'Sie kommt gefüllt und verschlossen zu dir. Was drin ist, weiss nur der Bär.', d: ['Truhe mit echtem Zahlenschloss', 'Fünf eigene Rätsel im Browser', 'Überraschungsinhalt', 'Ein zweiter Fall nach dem Öffnen'] },
    premium: { n: 'Premium-Set', f: 'Zum Verschenken und Sammeln', k: 'Geschenktruhe und passende Bärenfigur mit geheimem Bonusrätsel.', d: ['Alles aus der Geschenktruhe', 'Bärenfigur, etwa 12 cm hoch', 'Bonusrätsel unter dem Sockel', 'Knobelspiel Honigwabe'] },
    atelier: { n: 'Atelier-Bär', f: 'Nummeriert, höchstens 100 Stück pro Bär', k: 'Der Bär als runde Figur, 15 cm hoch. Du bemalst ihn selbst und machst ihn zum Einzelstück.', d: ['Runde Figur in Cremeweiss', 'Eigene Nummer und Echtheitszertifikat', 'Malset und Malvorlage', 'Bonusrätsel nur für Besitzer'] },
    edition: { n: 'Atelier-Edition', f: 'Das Sammlerset mit Truhe', k: 'Geschenktruhe und nummerierter Atelier-Bär aus derselben Welt. Erst knacken, dann malen.', d: ['Alles aus der Geschenktruhe', 'Atelier-Bär mit Nummer und Zertifikat', 'Malset und Malvorlage', 'Knobelspiel Honigwabe'] },
    digital: { n: 'Digitale Truhe', f: 'Sofort losspielen', k: 'Rätseln, Code einstellen, Deckel auf. Alles am Bildschirm, auch als Geschenk mit deiner Nachricht.', d: ['Eine Welt nach deiner Wahl', 'Bei jedem Start neue Rätsel', '3D-Truhe mit Geheimfach', 'Zweiter Fall und Urkunde'], link: '#digital' },
    baer: { n: 'Bärenfigur', f: 'Zum Sammeln', k: 'Ein Bär zum Sammeln. Unter dem Sockel steckt ein Bonusrätsel.', d: ['Bärenfigur, etwa 12 cm hoch', 'In vier Farben gedruckt', 'Sockel mit Namen', 'Bonusrätsel im Browser'] },
  };
  /* Drei Gruppen, jede mit ihren Varianten: k = kurzer Name auf dem Knopf */
  const GRUPPE = {
    truhe: { n: 'Truhe', frage: 'Welche Truhe?', satz: 'Rätsel lösen, Code finden, Deckel auf.', arten: { truhe: 'Geschenk', abenteuer: 'Abenteuer', digital: 'Digital' } },
    baer: { n: 'Bären', frage: 'Welche Figur?', satz: 'Einer der acht Bären für dein Regal.', arten: { baer: 'Klassisch', atelier: 'Atelier' } },
    set: { n: 'Sets', frage: 'Welches Set?', satz: 'Truhe und passender Bär zusammen.', arten: { premium: 'Premium', edition: 'Atelier' } },
  };
  const grp = a => Object.keys(GRUPPE).find(g => a in GRUPPE[g].arten);
  const zuletzt = { truhe: 'truhe', baer: 'baer', set: 'premium' };
  const wahl = { art: 'truhe', welt: 'labor', eigen: false, name: '' };
  let T = null, lade = null, z = [1, 4, 7], offen = false, wo = '', bauAuf = false, geh = false, bunt = false, wart = [];
  const spaeter = (f, ms) => wart.push(setTimeout(f, ms)), ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const skript = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
  let holt = null;
  const hole = () => holt ||= Promise.all([skript('js/truhe-modell.js?v=16'), skript('js/truhe3d.js?v=16'), document.fonts.load('40px Lilita')]);
  const holB = {}, holU = w => holB[w] ||= skript(`js/figur-${w}.js?v=16`).catch(() => {});
  const lade3d = () => lade ||= (async () => { try { await hole(); return T = new Truhe3D(); } catch { document.documentElement.classList.add('ohne3d'); return null; } })();

  const PFEIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h11v11M19 5L6 18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const nav = akt => `<div class="wrap b-kopf"><a class="brand" href="#" ${akt ? '' : 'data-s="intro"'} aria-label="Pawdlock, zur Startseite">${Logo.svg()}<span>Pawdlock</span></a><nav aria-label="Bereiche">${[['', 'Start'], ['spielwiese', 'Spielwiese'], ['truhen', 'Produkte']].map(([h, t]) => `<a href="#${h}" ${akt === h ? 'aria-current="page"' : ''}>${t}</a>`).join('')}<a class="n-etsy" href="${SHOP.etsy}" target="_blank" rel="noopener">Etsy-Shop ${PFEIL}</a></nav></div>`;
  const nummer = err => `<form class="code" id="f"><input id="nr" aria-label="Truhennummer" placeholder="Truhennummer" autocomplete="off" maxlength="14"><button class="btn">Los</button></form><p class="err" id="err" role="alert">${err}</p>`;
  const html = err => `<header class="b0 ${offen ? 'auf' : ''}" id="b0"><div class="b-licht"></div><div class="b-3d" id="b3"><img src="img/truhe-dunkel.webp" alt="" class="b-post"></div>${nav('')}
  <div class="wrap b-mitte"><div class="b-txt"><h1>Das Geschenk, das geknackt werden will</h1><p>Eine echte Schatztruhe mit Zahlenschloss. Sie geht erst auf, wenn die Rätsel gelöst sind.</p><div class="acts"><a class="btn" href="#probe">Erstes Rätsel gratis</a><a class="btn alt" href="#truhen">Truhen entdecken</a></div></div>
  <div class="b-frei"></div></div>
  <div class="b-baeren" id="bb" aria-hidden="true">${IDS.map((x, i) => `<button data-s="baer" data-w="${x}" tabindex="-1" style="--i:${i};background:${W[x].karte}" aria-label="${W[x].host}: Truhe ansehen"><img src="img/${x}-kopf.webp" alt=""></button>`).join('')}</div>
  <div class="b-knack" id="kn"></div></header>
  <section class="ueb" id="ueb"><div class="wrap"><h2>Wohin möchtest du?</h2><p>Auf dieser Seite wird gespielt und gestaltet. Kaufen kannst du in unserem Etsy-Shop.</p><div class="u-karten">
  <article class="u-k u-nr"><div class="u-bild"><img src="img/qr-seite.png" alt=""></div><h3>Ich habe eine Truhe</h3><p>Tippe die Nummer von deiner Karte ein, dann starten deine Rätsel.</p>${nummer(err)}</article>
  <a class="u-k" href="#spielwiese"><div class="u-bild u-b2"><img src="img/labor-kopf.webp" alt=""><img src="img/casino-kopf.webp" alt=""><img src="img/tempel-kopf.webp" alt=""></div><h3>Spielwiese</h3><p>Gratis-Rätsel, die digitale Truhe und deine Bärensammlung.</p><span class="btn small">Zur Spielwiese</span></a>
  <a class="u-k" href="#truhen"><div class="u-bild u-b3"><img src="img/linie-premium.webp" alt=""></div><h3>Produkte</h3><p>Truhe, Bären und Sets ansehen und in 3D gestalten.</p><span class="btn small">Produkte ansehen</span></a></div></div></section>`;
  const seite = (akt, h, p, punkte) => `<header class="s-kopfz">${nav(akt)}<div class="wrap"><h1>${h}</h1><p>${p}</p><div class="s-punkte" role="navigation" aria-label="Auf dieser Seite">${punkte.map(([id, t], i) => `<button data-a="hin" data-w="${id}"><i>${i + 1}</i>${t}</button>`).join('')}</div></div></header>`;
  const kaufen = () => `<section class="band kaufen" id="kaufen"><div class="wrap"><div><h2>Wo kann ich kaufen?</h2><p>Diese Website ist die Spielwiese. Verkauft wird im Etsy-Shop <b>Pawdlock</b>.${SHOP.offen ? '' : ' Die ersten Truhen sind gerade in Vorbereitung. Folge dem Shop auf Etsy, dann verpasst du den Start nicht.'}</p><div class="acts"><a class="btn" href="${SHOP.etsy}" target="_blank" rel="noopener">Etsy-Shop ansehen ${PFEIL}</a><a class="btn alt" href="mailto:${SHOP.mail}">Frage stellen</a></div></div><img src="img/linie-truhe.webp" alt="" loading="lazy"></div></section>`;

  const knack = () => {
    const k = $('#kn'); if (!k) return;
    k.innerHTML = offen ? `<div class="kn-ok"><b>Klick, offen!</b><span>So geht das echte Schloss auf. Bei deiner Truhe verraten dir erst die Rätsel den Code.</span><div class="acts"><a class="btn small" href="#truhen">Truhen entdecken</a><button class="btn alt small" data-s="zu">Nochmals</button></div></div>`
      : `<b class="kn-t">Probier das Schloss aus</b><div class="kn-z">${z.map((v, i) => `<div><button data-s="rauf" data-i="${i}" aria-label="Ziffer ${i + 1} erhöhen">${PF}</button><output id="kz${i}" aria-live="polite">${v}</output><button data-s="runter" data-i="${i}" aria-label="Ziffer ${i + 1} verringern">${PF}</button></div>`).join('')}<button class="btn" data-s="zieh">Öffnen</button></div><span class="kn-h" id="kh">Nur zum Testen, gehört zu keinem Spiel. Stell 7&nbsp;0&nbsp;3 ein.</span>`;
  };
  const stell = (i, r) => { if (offen) return; z[i] = (z[i] + r + 10) % 10; const o = $('#kz' + i); if (o) o.textContent = z[i]; };
  const oeffne = () => {
    if (z.join('') !== CODE) { T?.ruettle(); const h = $('#kh'); if (h) { h.textContent = 'Klemmt noch. Stell 7 0 3 ein, wie in unserem Logo.'; h.classList.remove('shake'); void h.offsetWidth; h.classList.add('shake'); } $('.brand svg')?.classList.add('wink'); return; }
    offen = true; if (innerWidth <= 860) scrollTo({ top: Math.max(0, $('.b-frei').getBoundingClientRect().top + scrollY - 40), behavior: ruhig() ? 'auto' : 'smooth' }); T?.oeffne(true); T?.blick(0, 0); spaeter(() => { $('#b0')?.classList.add('auf'); $('#bb')?.removeAttribute('aria-hidden'); document.querySelectorAll('#bb button').forEach(b => b.tabIndex = 0); }, ruhig() ? 0 : 750); knack(); $('.kn-ok .btn')?.focus({ preventScroll: true });
  };
  const zu = () => { offen = false; z = [1, 4, 7]; $('#b0')?.classList.remove('auf'); $('#bb')?.setAttribute('aria-hidden', 'true'); document.querySelectorAll('#bb button').forEach(b => b.tabIndex = -1); knack(); T?.oeffne(false); spaeter(() => T?.zahl(z), 700); };

  /* ---------- Produktlinie ---------- */
  const wahlKn = (g, akt, tat) => `<div class="l-wahl" role="group" aria-label="${GRUPPE[g].frage}">${Object.entries(GRUPPE[g].arten).map(([a, t]) => `<button data-s="${tat}" data-v="${a}" aria-pressed="${a === akt}">${t}</button>`).join('')}</div>`;
  const linie = () => `<section class="band cream linie" id="linie"><div class="wrap"><h2>Was suchst du?</h2><p>Eine Truhe, einen Bären oder beides zusammen. Tippe auf eine Variante, um sie zu sehen.</p><div class="l-karten">${Object.entries(GRUPPE).map(([g, G]) => { const akt = zuletzt[g]; return `<article class="l-k" data-g="${g}" data-art="${akt}"><div class="l-bild">${Object.keys(G.arten).map(a => `<img src="img/linie-${a}.webp" alt="${ART[a].n} als 3D-Bild" class="${a === akt ? 'an' : ''}" data-p="${a}">`).join('')}</div><div class="l-kopf"><h3>${G.n}</h3><p>${G.satz}</p>${wahlKn(g, akt, 'variante')}</div><div class="l-felder">${Object.keys(G.arten).map(a => `<div class="l-txt ${a === akt ? 'an' : ''}" data-p="${a}"><h4>${ART[a].n}</h4><b>${ART[a].f}</b><p>${ART[a].k}</p><ul>${ART[a].d.map(t => `<li>${t}</li>`).join('')}</ul>${ART[a].link ? `<a class="btn small" href="${ART[a].link}">Digital ansehen</a>` : `<button class="btn small" data-s="zeige" data-v="${a}">In 3D gestalten</button>`}</div>`).join('')}</div></article>`; }).join('')}</div></div></section>`;

  /* ---------- Truhe gestalten ---------- */
  const bau = () => `<section class="bau" id="bau"><div class="wrap"><div class="bau-l"><div class="bau-b" id="bb3"><img src="img/truhe-hell.webp" alt="" class="b-post"><p class="g-info" id="gi" role="status"></p></div><div class="bau-k"><button class="btn alt small" data-s="auf" id="bauf">Truhe öffnen</button><button class="btn alt small" data-s="geheim" id="bgeh">Geheimfach zeigen</button><button class="btn alt small" data-s="malen" id="bmal">Bären bemalen</button><button class="btn alt small" data-s="zufall">Überrasch mich</button></div></div>
  <div class="bau-r"><h2>Gestalte selber</h2>
  <fieldset><legend>Was soll es sein?</legend><div class="w-grp">${Object.entries(GRUPPE).map(([g, G]) => `<button data-s="gruppe" data-v="${g}">${G.n}</button>`).join('')}</div></fieldset>
  <fieldset><legend id="wal"></legend><div class="w-art" id="wa"></div></fieldset>
  <fieldset id="wb"><legend>Welcher Bär?</legend><div class="w-welt">${IDS.map(x => `<button data-s="welt" data-v="${x}" style="background:${W[x].karte}" aria-label="${W[x].titel}"><img src="img/${x}-kopf.webp" alt=""></button>`).join('')}</div><p class="w-info" id="wi"></p></fieldset>
  <fieldset id="ws"><legend>Was steht auf dem Schild?</legend><div class="w-sch"><button data-s="sch" data-v="0" id="ws0"></button><button data-s="sch" data-v="1">Eigener Name</button></div><div id="wn"><label for="wname">Höchstens 14 Zeichen</label><input id="wname" maxlength="14" placeholder="z. B. FÜR LENA" autocomplete="off"></div></fieldset>
  <div class="w-sum" id="sum"></div></div></div></section>`;
  const schildText = () => wahl.art !== 'digital' && wahl.eigen && wahl.name.trim() ? wahl.name.trim().toLocaleUpperCase('de-CH') : '';
  const wunsch = () => { const a = ART[wahl.art]; return `${a.n}\nBär: ${W[wahl.welt].host}\nWelt: ${W[wahl.welt].titel}${nurBaer() ? '' : `\nSchild: ${schildText() || "Name der Welt"}`}`; };
  const platz = () => { const f = $('.b-frei'), b = $('#b0'); if (f && b) b.style.setProperty('--s-oben', Math.round(f.getBoundingClientRect().top - b.getBoundingClientRect().top) + 'px'); };
  const drei = () => {      // 3D-Bild passend zur sichtbaren Stelle
    if (!T || !wo) return; if (T.el && !T.el.isConnected) T.versatz = null; const el = $(wo === 'held' ? '#b3' : '#bb3'); if (!el) return; T.leben = true;
    if (wo === 'held') { const breit = innerWidth > 860; T.versatz = breit ? [.2, innerHeight < 780 ? -.175 : -.16] : [0, -.02]; T.weit = breit ? (innerHeight < 780 ? 2.25 : 2.12) : 1.12; T.mount(el, 'dunkel'); if (T.gh) T.geheim(0); T.zeig({ truhe: true }); T.schild('labor', 'KNACK MICH'); T.zahl(z); if (T.auf !== offen) T.oeffne(offen); T.amRing = (i, r) => { if (!offen) { stell(i, r); T.dreh(i, r); if (z.join('') === CODE) spaeter(oeffne, 520); } }; T.amKoerper = () => { if (!offen) T.ruettle(); }; }
    else { T.versatz = [0, -.03]; T.weit = 1.08; T.mount(el, 'hell'); T.karten('Gutschein', 'Für dich'); const w = wahl.welt, da = window.OB?.[w]; if (rund() && !da) holU(w).then(() => wo === 'bau' && rund() && wahl.welt === w && drei()); T.zeig({ truhe: !nurBaer(), baer: rund() ? (da ? 'rund-' + w : null) : wahl.art === 'premium' || wahl.art === 'baer' ? w : null }); T.bemale(bunt); T.schild(wahl.welt, schildText()); if (T.auf !== bauAuf) T.oeffne(bauAuf); T.amRing = (i, r) => T.dreh(i, r); T.amKoerper = null; if (!!T.gh !== geh) T.geheim(geh ? 1 : 0); }
    el.classList.add('da');
  };
  const rund = () => wahl.art === 'atelier' || wahl.art === 'edition', nurBaer = () => wahl.art === 'baer' || wahl.art === 'atelier';
  const zeig = () => {
    const w = W[wahl.welt], b = $('#bau'); if (!b) return; b.style.setProperty('--bw', w.farbe.wall); b.style.setProperty('--bd', w.farbe.deep);
    const g = grp(wahl.art), dig = wahl.art === 'digital'; zuletzt[g] = wahl.art; b.querySelectorAll('[data-s=gruppe]').forEach(e => e.setAttribute('aria-pressed', e.dataset.v === g));
    if ($('#wa').dataset.g !== g) { $('#wa').dataset.g = g; $('#wal').textContent = GRUPPE[g].frage; $('#wa').innerHTML = Object.keys(GRUPPE[g].arten).map(a => `<button data-s="art" data-v="${a}"><span><b>${ART[a].n}</b>${ART[a].k}</span></button>`).join(''); }
    b.querySelectorAll('[data-s=art]').forEach(e => e.setAttribute('aria-pressed', e.dataset.v === wahl.art)); b.querySelectorAll('[data-s=welt]').forEach(e => e.setAttribute('aria-pressed', e.dataset.v === wahl.welt)); b.querySelectorAll('[data-s=sch]').forEach(e => e.setAttribute('aria-pressed', (e.dataset.v === '1') === wahl.eigen));
    $('#wi').innerHTML = `<b>${w.titel}</b> ${w.kurz}`; $('#ws').hidden = nurBaer() || dig; $('#wn').hidden = !wahl.eigen; $('#ws0').textContent = 'Schild der Welt'; $('#bauf').hidden = nurBaer(); if (nurBaer()) bauAuf = false; const kg = wahl.art === 'truhe' || wahl.art === 'premium' || wahl.art === 'edition' || dig; $('#bmal').hidden = !rund(); $('#bmal').textContent = bunt ? 'Farbe entfernen' : 'Bären bemalen'; $('#bgeh').hidden = !kg; if (!kg || !bauAuf) geh = false; $('#bgeh').textContent = geh ? 'Geheimfach schliessen' : 'Geheimfach zeigen'; $('#gi').innerHTML = geh ? '<b>Leer? Von wegen!</b> Der Schatz-Chip hebelt den doppelten Boden heraus. Darunter liegt ' + (dig ? 'deine Nachricht.' : 'dein Geschenk.') : wahl.art === 'abenteuer' && bauAuf ? '<b>Mehr verraten wir nicht.</b> Was in der Abenteuertruhe steckt, bleibt eine Überraschung.' : ''; $('#bauf').textContent = bauAuf ? 'Truhe schliessen' : 'Truhe öffnen';
    const a = ART[wahl.art], link = SHOP.artikel[wahl.art] || SHOP.etsy;
    $('#sum').innerHTML = `<div class="s-kopf"><img src="img/${wahl.welt}-kopf.webp" alt="" style="background:${w.karte}"><div><h3>${a.n}</h3><span>${w.host}${nurBaer() || dig ? '' : ` · ${schildText() ? 'Schild «' + schildText().replace(/[<>&]/g, '') + '»' : 'Schild der Welt'}`}</span></div></div><ul>${a.d.map(t => `<li>${t}</li>`).join('')}</ul>${dig ? `<a class="btn" href="#digital">Zur digitalen Truhe</a><div class="s-neben"><a href="${link}" target="_blank" rel="noopener">Pawdlock auf Etsy</a><a href="mailto:${SHOP.mail}">Frage stellen</a></div><p>Name und Nachricht gibst du beim Verschenken ein.</p>` : `
    <button class="btn" data-s="kopie">Meinen Entwurf kopieren</button><div class="s-neben"><a href="${link}" target="_blank" rel="noopener">Pawdlock auf Etsy</a><a href="mailto:${SHOP.mail}">Frage stellen</a></div><p id="sm" role="status">Kopiere deinen Entwurf und schick ihn mir, oder füge ihn auf Etsy in deine Nachricht ein.</p>`}`;
    drei();
  };
  const kopiere = async () => { try { await navigator.clipboard.writeText(wunsch()); return true; } catch { return false; } };
  const tu = {
    intro() { if (!ruhig()) { scrollTo(0, 0); Logo.intro(); } }, baer(b) { waehle(b.dataset.w); }, rauf(b, i) { stell(i, 1); T?.dreh(i, 1); }, runter(b, i) { stell(i, -1); T?.dreh(i, -1); }, zieh: oeffne, zu,
    variante(b) { const k = b.closest('.l-k'), a = b.dataset.v; zuletzt[k.dataset.g] = a; k.dataset.art = a; k.querySelectorAll('[data-p]').forEach(e => e.classList.toggle('an', e.dataset.p === a)); k.querySelectorAll('.l-wahl button').forEach(e => e.setAttribute('aria-pressed', e === b)); },
    gruppe(b) { tu.art({ dataset: { v: zuletzt[b.dataset.v] } }); },
    art(b) { wahl.art = b.dataset.v; bunt = false; zeig(); T?.blick(nurBaer() ? -14 : 0); }, welt(b) { wahl.welt = b.dataset.v; zeig(); }, sch(b) { wahl.eigen = b.dataset.v === '1'; zeig(); if (wahl.eigen) $('#wname').focus({ preventScroll: true }); }, auf() { bauAuf = !bauAuf; geh = false; zeig(); }, geheim() { geh = !geh; if (geh) bauAuf = true; zeig(); },
    malen() { bunt = !bunt; zeig(); }, zufall() { let n = 0; geh = false; const s = () => { wahl.welt = IDS[Math.random() * 8 | 0]; if (++n < 7 && !ruhig()) { zeig(); spaeter(s, 90 + n * 16); } else { if (!grp(wahl.art)) wahl.art = 'truhe'; zeig(); T?.blick(360 * Math.sign(Math.random() - .5) + (T?.f.dreh.z || 0)); } }; s(); },
    async kopie() { const ok = await kopiere(); $('#sm').textContent = ok ? 'Kopiert. Jetzt kannst du den Text in eine Nachricht einfügen.' : wunsch().replace(/\n/g, ' · '); },
    zeige(b) { wahl.art = b.dataset.v; bauAuf = geh = bunt = false; if (!$('#bau')) hin(); else { zeig(); hin(); } },
  };
  const hin = () => { if (!$('#bau')) { location.hash = 'truhen'; setTimeout(() => $('#bau')?.scrollIntoView(), 160); } else $('#bau').scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth' }); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b || !tu[b.dataset.s] || b.closest('.ablauf')) return; if (b.tagName === 'A') e.preventDefault(); tu[b.dataset.s](b, +b.dataset.i); });
  document.addEventListener('input', e => { if (e.target.id === 'wname') { wahl.name = e.target.value; const i = e.target.selectionStart; zeig(); e.target.setSelectionRange?.(i, i); } });
  addEventListener('resize', () => { platz(); if (wo === 'held') drei(); });

  function start(mitIntro) {
    const held = !!$('#b3'), b = !!$('#bb3'); wart.forEach(clearTimeout); wart = []; offen = bauAuf = geh = false; z = [1, 4, 7]; wo = held ? 'held' : b ? 'bau' : ''; if (!wo) return;
    if (held) { knack(); platz(); document.fonts.ready.then(platz); } if (b) { zeig(); $('#wname').value = wahl.name; }
    const los = () => { $('#b0')?.classList.add('los'); };
    hole().catch(() => {}); const da = (mitIntro ? new Promise(r => setTimeout(r, 1650)) : Promise.resolve()).then(lade3d).then(t => { if (!t || !($('#b3') || $('#bb3'))) return; t.geheim(0); t.f.ein.v = t.f.bod.v = 0; t.auf = false; clearTimeout(t.tz); t.f.offen.v = t.f.offen.z = 0; t.f.zug.v = t.f.zug.z = 0; t.zahl(z, 1); drei(); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    if (mitIntro) Logo.intro(los, da); else los();
  }
  /* Schluss des Spiels: die eigene Truhe öffnet sich mit dem gefundenen Code */
  function schluss(el, code, welt) {
    lade3d().then(t => { if (!t || !el.isConnected) return; wo = ''; t.geheim(0); t.f.ein.v = t.f.bod.v = 0; t.leben = true; t.versatz = null; t.weit = 1.06; t.amRing = t.amKoerper = null; t.auf = false; t.f.offen.v = t.f.offen.z = 0; t.f.zug.v = t.f.zug.z = 0; t.zahl([0, 0, 0], 1); t.schild(welt); t.zeig({}); t.mount(el, 'dunkel'); el.classList.add('da'); t.blick(0); setTimeout(() => el.isConnected && t.zahl([...code].map(Number)), 500); setTimeout(() => el.isConnected && t.oeffne(true), 1500); });
  }
  /* Bühne für die digitale Truhe */
  function buehne(el, o = {}) {
    return lade3d().then(t => { if (!t || !el.isConnected) return null; wo = ''; clearTimeout(t.tz); clearTimeout(t.tg); t.gh = false; t.f.ein.v = t.f.ein.z = t.f.bod.v = t.f.bod.z = 0; t.leben = true; t.versatz = o.versatz || null; t.weit = o.weit || 1.06; t.amRing = o.ring || null; t.amKoerper = o.auf ? null : () => t.ruettle(); t.auf = false; t.f.offen.v = t.f.offen.z = t.f.zug.v = t.f.zug.z = 0; t.zahl(o.code || [1, 4, 7], 1); t.schild(o.welt || 'labor', (o.name || '').toLocaleUpperCase('de-CH')); t.karten('Geheimakte', o.gruss ? 'Für dich' : 'Bravo!'); t.zeig({}); t.mount(el, 'dunkel'); el.classList.add('da'); t.blick(0); if (o.auf) setTimeout(() => el.isConnected && t.oeffne(true), 500); return t; });
  }
  /* Runder Bär allein, zum Beispiel auf der Seite eines Atelier-Bären */
  function figur(el, welt) { Promise.all([lade3d(), holU(welt)]).then(([t]) => { if (!t || !el.isConnected || !window.OB?.[welt]) return; wo = ''; clearTimeout(t.tz); clearTimeout(t.tg); t.gh = t.auf = false; for (const k of ['ein', 'bod', 'offen', 'zug']) t.f[k].v = t.f[k].z = 0; t.leben = true; t.versatz = null; t.weit = 1.05; t.amRing = t.amKoerper = null; t.bemale(true); t.zeig({ truhe: false, baer: 'rund-' + welt }); t.mount(el, 'dunkel'); el.classList.add('da'); t.blick(0); }); }
  const extras = () => `<section class="band cream extras" id="extras"><div class="wrap"><h2>Ideen für später</h2><p>Das ist noch nicht im Shop. Schreib uns, was du davon haben möchtest.</p><ul>${['Bär als Schlüsselanhänger', 'Schatz-Chip einzeln', 'Knobelspiel Honigwabe', 'Wechselschild mit eigenem Namen', 'Gutscheinkarten im Set', 'Farben zum Nachfüllen'].map(t => `<li>${t}</li>`).join('')}</ul><a class="btn alt small" href="mailto:${SHOP.mail}?subject=Idee%20f%C3%BCr%20Pawdlock">Wunsch schicken</a></div></section>`;
  const waehle = x => { wahl.welt = x; if (nurBaer()) wahl.art = 'truhe'; zeig(); hin(); };
  return { html, nav, seite, nummer, kaufen, linie, bau, extras, start, schluss, buehne, figur, waehle };
})();
