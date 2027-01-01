/* Pawdlock – leise Hintergrundmusik beim Rätseln. Eigene Musik, entsteht im Browser, pro Welt anders. */
(function (root) {
const NAME = 'pawdlock-musik', hz = m => 440 * 2 ** ((m - 69) / 12);
/* bpm, t Schläge pro Takt, sw Swing, ton Tonleiter ab grund, akk Akkorde (je ein Takt), l Melodie, bs Bass, p Schlagwerk, am Umgebung, d Dichte der Melodie */
const STIL = {
  labor: { bpm: 96, t: 4, grund: 69, ton: [0, 2, 3, 5, 7, 8, 11], akk: [[45, 60, 64, 69], [41, 60, 65, 69], [38, 62, 65, 69], [40, 59, 64, 68]], l: 'marimba', bs: 'hupf', p: 'tick', am: 'blub', d: .62 },
  schiff: { bpm: 132, t: 3, grund: 74, ton: [0, 2, 3, 5, 7, 9, 10], akk: [[38, 62, 65, 69], [36, 60, 64, 67], [38, 62, 65, 69], [45, 57, 60, 64], [41, 60, 65, 69], [36, 60, 64, 67], [43, 58, 62, 67], [45, 57, 61, 64]], l: 'quetsch', bs: 'walzer', p: 'stampf', am: 'meer', d: .6 },
  winter: { bpm: 66, t: 4, grund: 76, ton: [0, 2, 3, 7, 10], akk: [[40, 59, 64, 67], [36, 60, 64, 67], [43, 59, 62, 67], [38, 57, 62, 66]], l: 'glocke', bs: 'lang', p: '', am: 'wind', d: .36, flaeche: 1 },
  casino: { bpm: 116, t: 4, sw: .62, grund: 72, ton: [0, 2, 3, 5, 7, 9, 10], akk: [[36, 58, 63, 67], [41, 57, 63, 67], [46, 57, 62, 65], [43, 59, 65, 68]], l: 'vibra', bs: 'lauf', p: 'besen', am: '', d: .5 },
  gummi: { bpm: 108, t: 4, grund: 72, ton: [0, 2, 4, 7, 9], akk: [[36, 60, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]], l: 'zupf', bs: 'hupf', p: 'tick', am: 'blub', d: .66 },
  detektiv: { bpm: 80, t: 4, sw: .64, grund: 67, ton: [0, 2, 3, 5, 7, 8, 11], akk: [[43, 58, 62, 65], [39, 58, 62, 67], [36, 58, 63, 67], [38, 60, 66, 69]], l: 'vibra', bs: 'lauf', p: 'besen', am: 'regen', d: .4 },
  tempel: { bpm: 72, t: 4, grund: 69, ton: [0, 1, 5, 7, 8], akk: [[45, 57, 64, 69], [41, 57, 65, 69], [45, 57, 64, 69], [40, 59, 64, 65]], l: 'zupf', bs: 'lang', p: 'trommel', am: 'wind', d: .46, flaeche: 1 },
  orakel: { bpm: 84, t: 3, grund: 74, ton: [0, 2, 4, 6, 7, 9, 11], akk: [[38, 57, 62, 66], [40, 56, 62, 64], [38, 57, 62, 66], [35, 54, 62, 66]], l: 'glocke', bs: 'lang', p: '', am: '', d: .55, flaeche: 1, perlen: 1 },
  bande: { bpm: 112, t: 4, grund: 72, ton: [0, 2, 4, 5, 7, 9, 11], akk: [[36, 60, 64, 67], [41, 60, 65, 69], [43, 59, 62, 67], [36, 60, 64, 67], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 65, 67], [36, 60, 64, 67]], l: 'quetsch', bs: 'hupf', p: 'tick', am: '', d: .58 }
};
const zufall = s => { let a = 0; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 2654435761); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

function band(c, ziel) {
  const an = c.createGain(), hall = c.createConvolver(), hg = c.createGain(), hart = c.createDynamicsCompressor(); an.connect(hart); an.connect(hall); hall.connect(hg); hg.connect(hart); hg.gain.value = .32; hart.threshold.value = -20; hart.ratio.value = 4; hart.connect(ziel);
  const r = zufall('hall'), n = Math.floor(c.sampleRate * 2.1), ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let v = 0; for (let i = 0; i < n; i++) { v += ((r() * 2 - 1) - v) * .35; d[i] = v * (1 - i / n) ** 3; } } hall.buffer = ir;
  const rn = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), rd = rn.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = r() * 2 - 1;
  const huelle = (t, a, v, d) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, .0002), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; };
  const osz = (typ, f, t, bis, g, det = 0) => { const o = c.createOscillator(); o.type = typ; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(g); o.start(t); o.stop(bis + .05); return o; };
  const filter = (typ, f, q = .7) => { const x = c.createBiquadFilter(); x.type = typ; x.frequency.value = f; x.Q.value = q; return x; };
  const pan = p => { if (!c.createStereoPanner) return an; const x = c.createStereoPanner(); x.pan.value = p; x.connect(an); return x; };
  const I = {
    marimba(t, m, v, d) { const g = huelle(t, .004, v, .5), h = huelle(t, .002, v * .35, .09); osz('sine', hz(m), t, t + .55, g); osz('sine', hz(m) * 3.93, t, t + .12, h); const p = pan(.18); g.connect(p); h.connect(p); },
    glocke(t, m, v, d) { const p = pan(-.2); [[1, 1, 2.6], [2.76, .32, 1.3], [5.4, .12, .5]].forEach(([k, a, l]) => { const g = huelle(t, .005, v * .7 * a, l); osz('sine', hz(m) * k, t, t + l, g); g.connect(p); }); },
    vibra(t, m, v, d) { const l = Math.max(1.1, d * 1.4), g = huelle(t, .008, v * .85, l), tr = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); tr.gain.value = .8; lfo.frequency.value = 5.2; lg.gain.value = .2; lfo.connect(lg); lg.connect(tr.gain); lfo.start(t); lfo.stop(t + l + .1); osz('sine', hz(m), t, t + l, g); const h = huelle(t, .004, v * .18, .35); osz('sine', hz(m) * 4, t, t + .4, h); g.connect(tr); h.connect(tr); tr.connect(pan(.22)); },
    zupf(t, m, v, d) { const g = huelle(t, .003, v * .8, .85), f = filter('lowpass', 3200, 2); f.frequency.setValueAtTime(3600, t); f.frequency.exponentialRampToValueAtTime(500, t + .4); osz('triangle', hz(m), t, t + .9, g); osz('sawtooth', hz(m), t, t + .9, g, 6); g.connect(f); f.connect(pan(-.15)); },
    quetsch(t, m, v, d) { const l = d * .95, g = c.createGain(), f = filter('lowpass', 1500); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .34, t + .06); g.gain.setValueAtTime(v * .3, t + Math.max(.07, l - .07)); g.gain.linearRampToValueAtTime(0, t + l + .04); osz('sawtooth', hz(m), t, t + l, g, -9); osz('sawtooth', hz(m), t, t + l, g, 9); osz('square', hz(m - 12), t, t + l, g, 2); g.connect(f); f.connect(pan(.12)); },
    bass(t, m, v, d) { const g = huelle(t, .012, v * .72, Math.max(.28, d)), f = filter('lowpass', 420); osz('triangle', hz(m), t, t + d + .3, g); osz('sine', hz(m), t, t + d + .3, g); g.connect(f); f.connect(an); },
    flaeche(t, ms, v, d) { const g = c.createGain(), f = filter('lowpass', 720); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .4); g.gain.linearRampToValueAtTime(0, t + d * 1.25); ms.forEach((m, i) => { osz('triangle', hz(m), t, t + d * 1.25, g, -7 + i * 3); osz('sawtooth', hz(m), t, t + d * 1.25, g, 8 - i * 3); }); g.connect(f); f.connect(an); },
    rausch(t, typ, f0, v, d, q) { const s = c.createBufferSource(), g = huelle(t, .003, v, d), f = filter(typ, f0, q || .8); s.buffer = rn; s.connect(f); f.connect(g); g.connect(pan(.1)); s.start(t, (t * 7.31) % 2, d + .1); },
    bumm(t, v, f0 = 105, d = .3) { const g = huelle(t, .004, v, d), o = osz('sine', f0, t, t + d, g); o.frequency.exponentialRampToValueAtTime(f0 * .42, t + d * .7); g.connect(an); },
    blub(t, v, f0) { const g = huelle(t, .02, v, .13), o = osz('sine', f0, t, t + .16, g); o.frequency.exponentialRampToValueAtTime(f0 * 2.3, t + .13); g.connect(pan(f0 % 7 / 5 - .6)); }
  };
  /* Meer, Wind, Regen: dauernd, sehr leise */
  const luft = (art, t) => { const s = c.createBufferSource(), g = c.createGain(), f = filter(art === 'regen' ? 'highpass' : 'bandpass', { meer: 480, wind: 420, regen: 3800 }[art], art === 'wind' ? 1.6 : .5), o = c.createOscillator(), og = c.createGain(), v = { meer: .05, wind: .055, regen: .007 }[art]; s.buffer = rn; s.loop = true; g.gain.value = v; o.frequency.value = { meer: .11, wind: .07, regen: .05 }[art]; og.gain.value = v * (art === 'regen' ? .2 : .75); o.connect(og); og.connect(g.gain); if (art === 'wind') { const fg = c.createGain(); fg.gain.value = 170; o.connect(fg); fg.connect(f.frequency); } s.connect(f); f.connect(g); g.connect(an); s.start(t); o.start(t); return [s, o]; };
  return { I, an, luft };
}
/* Melodie: ein kurzes Motiv, das wiederkehrt und sich verändert. So klingt es komponiert und nicht zufällig. */
function motiv(st, r) {
  const stufen = st.t === 3 ? 6 : 8, eins = () => { const o = []; let s = Math.floor(r() * 4); for (let i = 0; i < stufen; i++) { const stark = i % 2 === 0; if (r() < st.d * (stark ? 1.15 : .72)) { o.push([i, s]); s += [-2, -1, -1, 1, 1, 2][Math.floor(r() * 6)]; s = Math.max(-2, Math.min(7, s)); } } return o.length ? o : [[0, 2]]; };
  const a = eins(), b = eins(), z = eins(); return [a, b, a, z, a, b, a, [[0, 0]]];
}
function takt(B, st, n, t0, saat) {
  const s = 60 / st.bpm, I = B.I, ak = st.akk[n % st.akk.length], block = Math.floor(n / 8), r = zufall(saat + block), M = motiv(st, r)[n % 8], q = zufall(saat + 'x' + n), T = st.t * s;
  const zeit = i => t0 + (st.sw && i % 2 ? (Math.floor(i / 2) + st.sw) * s : i * s / 2), leer = block % 4 === 3 && n % 8 < 4;
  if (!leer) M.forEach(([i, stufe], k) => { const L = st.ton.length, okt = Math.floor(stufe / L); let m = st.grund + okt * 12 + st.ton[(stufe % L + L) % L]; if (i % 4 === 0) { const w = ak.slice(1).map(x => x % 12); let best = m, dd = 9; for (let d = -3; d <= 3; d++) if (w.includes(((m + d) % 12 + 12) % 12) && Math.abs(d) < dd) { dd = Math.abs(d); best = m + d; } m = best; } const bis = M[k + 1] ? zeit(M[k + 1][0]) : t0 + T; I[st.l](zeit(i), m, .25 + q() * .05, Math.min(bis - zeit(i), 1.5 * s)); });
  if (st.perlen) [1, 2, 3, 2, 1, 3].forEach((k, i) => I.marimba(t0 + i * T / 6, ak[k] + 12, .05, .3));
  if (st.bs === 'hupf') { I.bass(t0, ak[0], .26, s * .5); I.bass(t0 + 2 * s, ak[0] + 7, .2, s * .4); [1, 3].forEach(k => ak.slice(1).forEach(m => I.zupf(t0 + k * s, m, .036, .2))); }
  if (st.bs === 'walzer') { I.bass(t0, n % 2 ? ak[0] + 7 : ak[0], .26, s * .7); [1, 2].forEach(k => ak.slice(1).forEach(m => I.quetsch(t0 + k * s, m, .1, s * .4))); }
  if (st.bs === 'lang') I.bass(t0, ak[0], .2, T * .8);
  if (st.bs === 'lauf') { const zu = st.akk[(n + 1) % st.akk.length][0]; [ak[0], ak[0] + (n % 2 ? 3 : 7), ak[0] + (n % 2 ? 7 : 10), zu + (n % 2 ? 1 : -1)].forEach((m, k) => I.bass(t0 + k * s, m, .24, s * .75)); if (n % 2 === 0) ak.slice(1).forEach(m => I.vibra(t0 + st.sw * s, m, .032, s)); }
  if (st.flaeche) I.flaeche(t0, ak.slice(1), .022, T);
  if (st.p === 'tick') for (let i = 0; i < 8; i++) I.rausch(zeit(i), 'bandpass', i % 4 === 2 ? 2400 : 5200, i % 4 === 2 ? .05 : .02, .035, 3);
  if (st.p === 'besen') { for (let k = 0; k < 4; k++) { I.rausch(t0 + k * s, 'highpass', 5200, k % 2 ? .034 : .018, k % 2 ? .16 : .09); if (k % 2) I.rausch(t0 + (k + st.sw) * s, 'highpass', 7000, .016, .05); } I.bumm(t0, .08, 80, .16); }
  if (st.p === 'stampf') { I.bumm(t0, .17, 95, .2); if (n % 2) I.rausch(t0 + 2 * s, 'bandpass', 1500, .035, .06, 1.5); }
  if (st.p === 'trommel') { I.bumm(t0, .22, 88, .5); if (n % 2) { I.bumm(t0 + 2.5 * s, .12, 110, .35); I.bumm(t0 + 3 * s, .15, 95, .4); } if (n % 4 === 3) I.rausch(t0 + 3.5 * s, 'bandpass', 2600, .04, .05, 6); }
  if (st.am === 'blub') for (let i = 0; i < 2; i++) if (q() < .45) I.blub(t0 + q() * T, .035, 260 + q() * 420);
  return T;
}
root.MusikKern = { STIL, band, takt };

