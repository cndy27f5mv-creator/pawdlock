/* Pawdlock – eigene Rätsel je Welt.
   Jede Welt mit Eintrag hier hat vier Rätsel, die es nur bei ihr gibt, und zwei angelehnte mit neuem Level.
   Krimi und Codezettel bleiben überall. Der Truhencode hängt weiter an engine.js, darum bleiben QR-Codes gültig. */
/* Ältere iPhones kennen .at() noch nicht */
[Array, String].forEach(T => { if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', { value(n) { return this[n < 0 ? this.length + n : n]; }, writable: true, configurable: true }); });
const Neu = (() => {
  const zahl = n => [...Array(n).keys()], INK = '#2a180c', summe = a => a.reduce((x, y) => x + y, 0);

  /* ===== Casino ===== */
  /* Pokerrunde: neun Karten im Feld 3 x 3, jede Reihe und jede Spalte ergibt das verlangte Blatt */
  const FARBE = [['Herz', '#d3160e', 'M12 21C3 14 2 9 3.5 6 5 3 9 2.5 12 6.5 15 2.5 19 3 20.5 6 22 9 21 14 12 21Z'], ['Karo', '#d3160e', 'M12 1.5 20.5 12 12 22.5 3.5 12Z'], ['Pik', INK, 'M12 2C20 9 22 12 21 15.5 20 19 15.5 19 13.5 16.800L15 22H9L10.5 16.800C8.5 19 4 19 3 15.5 2 12 4 9 12 2Z'], ['Kreuz', INK, 'M12 2A4.6 4.6 0 0 1 15.8 9.2 4.7 4.7 0 1 1 13.5 16.500L15 22H9L10.5 16.500A4.7 4.7 0 1 1 8.2 9.2 4.6 4.6 0 0 1 12 2Z']];
  const WERT = ['', '', '', '', '', '', '6', '7', '8', '9', '10', 'B', 'D', 'K', 'A'];
  const LINIEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
  const BLATT = {
    drilling: ['Drilling', a => a[0].w === a[1].w && a[1].w === a[2].w],
    strasse: ['Strasse', a => { const w = a.map(c => c.w).sort((x, y) => x - y); return w[1] === w[0] + 1 && w[2] === w[1] + 1; }],
    farbe: ['Flush', a => a.every(c => c.f === a[0].f)],
    paar: ['Paar', a => new Set(a.map(c => c.w)).size === 2]
  };
  function poker(seed, hart) {
    const r = KB.rng(seed + '|poker'), alle = zahl(36).map(i => ({ f: i % 4, w: 6 + (i / 4 | 0) })), passt = (g, l, b) => BLATT[b][1](LINIEN[l].map(i => g[i]));
    const zaehle = (k, L, fest, max) => { let n = 0; const g = Array(9), da = Array(9).fill(false); fest.forEach(i => { g[i] = k[i]; da[i] = true; });
      const go = i => { if (n >= max) return; if (i === 9) { n++; return; } const weiter = () => { for (let l = 0; l < 6; l++) if (LINIEN[l][2] === i && !passt(g, l, L[l])) return; go(i + 1); }; if (fest.includes(i)) return weiter(); for (let j = 0; j < 9; j++) if (!da[j]) { da[j] = true; g[i] = k[j]; weiter(); da[j] = false; } }; go(0); return n; };
    let best = null;
    /* Neun Karten aus vier benachbarten Werten, getauscht wird, bis möglichst viele schöne Blätter stehen */
    const guete = g => { let n = 0; const L = LINIEN.map(l => ['drilling', 'strasse', 'farbe', 'paar'].find(b => BLATT[b][1](l.map(i => g[i])))); L.forEach(x => { n += !x ? -4 : x === 'paar' ? 0 : 2; }); return [n + new Set(L).size, L]; };
    for (let t = 0; t < 400; t++) {
      const b = 6 + r.int(6), v = r.shuffle(alle.filter(c => c.w >= b && c.w < b + 4)), g = v.slice(0, 9), rest = v.slice(9); let [n, L] = guete(g);
      for (let k = 0; k < 220; k++) { const a = r.int(9), z = r.int(9 + rest.length), h = g.slice(), q = rest.slice(); if (z < 9) [h[a], h[z]] = [h[z], h[a]]; else [h[a], q[z - 9]] = [q[z - 9], h[a]]; const [m, M] = guete(h); if (m >= n) { n = m; L = M; h.forEach((c, i) => { g[i] = c; }); q.forEach((c, i) => { rest[i] = c; }); if (n >= 11 && k > 60) break; } }
      if (L.some(x => !x) || new Set(L).size < 3 || L.filter(x => x === 'paar').length > 2) continue;
      const fest = hart ? [] : [4], z = zaehle(g, L, fest, 13); if (!best || z < best.n) best = { g, L, fest, n: z }; if (z <= (hart ? 12 : 6)) break;
    }
    let o; do o = r.shuffle(zahl(9).filter(i => !best.fest.includes(i))); while (o.filter((v, i) => v === zahl(9).filter(x => !best.fest.includes(x))[i]).length > 2);
    const start = Array(9); best.fest.forEach(i => { start[i] = i; }); zahl(9).filter(i => !best.fest.includes(i)).forEach((p, i) => { start[p] = o[i]; });
    return { ...best, start, passt, zaehle };
  }
  const karte = c => { const [n, col, p] = FARBE[c.f]; return `<svg viewBox="0 0 70 96" aria-hidden="true"><rect x="2" y="2" width="66" height="92" rx="9" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="9" y="29" font-family="Lilita" font-size="25" fill="${col}">${WERT[c.w]}</text><g transform="translate(17 38) scale(1.9)" fill="${col}"><path d="${p}" transform="translate(-2 0)"/></g></svg>`; };

  /* Roulette: Ringe drehen, bis jede Speiche 21 ergibt */
  function roulette(seed, hart) {
    const r = KB.rng(seed + '|roulette'), N = hart ? 10 : 8, R = hart ? 5 : 4, Z = 21;
    for (;;) {
      const sp = zahl(N).map(() => { for (;;) { const a = zahl(R - 1).map(() => 1 + r.int(9)), z = Z - summe(a); if (z >= 1 && z <= 9) return r.shuffle([...a, z]); } });
      const ring = zahl(R).map(k => sp.map(s => s[k])); if (ring.some(q => new Set(q).size < 5)) continue;
      const wieviele = (k, s) => { if (k === R) return s.every(x => x === Z) ? 1 : 0; let n = 0; for (let d = 0; d < N; d++) { const t = s.map((x, i) => x + ring[k][(i + d) % N]); if (t.every(x => x <= Z - (R - 1 - k))) n += wieviele(k + 1, t); } return n; };
      if (wieviele(1, ring[0].slice()) !== 1) continue;
      const start = zahl(R).map(k => k ? 1 + r.int(N - 1) : 0); return { N, R, Z, ring, start, wieviele: () => wieviele(1, ring[0].slice()) };
    }
  }
  /* Spielautomat: vier Hebel bewegen je mehrere Walzen, die Münzen sind knapp */
  const SYM = ['7', 'Kirsche', 'Glocke', 'Zitrone', 'Krone', 'Stern'];
  const symbol = s => ['<text x="30" y="45" text-anchor="middle" font-family="Lilita" font-size="46" fill="#e1251b" stroke="#2a180c" stroke-width="2.5" paint-order="stroke">7</text>',
    '<path d="M22 36C24 22 32 14 44 11M41 36C40 24 42 16 44 11" fill="none" stroke="#1f7a4c" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="41" r="10" fill="#e1251b" stroke="#2a180c" stroke-width="3"/><circle cx="41" cy="42" r="10" fill="#e1251b" stroke="#2a180c" stroke-width="3"/>',
    '<path d="M30 9C42 9 43 20 44 29 45 37 49 39 50 43H10C11 39 15 37 16 29 17 20 18 9 30 9Z" fill="#ffc52e" stroke="#2a180c" stroke-width="3.5" stroke-linejoin="round"/><circle cx="30" cy="48" r="5.5" fill="#2a180c"/>',
    '<path d="M7 31C12 14 40 10 50 24L55 27 51 33C44 50 14 49 7 31Z" fill="#ffe14a" stroke="#2a180c" stroke-width="3.5" stroke-linejoin="round"/>',
    '<path d="M9 45 6 18 19 29 30 11 41 29 54 18 51 45Z" fill="#c78bff" stroke="#2a180c" stroke-width="3.5" stroke-linejoin="round"/>',
    '<path d="M30 7 37 22 53 24 41 35 45 51 30 43 15 51 19 35 7 24 23 22Z" fill="#6fd3ff" stroke="#2a180c" stroke-width="3.5" stroke-linejoin="round"/>'][s];
  function automat(seed, hart) {
    const r = KB.rng(seed + '|automat'), W = hart ? 5 : 4, S = 6, H = 4;
    for (;;) {
      const hebel = zahl(H).map(() => { const w = r.shuffle(zahl(W)).slice(0, 2 + r.int(2)); return zahl(W).map(i => w.includes(i) ? 1 + r.int(2) : 0); });
      if (new Set(hebel.map(String)).size < H || zahl(W).some(i => hebel.filter(h => h[i]).length < 2)) continue;
      const weg = zahl(H).map(() => 1 + r.int(hart ? 3 : 2)), start = zahl(W).map(i => (S * 9 - hebel.reduce((a, h, k) => a + h[i] * weg[k], 0)) % S); if (start.filter(x => x === 0).length > 0) continue;
      let min = 99, loes = []; for (let n = 0; n < S ** H; n++) { const x = zahl(H).map(k => Math.floor(n / S ** k) % S), t = summe(x); if (t <= min && start.every((s, i) => (s + hebel.reduce((a, h, k) => a + h[i] * x[k], 0)) % S === 0)) { if (t < min) { min = t; loes = []; } loes.push(x); } }
      if (loes.length !== 1 || min < 6 || min > (hart ? 9 : 7) || loes[0].some(x => !x)) continue;
      return { W, S, H, hebel, start, weg: loes[0], muenzen: min + (hart ? 0 : 1) };
    }
  }
  /* Gezinkter Chip: zwölf Chips, einer ist leichter oder schwerer */
  const chips = (seed, hart) => ({ N: 12, max: hart ? 3 : 4, wer: n => { const r = KB.rng(seed + '|chip' + n); return { f: r.int(12), s: r.int(2) ? 1 : -1 }; } });
  /* Duell: abwechselnd Chips nehmen, wer den letzten nimmt, gewinnt */
  const nim = a => a.reduce((x, y) => x ^ y, 0);
  const zug = a => { const x = nim(a); if (!x) return null; const i = a.findIndex(v => (v ^ x) < v); return [i, a[i] - (a[i] ^ x)]; };
  function duell(seed, hart) {
    const r = KB.rng(seed + '|duell'), wahl = L => r.shuffle(r.pick(L));
    return { runden: hart ? [wahl([[3, 5, 6, 7], [2, 4, 5, 7]].filter(nim)), wahl([[3, 4, 5, 6], [1, 4, 6, 7]].filter(nim))] : [wahl([[2, 3, 4], [1, 3, 4], [2, 4, 5]]), wahl([[3, 5, 7], [4, 5, 7], [3, 4, 6]])] };
  }

  const WELT = {
    casino: {
      kurz: ['Die Pokerrunde', 'Das Roulette', 'Die Chipstapel', 'Der Spielautomat', 'Der gezinkte Chip', 'Das Duell'], jagd: 'Der Falschspieler, drei Rätsel',
      weg: 'Aber der Codezettel ist weg: Er steckt im Spielautomaten!', dialog: n => `Aber der Codezettel ist weg. ${n} hat ihn im Spielautomaten versteckt!`, knopf: 'Zum Spielautomaten',
      1: { art: 'poker', bau: poker, titel: 'Die Pokerrunde', text: 'Wer an meinen Tisch will, muss Karten lesen können. Leg die neun Karten so, dass jede Reihe und jede Spalte das richtige Blatt zeigt.', regel: '<b>Drilling:</b> dreimal derselbe Wert.<br><b>Strasse:</b> drei Werte direkt nacheinander, Reihenfolge egal.<br><b>Flush:</b> drei Karten derselben Farbe, also dreimal Herz, Karo, Pik oder Kreuz.<br><b>Paar:</b> genau zwei gleiche Werte.<br>Die Werte gehen so: 6, 7, 8, 9, 10, B, D, K, A. Tippe zwei Karten an, um sie zu tauschen.', ok: ['Royal gespielt!', 'Lady Luck nickt. Du darfst weiter in den Roulettesaal.'] },
      2: { art: 'roulette', bau: roulette, titel: 'Das Roulette', text: 'Das Rad ist verstellt, und so gewinnt hier niemand. Dreh die Ringe, bis jede Speiche genau 21 ergibt.', regel: 'Eine Speiche geht von der Mitte bis zum Rand. Aussen steht, was sie gerade ergibt. Der innerste Ring sitzt fest, die anderen drehst du mit den Pfeilen.', ok: ['Rien ne va plus!', 'Das Rad läuft wieder sauber. Jemand hatte es mit Absicht verstellt.'] },
      3: { art: 'towers', gross: 1, bau: s => Knifflig.tuerme5(s + '|neu'), stock: 'Chips', titel: 'Die Chipstapel', text: 'Die Überwachungskamera sieht von jeder Seite nur ein paar Stapel. 25 Stapel stehen auf dem Tisch. Wie hoch sind sie wirklich?', knopf: 'Stapel prüfen', regel: 'Setze Stapel mit 1 bis 5 Chips. In jeder Reihe und Spalte kommt jede Höhe einmal vor. Die Zahl am Rand sagt, wie viele Stapel man von dort sieht: Höhere verdecken niedrigere dahinter. Zwei Stapel stehen schon.', ok: ['Alles gezählt', 'Die Summe stimmt. Nur mein Codebuch fehlt.'] },
      4.2: { art: 'automat', bau: automat, titel: 'Der Spielautomat', text: 'Im Automaten klemmt der Codezettel! Er kommt nur bei lauter Siebnern heraus. Aber deine Münzen sind knapp.', regel: 'Jeder Hebel kostet eine Münze und dreht nur bestimmte Walzen. Wie viele Schritte, steht auf dem Hebel. Unter jeder Walze siehst du, was als Nächstes kommt. Die Reihenfolge der Hebel ist egal.', ok: ['Jackpot!', 'Der Automat spuckt einen Zettel aus. Darauf steht nur: «Zu spät! Komm an meinen Tisch.» Dort liegt ein Haufen Chips, und einer davon ist falsch.'] },
      4.4: { art: 'chips', bau: chips, titel: 'Der gezinkte Chip', text: 'Zwölf Chips liegen auf dem Tisch. Elf sind echt, einer ist gezinkt. Finde ihn mit der Waage, dann hast du den Falschspieler am Haken.', regel: 'Der gezinkte Chip ist etwas leichter oder etwas schwerer, das weisst du nicht. Tippe einen Chip an: einmal für links, nochmals für rechts, nochmals zurück auf den Tisch. Dann wiegen.', ok: ['Erwischt!', 'Der Chip gehört dem Komplizen. Er grinst nur: «Spiel gegen mich. Gewinnst du, bekommst du den Zettel.»'] },
      4.6: { art: 'duell', bau: duell, titel: 'Das Duell', text: '', regel: 'Ihr nehmt abwechselnd Chips. Pro Zug nur von <b>einem</b> Stapel, aber so viele du willst. Wer den <b>letzten Chip</b> nimmt, gewinnt. Du fängst an und musst beide Runden gewinnen.', ok: ['Du hast das Haus geschlagen', ''] }
    }
  };

  /* ===== Oberfläche. c = { $, X, S, foot, say, win, save, hints, face, gegner } ===== */
  const SPIEL = {
    poker(c) {
      const { $, X } = c, { p, d } = X; d.o ||= p.start.slice(); d.sel ??= -1; d.fix ||= p.fest.slice(); const gut = l => p.passt(d.o.map(i => p.g[i]), l, p.L[l]);
      X.draw = () => { const z = l => `<span class="pk-l ${gut(l) ? 'gut' : ''}">${BLATT[p.L[l]][0]}</span>`; $('#board').innerHTML = `<div class="pk"><i></i>${[3, 4, 5].map(z).join('')}${[0, 1, 2].map(y => z(y) + [0, 1, 2].map(x => { const i = y * 3 + x, k = p.g[d.o[i]]; return `<button data-a="nx" data-i="${i}" class="${d.sel === i ? 'sel' : ''} ${d.fix.includes(i) ? 'fix' : ''}" aria-label="${FARBE[k.f][0]} ${WERT[k.w]}${d.fix.includes(i) ? ', liegt richtig' : ''}" aria-pressed="${d.sel === i}">${karte(k)}</button>`; }).join('')).join('')}</div>${c.foot('')}`; };
      const pruef = () => { if (zahl(6).every(gut)) c.win(); };
      X.tu = i => { if (d.fix.includes(i)) return c.say('Diese Karte liegt schon richtig.'); if (d.sel < 0 || d.sel === i) d.sel = d.sel === i ? -1 : i; else { [d.o[d.sel], d.o[i]] = [d.o[i], d.o[d.sel]]; d.sel = -1; } X.draw(); pruef(); };
      X.draw(); X.tips = () => ['Zwei Karten liegen jetzt sicher richtig und sind markiert.', 'Zwei weitere Karten liegen richtig.', 'Alle Karten liegen richtig.'];
      X.tip = n => { const o = zahl(9).filter(i => !p.fest.includes(i)), f = [...p.fest, ...(n > 2 ? o : [o[0], o[5], o[2], o[7]].slice(0, n * 2))]; f.forEach(i => { const q = d.o.indexOf(i); [d.o[i], d.o[q]] = [d.o[q], d.o[i]]; }); d.fix = f; d.sel = -1; X.draw(); pruef(); };
    },
    roulette(c) {
      const { $, X } = c, { p, d } = X, { N, R, ring, Z } = p; d.w ||= p.start.slice(); d.fix ||= []; const m = v => ((v % N) + N) % N, S = i => summe(zahl(R).map(k => ring[k][m(i + d.w[k])]));
      const r0 = 34, b = (150 - r0) / R, P = (rad, a) => [180 + rad * Math.sin(a), 180 - rad * Math.cos(a)].map(v => v.toFixed(1)).join(' '), ANG = 2 * Math.PI / N;
      const seg = (k, j) => { const a = (j - .5) * ANG, e = (j + .5) * ANG, u = r0 + k * b, o = u + b, [tx, ty] = P((u + o) / 2, j * ANG).split(' '); return `<path d="M${P(u, a)}L${P(o, a)}A${o} ${o} 0 0 1 ${P(o, e)}L${P(u, e)}A${u} ${u} 0 0 0 ${P(u, a)}Z" fill="${(j + k) % 2 ? '#c5160f' : '#1d1720'}" stroke="#ffd98a" stroke-width="2"/><g class="ro-t" style="transform-origin:${tx}px ${ty}px"><text x="${tx}" y="${ty}" dy="7" text-anchor="middle" font-family="Lilita" font-size="${R > 4 ? 18 : 21}" fill="#fff">${ring[k][j]}</text></g>`; };
      $('#board').innerHTML = `<div class="ro"><svg viewBox="0 0 360 360" role="img" aria-label="Roulette mit ${R} Ringen"><circle cx="180" cy="180" r="176" fill="#7a4a22" stroke="${INK}" stroke-width="4"/>${zahl(R).map(k => `<g class="ro-r" data-r="${k}">${zahl(N).map(j => seg(k, j)).join('')}</g>`).join('')}<circle cx="180" cy="180" r="30" fill="#ffc52e" stroke="${INK}" stroke-width="4"/><path d="M180 163l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="${INK}"/>${zahl(N).map(i => { const [x, y] = P(164, i * ANG).split(' '); return `<g class="ro-s" data-s="${i}"><circle cx="${x}" cy="${y}" r="13" stroke="${INK}" stroke-width="3"/><text x="${x}" y="${y}" dy="5.5" text-anchor="middle" font-family="Lilita" font-size="15"></text></g>`; }).join('')}</svg><div class="ro-k">${zahl(R).slice(1).reverse().map(k => `<div><button data-a="nx" data-i="${-k}" aria-label="Ring ${k + 1} nach links drehen">↺</button><b>${k === R - 1 ? 'Äusserer Ring' : k === 1 ? 'Innerer Ring' : R > 4 ? `Ring ${k}` : 'Mittlerer Ring'}</b><button data-a="nx" data-i="${k}" aria-label="Ring ${k + 1} nach rechts drehen">↻</button></div>`).join('')}</div></div>${c.foot('')}`;
      X.draw = () => { document.querySelectorAll('.ro-r').forEach(g => { const k = +g.dataset.r, a = -d.w[k] * 360 / N; g.style.transform = `rotate(${a}deg)`; g.querySelectorAll('.ro-t').forEach(t => { t.style.transform = `rotate(${-a}deg)`; }); }); document.querySelectorAll('.ro-s').forEach(g => { const s = S(+g.dataset.s); g.classList.toggle('gut', s === Z); g.querySelector('text').textContent = s; }); document.querySelectorAll('.ro-k button').forEach(e => { e.disabled = d.fix.includes(Math.abs(+e.dataset.i)); }); };
      const pruef = () => { if (zahl(N).every(i => S(i) === Z)) c.win(); };
      X.tu = i => { d.w[Math.abs(i)] -= Math.sign(i); X.draw(); pruef(); }; X.draw();
      X.tips = () => ['Der äussere Ring steht jetzt richtig.', 'Der nächste Ring steht auch richtig. Jetzt musst du nur noch drehen, bis alles aufgeht.', 'Alle Ringe stehen richtig.'];
      X.tip = n => { const f = n > 2 ? zahl(R).slice(1) : [R - 1, R - 2].slice(0, n); f.forEach(k => { d.w[k] = Math.round(d.w[k] / N) * N; }); d.fix = f; X.draw(); pruef(); };
    },
    automat(c) {
      const { $, X } = c, { p, d } = X, { W, S, H } = p; d.x ||= Array(H).fill(0); const roh = i => p.start[i] + p.hebel.reduce((a, h, k) => a + h[i] * d.x[k], 0), rest = () => p.muenzen - summe(d.x), H0 = 64;
      $('#board').innerHTML = `<div class="au"><div class="au-w" style="--w:${W}">${zahl(W).map(i => `<div class="au-f"><div class="au-b" data-w="${i}">${zahl(S * 7).map(j => `<svg viewBox="0 0 60 60" aria-hidden="true">${symbol(j % S)}</svg>`).join('')}</div></div>`).join('')}<s></s></div><div class="au-n" style="--w:${W}"></div><div class="au-m" role="status"></div><div class="au-h">${zahl(H).map(k => `<button data-a="nx" data-i="${k}" aria-label="Hebel ${'ABCD'[k]}"><b>${'ABCD'[k]}</b>${p.hebel[k].map((v, i) => `<i class="${v ? 'an' : ''}">${v ? '+' + v : '·'}</i>`).join('')}</button>`).join('')}</div></div>${c.foot('')}<div class="acts"><button class="btn alt small" data-a="nx" data-i="9">Münzen zurück</button></div>`;
      X.draw = () => { document.querySelectorAll('.au-b').forEach(b => { b.style.transform = `translateY(${-roh(+b.dataset.w) * H0}px)`; }); $('.au-n').innerHTML = zahl(W).map(i => `<span>${[1, 2, 3].map(v => `<svg viewBox="0 0 60 60" aria-hidden="true">${symbol((roh(i) + v) % S)}</svg>`).join('')}</span>`).join(''); $('.au-w').setAttribute('aria-label', 'Walzen: ' + zahl(W).map(i => SYM[roh(i) % S]).join(', ')); $('.au-m').innerHTML = `${zahl(p.muenzen).map(i => `<i class="${i < rest() ? 'da' : ''}"></i>`).join('')}<b>${rest()} ${rest() === 1 ? 'Münze' : 'Münzen'}</b>`; document.querySelectorAll('.au-h button').forEach((b, k) => { b.disabled = !rest(); b.classList.toggle('tipon', !!d.tip && d.x[k] < p.weg[k]); }); };
      X.tu = i => { if (i === 9) { d.x = Array(H).fill(0); X.draw(); return c.say(''); } if (!rest()) return; d.x[i]++; X.draw(); if (zahl(W).every(k => roh(k) % S === 0)) return setTimeout(() => X.p === p && c.win(), 700); if (!rest()) c.say('Keine Münzen mehr. Hol sie zurück und versuch es nochmals.'); }; X.draw();
      const kette = k => `${p.weg[k]}-mal`;
      X.tips = () => ['Die Reihenfolge ist egal, also zählt nur, wie oft du jeden Hebel ziehst. Jeder Hebel wird mindestens einmal gebraucht.', `Hebel A brauchst du ${kette(0)}, Hebel B ${kette(1)}.`, `A ${kette(0)}, B ${kette(1)}, C ${kette(2)}, D ${kette(3)}. Die Hebel, die noch fehlen, leuchten.`]; X.tip = n => { if (n > 2) { d.tip = 1; d.x = Array(H).fill(0); X.draw(); } };
    },
    chips(c) {
      const { $, X } = c, { p, d } = X, N = p.N; d.n ??= 0; d.ort ||= Array(N).fill(0); d.log ||= []; d.mode ??= 0;
      const q = () => p.wer(d.n), auf = v => zahl(N).filter(i => d.ort[i] === v), nm = a => a.map(i => i + 1).join(' '), chip = (i, x, y) => `<g transform="translate(${x} ${y})"><circle r="13" fill="${i % 2 ? '#c5160f' : '#2f6fdb'}" stroke="${INK}" stroke-width="3"/><circle r="8.5" fill="#fff3dc"/><text dy="4.5" text-anchor="middle" font-family="Lilita" font-size="12" fill="${INK}">${i + 1}</text></g>`;
      X.draw = () => { const e = d.zeig ?? 0, L = auf(1), R = auf(2), leg = (a, x) => a.map((i, k) => chip(i, x + (k % 3 - 1) * 28, -14 - (k / 3 | 0) * 27)).join(''), voll = d.log.length >= p.max;
        $('#board').innerHTML = `<div class="ch"><svg viewBox="0 0 320 190" role="img" aria-label="Waage. Links: ${nm(L) || 'leer'}. Rechts: ${nm(R) || 'leer'}."><path d="M160 172V74M118 176H202" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><g class="ch-b" style="transform:rotate(${e * 7}deg)"><path d="M72 72H248" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${[[72, L], [248, R]].map(([x, a]) => `<g transform="translate(${x} 122)"><path d="M0-48-40 0M0-48 40 0" stroke="${INK}" stroke-width="3"/>${leg(a, 0)}<path d="M-48 0H48Q40 20 0 20-40 20-48 0Z" fill="#ffc52e" stroke="${INK}" stroke-width="4"/></g>`).join('')}</g><circle cx="160" cy="72" r="9" fill="#e5180f" stroke="${INK}" stroke-width="4"/></svg>
        <div class="ch-c">${zahl(N).map(i => `<button data-a="nx" data-i="${i}" class="o${d.ort[i]} ${d.nur && !d.nur.includes(i) ? 'weg' : ''}" aria-label="Chip ${i + 1}, ${['auf dem Tisch', 'links', 'rechts'][d.ort[i]]}">${i + 1}<small>${['', '◀', '▶'][d.ort[i]]}</small></button>`).join('')}</div>
        ${d.log.length ? `<ol class="ch-l">${d.log.map(w => `<li><span>${nm(w.l)}</span><b>${['ist schwerer als', 'gleich schwer wie', 'ist leichter als'][w.e + 1]}</b><span>${nm(w.r)}</span></li>`).join('')}</ol>` : ''}</div>${c.foot('')}<div class="acts">${d.mode ? '<button class="btn alt small" data-a="nx" data-i="52">Doch noch wiegen</button>' : `<button class="btn" data-a="nx" data-i="50" ${voll ? 'disabled' : ''}>Wiegen (noch ${p.max - d.log.length})</button><button class="btn alt" data-a="nx" data-i="51">Ich weiss, welcher es ist</button>`}</div>`; if (d.mode) c.say('Tippe auf den gezinkten Chip.'); };
      const neu = t => { d.n++; d.log = []; d.ort = Array(N).fill(0); d.mode = 0; d.nur = null; d.zeig = 0; X.draw(); c.say(t); };
      X.tu = i => {
        if (i === 51) { d.mode = 1; return X.draw(); } if (i === 52) { d.mode = 0; return X.draw(); }
        if (i === 50) { const l = auf(1), r = auf(2); if (!l.length || l.length !== r.length) return c.say('Leg links und rechts gleich viele Chips auf.'); const { f, s } = q(), e = l.includes(f) ? -s : r.includes(f) ? s : 0; d.log.push({ l, r, e }); d.zeig = e; X.draw(); return c.say(e ? `Die ${e < 0 ? 'linke' : 'rechte'} Seite ist schwerer.` : 'Beide Seiten sind gleich schwer.'); }
        if (d.mode) { if (i === q().f) { d.mode = 0; return c.win(); } return neu(`Chip ${i + 1} war echt. Der Falschspieler hat die Chips neu gemischt.`); }
        d.ort[i] = (d.ort[i] + 1) % 3; d.zeig = 0; X.draw(); }; X.draw();
      X.tips = () => ['Teile die Chips in drei Gruppen zu vier und wiege zwei davon gegeneinander. Sind sie gleich schwer, liegt der falsche in der dritten Gruppe. Chips, die sicher echt sind, helfen dir beim nächsten Wiegen als Vergleich.', 'Der gezinkte Chip ist einer von den vier, die noch hell leuchten.', `Es ist Chip ${q().f + 1}. Tippe auf «Ich weiss, welcher es ist».`];
      X.tip = n => { const f = q().f; if (n > 1) { d.nur = [f, (f + 3) % 12, (f + 7) % 12, (f + 10) % 12]; X.draw(); } };
    },
    duell(c) {
      const { $, X } = c, { p, d } = X, G = c.gegner; d.r ??= 0; d.a ||= p.runden[0].slice(); d.sel ||= null; d.dran ??= 1;
      X.draw = () => { $('#board').innerHTML = `<div class="du2"><div class="du-g ${d.dran ? '' : 'an'}"><span style="background:${G.bg}">${c.face(G.id)}</span><b>${d.dran ? 'Du bist dran' : G.name + ' überlegt …'}</b><em>Runde ${d.r + 1} von 2</em></div><div class="du-t">${d.a.map((n, i) => `<div class="du-s"><div>${zahl(Math.max(n, 0)).reverse().map(k => `<button data-a="nx" data-i="${i * 10 + k}" class="${d.sel && d.sel[0] === i && k >= n - d.sel[1] ? 'sel' : ''}" ${d.dran ? '' : 'disabled'} aria-label="Stapel ${i + 1}: ${n - k} nehmen"></button>`).join('')}</div><b>${n}</b></div>`).join('')}</div></div>${c.foot('')}<div class="acts"><button class="btn" data-a="nx" data-i="90" ${d.sel && d.dran ? '' : 'disabled'}>${d.sel ? `${d.sel[1]} ${d.sel[1] === 1 ? 'Chip' : 'Chips'} nehmen` : 'Wähle Chips'}</button><button class="btn alt small" data-a="nx" data-i="91">Runde neu</button></div>`; };
      const rund = t => { d.a = p.runden[d.r].slice(); d.sel = null; d.dran = 1; X.draw(); c.say(t); }, leer = () => d.a.every(n => !n);
      const gegner = () => { if (c.X !== X && X.p !== p) return; if (!document.contains($('.du2'))) return; let z = zug(d.a); if (!z) { const m = Math.max(...d.a); z = [d.a.indexOf(m), 1]; } d.a[z[0]] -= z[1]; d.dran = 1; if (leer()) { rund(`${G.name} nimmt den letzten Chip und gewinnt. Nochmals!`); } else { X.draw(); c.say(`${G.name} nimmt ${z[1]} von Stapel ${z[0] + 1}.`); } if (d.hilfe) hilf(); c.save(); };
      const hilf = () => { const z = zug(d.a); if (z) { d.sel = z; X.draw(); } else c.say('Aus dieser Lage gewinnst du nicht mehr. Fang die Runde neu an.'); };
      X.tu = i => { if (i === 91) { rund(''); return d.hilfe && hilf(); } if (!d.dran) return; if (i === 90) { if (!d.sel) return; d.a[d.sel[0]] -= d.sel[1]; d.sel = null; if (leer()) { if (d.r === 1) { X.draw(); return c.win(); } d.r = 1; rund(`Runde eins geht an dich! ${G.name} stellt grössere Stapel auf.`); return d.hilfe && hilf(); } d.dran = 0; X.draw(); return setTimeout(gegner, 1100); }
        const s = i / 10 | 0, k = i % 10; d.sel = [s, d.a[s] - k]; X.draw(); };
      X.draw(); if (!d.dran) setTimeout(gegner, 1100);
      X.tips = () => ['Denk vom Ende her: Liegen nach deinem Zug noch zwei gleich hohe Stapel, gewinnst du. Was der andere auf der einen Seite nimmt, nimmst du auf der anderen.', 'Zerlege jeden Stapel in Vierer, Zweier und Einer. Nach deinem Zug muss jede dieser Grössen in gerader Anzahl daliegen. Beispiel: 1, 2 und 3 ist gut für dich, denn 3 ist 2 und 1.', 'Ab jetzt ist der beste Zug immer schon ausgewählt.'];
      X.tip = n => { if (n > 2) { d.hilfe = 1; if (!zug(d.a)) rund('Die Runde beginnt neu.'); hilf(); } };
    }
  };
  return { WELT, SPIEL, hilf: { zahl, summe, INK }, bau: { poker, roulette, automat, chips, duell }, nim, zug };
})();
