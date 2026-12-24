/* Pawdlock – animierter Ablauf auf der Startseite: Karte, Scannen, Rätseln, Einstellen, Öffnen */
(function (root) {
const I = '#2a180c', H = '#8a5230', H2 = '#734226', M = '#45434f', C = '#fff3dc', F = '#ffc68a', R = '#e5180f';
const L = `stroke="${I}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
/* Zeichen, das wie ein QR-Code aussieht, aber keiner ist */
const qr = (() => { let s = '', z = 7; for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { z = (z * 73 + 41) % 1009; const ecke = (x < 5 && y < 5) || (x > 7 && y < 5) || (x < 5 && y > 7); if (!ecke && z % 2) s += `M${x} ${y}h1v1h-1z`; } const e = (x, y) => `M${x} ${y}h4v4h-4zM${x + 1} ${y + 1}v2h2v-2z`; return `<path d="${s}${e(0, 0)}${e(9, 0)}${e(0, 9)}" fill="${I}" fill-rule="evenodd"/>`; })();
const kreuz = x => `<path d="M${x - 8} 3l16 14m0-14l-16 14" stroke="${I}" stroke-width="11" stroke-linecap="round"/><path d="M${x - 8} 3l16 14m0-14l-16 14" stroke="${C}" stroke-width="6" stroke-linecap="round"/>`;
const ring = (i, von) => `<svg x="${101 + i * 34}" y="133" width="30" height="44"><rect width="30" height="44" fill="${C}"/><g class="z z${i}" font-family="Lilita" font-size="31" text-anchor="middle" fill="${I}">${[...'0123456789'].map((d, k) => `<text x="15" y="${33 + k * 44}">${d}</text>`).join('')}</g></svg><rect x="${101 + i * 34}" y="133" width="30" height="44" rx="5" fill="none" ${L} stroke-width="4"/>`;
const band = (x, y, h) => `<rect x="${x}" y="${y}" width="24" height="${h}" fill="${M}" ${L}/>`;
const truhe = `<g class="a-truhe"><g class="a-ruck"><ellipse cx="150" cy="224" rx="165" ry="12" fill="#0003"/>
<path d="M20 100h260v-34H20z" fill="#2b170c" ${L}/><g class="a-schein"><path d="M40 98 0-40h300L260 98z" fill="url(#agl)"/></g>
<rect x="12" y="98" width="276" height="120" rx="9" fill="${H}" ${L}/><path d="M14 138h272M14 178h272" stroke="${H2}" stroke-width="4"/>${band(32, 98, 120)}${band(244, 98, 120)}
<g class="a-riegel"><rect x="50" y="138" width="34" height="34" rx="8" fill="${M}" ${L}/><path d="M60 146v18m9-18v18" stroke="${I}" stroke-width="3"/></g>
<rect x="76" y="118" width="150" height="74" rx="13" fill="${M}" ${L}/>${[0, 1, 2].map(ring).join('')}
<g class="a-deckel"><path d="M10 100V62Q12 12 66 12h168q54 0 56 50v38z" fill="${H}" ${L}/><path d="M22 46h256M12 74h276" stroke="${H2}" stroke-width="4"/><path d="M34 98V36q4-14 24-22v84zM242 14q20 8 24 22v62h-24z" fill="${M}" ${L}/>${kreuz(118)}${kreuz(150)}${kreuz(182)}
<rect x="80" y="36" width="140" height="36" rx="8" fill="${M}" stroke="${I}" stroke-width="9"/><rect x="80" y="36" width="140" height="36" rx="8" fill="${M}" stroke="${C}" stroke-width="3.5"/><text x="150" y="62" text-anchor="middle" font-family="Lilita" font-size="23" fill="${C}">FÜR DICH</text>
<path d="M205 88h18v52h-18z" fill="${M}" ${L}/></g></g></g>`;
const karte = `<g class="a-karte"><rect width="150" height="104" rx="9" fill="${C}" ${L}/><g transform="translate(13 13) scale(6)">${qr}</g><image href="img/labor-kopf.webp" x="94" y="8" width="52" height="52"/><path d="M100 72h38M100 85h26" stroke="${I}" stroke-width="5" stroke-linecap="round" opacity=".45"/></g>`;
const kopf = (id, x, y, s = 38) => `<image href="img/${id}-kopf.webp" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const handy = `<g class="a-handy"><rect x="0" y="0" width="150" height="270" rx="22" fill="${I}"/><rect x="9" y="11" width="132" height="248" rx="14" fill="#585563"/>
<g class="a-kam"><rect x="9" y="11" width="132" height="248" rx="14" fill="#8a8794"/><rect x="24" y="78" width="102" height="102" rx="6" fill="${C}"/><g transform="translate(30 84) scale(6.9)">${qr}</g><path d="M20 98V74h24M130 98V74h-24M20 160v24h24M130 160v24h-24" fill="none" stroke="#7fd6b0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect class="a-strahl" x="22" y="80" width="106" height="6" rx="3" fill="${R}"/></g>
<g class="a-spiel"><g class="a-p a-p1">${['#e1251b', '#ffb800', '#3fa34d', '#2f6fdb'].map((c, i) => `<g transform="translate(${23 + i * 28} 100)"><path d="M6 0h10v16l8 26a6 6 0 0 1-6 8H4a6 6 0 0 1-6-8l8-26z" fill="${C}" stroke="${I}" stroke-width="4"/><path d="M4 26h14l4 15a4 4 0 0 1-4 5H4a4 4 0 0 1-4-5z" fill="${c}"/></g>`).join('')}<path d="M18 156h114" stroke="${H}" stroke-width="9"/><text x="75" y="72" text-anchor="middle" font-family="Lilita" font-size="22" fill="${C}">Das Regal</text></g>
<g class="a-p a-p2"><text x="75" y="72" text-anchor="middle" font-family="Lilita" font-size="22" fill="${C}">Die Rohre</text><path d="M28 98h44v40h44v44" fill="none" stroke="${I}" stroke-width="25"/><path d="M28 98h44v40h44v44" fill="none" stroke="${C}" stroke-width="16"/><path class="a-saft" d="M28 98h44v40h44v44" fill="none" stroke="${R}" stroke-width="9" pathLength="100"/></g>
<g class="a-p a-p3"><text x="75" y="72" text-anchor="middle" font-family="Lilita" font-size="22" fill="${C}">Wer war es?</text>${['schiff', 'casino', 'tempel', 'winter', 'detektiv', 'orakel'].map((k, i) => `<rect x="${17 + i % 3 * 40}" y="${92 + (i > 2 ? 46 : 0)}" width="36" height="40" rx="8" fill="${i === 4 ? '#ffb3ef' : F}" stroke="${I}" stroke-width="3"/>${kopf(k, 18 + i % 3 * 40, 95 + (i > 2 ? 46 : 0), 34)}`).join('')}<circle class="a-lupe" cx="75" cy="158" r="27" fill="none" stroke="${R}" stroke-width="7"/></g>
<g>${[0, 1, 2, 3, 4].map(i => `<circle class="a-pkt a-k${i}" cx="${29 + i * 23}" cy="224" r="8" stroke="${I}" stroke-width="3.5"/>`).join('')}</g></g>
<g class="a-code"><rect x="9" y="11" width="132" height="248" rx="14" fill="#585563"/><text x="75" y="84" text-anchor="middle" font-family="Lilita" font-size="25" fill="${C}">Geknackt!</text><rect x="20" y="104" width="110" height="66" rx="12" fill="${R}" stroke="${I}" stroke-width="5"/><text x="75" y="153" text-anchor="middle" font-family="Lilita" font-size="47" letter-spacing="4" fill="#fff">703</text>${kopf('labor', 48, 184, 54)}</g>
<rect x="55" y="18" width="40" height="7" rx="3.5" fill="${I}"/></g>`;
const funken = `<g class="a-funken">${[[120, 90, 13], [470, 70, 17], [300, 26, 15], [70, 190, 10], [532, 196, 12], [205, 48, 9], [402, 40, 10]].map(([x, y, r], i) => `<path style="--i:${i}" d="M${x} ${y - r}q2 ${r - 2} ${r} ${r}q-${r - 2} 2-${r} ${r}q-2-${r - 2}-${r}-${r}q${r - 2}-2 ${r}-${r}z" fill="${F}"/>`).join('')}</g>`;
const SCHRITTE = [
  ['Truhe auspacken', 'Sie ist verschlossen. Im Paket liegt eine Karte mit einem QR-Code.'],
  ['Karte scannen', 'Handykamera auf den QR-Code halten. Deine Rätsel öffnen sich, ganz ohne App.'],
  ['Rätsel lösen', 'Fünf Kapitel mit einem Bären, darunter ein Krimi. Allein oder zusammen, 45 bis 75 Minuten.'],
  ['Code einstellen', 'Deine Lösung ergibt drei Ziffern. Die drehst du am echten Schloss ein.'],
  ['Truhe öffnen', 'Riegel ziehen, Deckel auf. Und sieht sie leer aus? Dann schau genauer hin.']];
let uhr = 0, blick = null;
const DAUER = 4600;
const html = () => `<div class="ablauf" id="ablauf" data-s="1"><div class="a-bild"><svg viewBox="0 0 600 460" role="img" aria-label="Ablauf in fünf Bildern: Truhe auspacken, Karte scannen, Rätsel lösen, Code einstellen, Truhe öffnen"><defs><linearGradient id="agl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient></defs><rect width="600" height="460" fill="#625f6e"/><path d="M0 92h600M0 184h600M0 276h600M90 0v92M290 0v92M490 0v92M190 92v92M390 92v92M590 92v92M90 184v92M290 184v92M490 184v92M190 276v90M390 276v90" stroke="#585563" stroke-width="9"/><rect y="366" width="600" height="94" fill="#3b3844"/><path d="M0 366h600" ${L}/>${funken}${truhe}${karte}${handy}</svg><button class="a-pause" data-a="ablaufPause" aria-label="Animation anhalten"></button></div>
<ol class="a-liste">${SCHRITTE.map(([h, t], i) => `<li><button data-a="ablauf" data-i="${i + 1}"><i>${i + 1}</i><span><b>${h}</b>${t}</span></button></li>`).join('')}</ol></div>`;
const el = () => document.getElementById('ablauf');
function zeige(n) { const e = el(); if (!e) return stop(); e.dataset.s = n; e.querySelectorAll('.a-liste button').forEach((b, i) => { b.classList.toggle('an', i + 1 === n); b.setAttribute('aria-current', i + 1 === n ? 'step' : 'false'); }); }
function stop() { clearInterval(uhr); uhr = 0; const e = el(); if (e) { e.classList.remove('laeuft'); e.querySelector('.a-pause').setAttribute('aria-label', 'Animation abspielen'); } }
function lauf() { const e = el(); if (!e) return; clearInterval(uhr); e.classList.add('laeuft'); e.querySelector('.a-pause').setAttribute('aria-label', 'Animation anhalten'); uhr = setInterval(() => { const x = el(); x ? zeige(+x.dataset.s % 5 + 1) : stop(); }, DAUER); }
function start() {
  blick?.disconnect(); stop(); zeige(1); const e = el(); e.dataset.auto = matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : '1';
  blick = new IntersectionObserver(([x]) => { if (!e.dataset.auto) return; x.isIntersecting ? uhr || lauf() : stop(); }, { threshold: .35 }); blick.observe(e.querySelector('.a-bild'));
}
const waehle = n => { el().dataset.auto = ''; stop(); zeige(n); };
const pause = () => { const e = el(); if (uhr) { e.dataset.auto = ''; stop(); } else { e.dataset.auto = '1'; zeige(+e.dataset.s % 5 + 1); lauf(); } };
root.Ablauf = { html, start, waehle, pause };
})(window);