let c = null, haupt = null, B = null, welt = '', soll = '', n = 0, naechst = 0, uhr = 0, dauer = [];
const lies = () => { try { return localStorage.getItem(NAME) !== '0'; } catch { return true; } };
let an = lies();
const malen = () => document.querySelectorAll('.m-knopf').forEach(b => { b.setAttribute('aria-pressed', an); b.setAttribute('aria-label', an ? 'Musik ausschalten' : 'Musik einschalten'); b.title = an ? 'Musik ausschalten' : 'Musik einschalten'; });
const plan = () => { while (naechst < c.currentTime + 1.3) { naechst += takt(B, STIL[welt], n++, Math.max(naechst, c.currentTime + .03), welt + tag); } };
let tag = '';
function stopp(weich = 1) { clearInterval(uhr); uhr = 0; if (!haupt) return; const h = haupt, d = dauer, t = c.currentTime; h.gain.cancelScheduledValues(t); h.gain.setValueAtTime(h.gain.value, t); h.gain.linearRampToValueAtTime(0, t + weich); setTimeout(() => { d.forEach(x => { try { x.stop(); } catch {} }); h.disconnect(); }, weich * 1000 + 150); haupt = null; dauer = []; welt = ''; }
function start() {
  if (!an || !soll || welt === soll || document.hidden) return; const K = root.AudioContext || root.webkitAudioContext; if (!K) return; c ||= new K(); c.resume?.();
  stopp(.8); welt = soll; tag = String(Date.now() % 1e6); haupt = c.createGain(); haupt.gain.setValueAtTime(0, c.currentTime); haupt.gain.linearRampToValueAtTime(.55, c.currentTime + 3); haupt.connect(c.destination); B = band(c, haupt); n = 0; naechst = c.currentTime + .15; if (B.luft && /meer|wind|regen/.test(STIL[welt].am)) dauer = B.luft(STIL[welt].am, c.currentTime); plan(); uhr = setInterval(plan, 350);
}
/* Browser erlauben Ton erst nach einem Klick. Deshalb startet die Musik beim ersten Klick im Rätsel. */
document.addEventListener('click', e => { if (e.target.closest('.m-knopf')) { an = !an; try { localStorage.setItem(NAME, an ? '1' : '0'); } catch {} an ? start() : stopp(.4); malen(); return; } if (soll) start(); }, true);
document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) c.suspend(); else if (soll && an) { c.resume(); start(); } });
root.Musik = { welt(x) { soll = STIL[x] ? x : ''; if (!soll) stopp(1); else if (c && welt !== soll) start(); malen(); }, knopf: () => `<button class="m-knopf" type="button" aria-pressed="${an}" aria-label="${an ? 'Musik ausschalten' : 'Musik einschalten'}"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 24V7l14-3v17" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><ellipse cx="8.5" cy="24" rx="4.6" ry="3.8" fill="currentColor"/><ellipse cx="22.5" cy="21" rx="4.6" ry="3.8" fill="currentColor"/><path class="m-aus" d="M4 4l24 24" stroke="#ff6a5e" stroke-width="3.6" stroke-linecap="round"/></svg></button>`, laeuft: () => welt };
})(window);
