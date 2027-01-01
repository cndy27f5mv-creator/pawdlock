/* Pawdlock – neunte Welt «Das grosse Bärentreffen», nur für die Special Edition.
   Acht Häuser, in jedem zwei Türen: das Rätsel des Gastgebers oder das seines Besuchs. Man wählt den Weg selbst.
   Danach kommen Festtafel, Krimi und Gästebuch. engine.js und welten.js bleiben unverändert: Die Truhennummern beginnen hier mit 9.
   Nach dem ersten Verkauf nicht mehr ändern: kap, rooms, kennwort, scene. */
(function (root) {
const KBW = root.KBW, KB = root.KB, W = KBW.WELT, ID = 'bande';
const room = s => s.split('|').map(x => { const [name, im, pal] = x.split(';'); return { name, im, pal }; });
W[ID] = {
  titel: 'Das grosse Bärentreffen', kurz: 'Alle acht Bären, acht Häuser, sechzehn Türen. Du wählst den Weg.', host: 'Die ganze Bande', karte: '#ffcf5a',
  farbe: { wall: '#46307e', tile: '#523a90', deep: '#291a50', acc: '#ffc72e', on: '#2a180c', glow: '#ffe08f' }, truhe: W.labor.truhe,
  intro: ['Endlich, da bist du!', 'Wir sind die ganze Bande. Einmal im Jahr treffen wir uns alle, und heute Abend sollte die goldene Truhe aufgehen.', 'Aber unser Gästebuch mit dem Code ist weg. Geh bei jedem von uns vorbei. Hinter welche Tür du schaust, entscheidest du.'], los: 'Zum Fest',
  /* kap gibt es nur, damit der Schlosscode gleich entsteht wie bei allen Truhen. Gespielt werden sie nicht. */
  kap: [{ art: 'duo', titel: 'Bunte Lichter' }, { art: 'path', titel: 'Der Rundgang' }, { art: 'towers', titel: 'Die Torten' }],
  krimi: ['Nacht des grossen Festes', 'Jemand hat das Gästebuch genommen. Sechs Bären waren noch wach. Nur einer war mit dem Buch im selben Raum. Wer war es?'], scene: { name: 'das Gästebuch', kurz: 'Buch' },
  kennwort: 'HONIGKUCHEN,LAMPIONS,POLONAISE'.split(','), ende: 'Zum ersten Mal hat uns jemand alle besucht. Du gehörst jetzt zur Bande!', nachspiel: 'Im Gästebuch stand dein Name schon vor dem Fest.', akte: 'Wir haben das Gästebuch selbst versteckt. Sonst wärst du nie bei allen vorbeigekommen.', bonus: '',
  rooms: room('Festsaal;im Festsaal;TtsP|Küche;in der Küche;OTFs|Tanzfläche;auf der Tanzfläche;ttWL|Spielzimmer;im Spielzimmer;GAsR|Garderobe;in der Garderobe;RKkU|Wintergarten;im Wintergarten;PNBh|Bühne;auf der Bühne;tLWk|Dachboden;auf dem Dachboden;KKaQ'),
  things: KBW.T, zettel: ''
};
KB.WORLDS.push(ID);

/* ---------- Die sechzehn Türen ----------
   h = Rätsel beim Gastgeber zu Hause, g = Rätsel, das derselbe Bär als Besuch mitbringt. k = Nummer in Neu.WELT */
const TUER = {
  labor: {
    h: { k: 1, a: 'Tüfteln', t: 'Bowle für alle', x: 'Ich mische die Bowle für das Fest! Leider ist beim Umfüllen alles durcheinandergeraten. Sortier die Säfte, bevor jemand davon trinkt.', ok: ['Prost!', 'Acht Gläser, acht Farben. Zottel drückt dir seinen Stempel auf die Karte.'] },
    g: { k: 4.2, a: 'Logik', t: 'Das Gastgeschenk', x: 'Ich habe ein selbst gebautes Molekül mitgebracht. Es ist unterwegs auseinandergefallen. Hilfst du mir, bevor es jemand merkt?', ok: ['Es hält!', 'Niemand weiss, was es ist, aber alle klatschen. Du bekommst Zottels Stempel.'] } },
  schiff: {
    h: { k: 4.2, a: 'Tüfteln', t: 'Stau vor dem Fest', x: 'Alle Gäste kommen mit dem Boot, und jetzt ist mein Hafen zugeparkt! Bring die rote Brummbär nach rechts hinaus, ich muss die Torte holen.', ok: ['Leinen los!', 'Die Torte ist an Bord. Kapitän Brumm stempelt deine Karte mit dem Anker.'] },
    g: { k: 2, a: 'Gute Augen', t: 'Grüsse vom Leuchtturm', x: 'Der Leuchtturmwärter kann nicht zum Fest kommen. Er blinkt uns dafür einen Gruss herüber. Lies du, ich habe meine Brille auf dem Schiff.', ok: ['Gruss angekommen', 'Brumm wischt sich eine Träne ab. Das war bestimmt der Wind. Du bekommst seinen Stempel.'] } },
  winter: {
    h: { k: 4.6, a: 'Tüfteln', t: 'Abkürzung übers Eis', x: 'Zum Fest geht es am schnellsten über den See. Rutsch zur Fahne. Bremsen kannst du vergessen, das kann ich auch nicht.', ok: ['Angekommen!', 'Yeti-Jo fängt dich auf, bevor du in den Punsch fällst. Stempel!'] },
    g: { k: 3, a: 'Rechnen', t: 'Das Eisbuffet', x: 'Ich habe Eisblöcke für das Buffet mitgebracht. Jeder Block muss so schwer sein wie die zwei unter ihm zusammen, sonst rutscht uns alles davon.', ok: ['Steht wie eine Eins', 'Das Buffet ist eröffnet. Yeti-Jo haucht seinen Stempel auf deine Karte.'] } },
  casino: {
    h: { k: 1, a: 'Logik', t: 'Die Festrunde', x: 'An meinem Tisch wird heute nicht um Chips gespielt, sondern um den letzten Honigkuchen. Leg die neun Karten so, dass jede Reihe und Spalte das richtige Blatt zeigt.', ok: ['Der Kuchen gehört dir', 'Lady Luck lächelt und teilt ihn in neun Stücke. Dazu gibt es ihren Stempel.'] },
    g: { k: 2, a: 'Rechnen', t: 'Das Glücksrad', x: 'Ich habe das Glücksrad für die Tombola mitgebracht. So verstellt gewinnt nur das Haus, und das bin heute ausnahmsweise nicht ich.', ok: ['Alle gewinnen', 'Die Tombola kann beginnen. Lady Luck steckt dir ihren Stempel zu.'] } },
  gummi: {
    h: { k: 3, a: 'Tüfteln', t: 'Die Riesentorte', x: 'Die Festtorte kommt aus meiner Fabrik! Leg alle Stücke in die Form, ohne Lücke. Ich darf nichts anfassen, sonst klebt es.', ok: ['Kein Krümel übrig', 'Die Torte ist fertig und wackelt nur ein bisschen. Glibber klebt dir seinen Stempel auf.'] },
    g: { k: 4.6, a: 'Köpfchen', t: 'Die Bonbonschale', x: 'Ich habe Bonbons für alle dabei. Jetzt kleben sie zusammen. Press sie gruppenweise weg, bis die Schale leer ist.', ok: ['Alles vernascht', 'Die Schale ist leer, Glibber ist glücklich. Sein Stempel riecht nach Himbeere.'] } },
  detektiv: {
    h: { k: 1, a: 'Tüfteln', t: 'Wer kennt wen?', x: 'Bevor ich auf ein Fest gehe, will ich wissen, wer mit wem befreundet ist. Entwirr meine Pinnwand, dann komme ich mit.', ok: ['Jetzt ist alles klar', 'Alle kennen alle. Rosa Tatz klappt ihr Notizbuch zu und stempelt deine Karte.'] },
    g: { k: 2, a: 'Gute Augen', t: 'Vorher und nachher', x: 'Ich habe den Raum vor dem Fest fotografiert und gleich nochmals. Da stimmt etwas nicht. Siehst du es auch?', ok: ['Gute Augen', 'Jemand hat in Eile etwas gesucht. Rosa Tatz gibt dir ihren Stempel und lässt dich nicht aus den Augen.'] } },
  tempel: {
    h: { k: 4.2, a: 'Tüfteln', t: 'Das Empfangsbild', x: 'Zum Empfang der Gäste gehört ein Bild am Boden. Die Maske hat es heute Morgen verschoben. Sie findet das lustig.', ok: ['Willkommen!', 'Das Mosaik glänzt. Kitsune verneigt sich und stempelt deine Karte.'] },
    g: { k: 2, a: 'Logik', t: 'Die Ehrengarde', x: 'Ich habe meine Wächter mitgebracht, damit das Fest sicher ist. Nur vertragen sie sich nicht. Stell sie mit Abstand auf.', ok: ['Alles bewacht', 'Jeder Wächter hat seinen Platz und sein Stück Kuchen. Kitsune gibt dir ihren Stempel.'] } },
  orakel: {
    h: { k: 4.6, a: 'Rechnen', t: 'Der Glücksstern', x: 'Über dem Fest soll ein Stern stehen. Auf jeder Linie müssen die vier Zahlen zusammen 24 ergeben. Ich habe gesehen, dass du es schaffst.', ok: ['Er leuchtet!', 'Ein gutes Zeichen für den Abend. Siggi ertastet deine Karte und trifft sie mit dem Stempel fast.'] },
    g: { k: 3, a: 'Gute Augen', t: 'Die Zukunft des Abends', x: 'Ich lege euch allen die Karten. Immer drei erzählen zusammen eine Geschichte. Finde die Trios, ich drehe sie dann um.', ok: ['Die Karten sprechen', 'Sie sagen: Es gibt Torte, Streit und wieder Torte. Siggi schenkt dir seinen Stempel.'] } }
};
const ACHT = KB.WORLDS.slice(0, 8);
/* Route einer Truhe: Reihenfolge der Häuser und wer wo zu Besuch ist. Niemand besucht sich selbst. */
const route = seed => { const r = KB.rng(ID + '|' + seed + '|route'), h = r.shuffle(ACHT); let g; do g = r.shuffle(ACHT); while (g.some((x, i) => x === h[i])); return h.map((x, i) => ({ h: x, g: g[i] })); };

/* ---------- Die Festtafel: acht Bären am runden Tisch ----------
   Platz 0 ist oben, es geht im Uhrzeigersinn. Zottel sitzt schon. */
let P7 = null; const perms = () => { if (P7) return P7; const o = [], go = (p, r) => { if (!r.length) o.push(p); else r.forEach((v, i) => go([...p, v], [...r.slice(0, i), ...r.slice(i + 1)])); }; go([0], [1, 2, 3, 4, 5, 6, 7]); return P7 = o; };
const NM = KBW.CAST.map(c => c.name), ab = (p, a, b) => (p[b] - p[a] + 8) % 8;
const S = {
  nach: { w: 2.4, t: (a, b) => `Im Uhrzeigersinn kommt direkt nach ${NM[a]}: ${NM[b]}.`, f: (p, a, b) => ab(p, a, b) === 1 },
  neben: { w: 3, t: (a, b) => `${NM[a]} und ${NM[b]} sitzen direkt nebeneinander.`, f: (p, a, b) => [1, 7].includes(ab(p, a, b)), u: 1 },
  gegen: { w: 3, t: (a, b) => `${NM[a]} sitzt genau gegenüber von ${NM[b]}.`, f: (p, a, b) => ab(p, a, b) === 4, u: 1 },
  eins: { w: 2.6, t: (a, b) => `Zwischen ${NM[a]} und ${NM[b]} sitzt genau ein Bär.`, f: (p, a, b) => [2, 6].includes(ab(p, a, b)), u: 1 },
  zwei: { w: 2, t: (a, b) => `Zwischen ${NM[a]} und ${NM[b]} sitzen auf der kürzeren Seite genau zwei Bären.`, f: (p, a, b) => [3, 5].includes(ab(p, a, b)), u: 1 },
  nicht: { w: 1.2, t: (a, b) => `${NM[a]} und ${NM[b]} haben Streit und sitzen nicht nebeneinander.`, f: (p, a, b) => ![1, 7].includes(ab(p, a, b)), u: 1 }
};
function tafel(seed, hart) {
  const r = KB.rng(ID + '|' + seed + '|tafel'), alle = perms(), pos = r.pick(alle), pool = [];
  for (const k in S) for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { if (a === b || (S[k].u && a > b) || !S[k].f(pos, a, b)) continue; pool.push({ k, a, b, g: (hart ? 1.5 : S[k].w) * (.35 + r()) * (hart && k === 'nach' ? .4 : 1) }); }
  pool.sort((x, y) => y.g - x.g); let cl = [], rest = alle;
  for (const c of pool) { const n = rest.filter(p => S[c.k].f(p, c.a, c.b)); if (n.length < rest.length) { cl.push(c); rest = n; } if (rest.length === 1) break; }
  for (let i = cl.length - 1; i >= 0; i--) { const t = cl.filter((_, j) => j !== i); if (alle.filter(p => t.every(c => S[c.k].f(p, c.a, c.b))).length === 1) cl = t; }
  const sitz = Array(8); pos.forEach((p, b) => { sitz[p] = b; });
  return { sitz, clues: r.shuffle(cl).map(c => { const d = S[c.k].u && r() < .5; return S[c.k].t(d ? c.b : c.a, d ? c.a : c.b); }), test: () => alle.filter(p => cl.every(c => S[c.k].f(p, c.a, c.b))).length };
}
root.Bande = { ID, TUER, ACHT, route, tafel };

/* ---------- Ergänzungen für die anderen Dateien. In der Zentrale fehlen einige davon. ---------- */
if (root.Knifflig) Knifflig.EXTRA[ID] = { art: 'duo' };   // wird nicht gespielt, nur der grosse Krimi zählt
if (typeof FUND !== 'undefined') FUND[ID] = { n: 'Bandenorden', m: 'dein Bandenorden', s: 'Acht Punkte für acht Bären, und du gehörst dazu.' };
if (typeof Vorher !== 'undefined') {
  const I = '#2a180c', o = `stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
  Vorher.D.buch = `<svg viewBox="0 0 300 300" aria-hidden="true"><g ${o}><path d="M52 48H232Q252 48 252 68V244H78Q52 244 52 218Z" fill="#c5160f"/><path d="M252 244H78Q52 244 52 222 52 200 78 200H252" fill="#fff3dc"/></g><g fill="#ffc72e" stroke="${I}" stroke-width="5"><ellipse cx="152" cy="142" rx="30" ry="24"/><ellipse cx="112" cy="116" rx="11" ry="15" transform="rotate(-24 112 116)"/><ellipse cx="138" cy="96" rx="11" ry="15"/><ellipse cx="167" cy="96" rx="11" ry="15"/><ellipse cx="193" cy="116" rx="11" ry="15" transform="rotate(24 193 116)"/></g></svg>`;
  Vorher.F[ID] = ['Acht Briefe, acht goldene Siegel. In jedem steht dasselbe: «Heute Nacht. Kommt alle. Bringt Honigkuchen mit.»', 'Und sie kommen wirklich alle. Es wird laut, es wird getanzt, und Glibber bleibt am Parkett kleben.', 'In der Mitte steht die goldene Truhe. Ins Gästebuch schreibt jeder Bär ein Stück vom Code. Nur zusammen geht sie auf.', 'Kurz vor Mitternacht gehen die Lampions aus. Jemand huscht durch den Saal.', 'Licht an, Gästebuch weg. Acht Bären zeigen aufeinander. Und dann schauen alle zu dir.'];
  Vorher.G[ID] = [{ t: 'Einmal im Jahr treffen sich alle acht Bären. Ins Gästebuch schreibt jeder ein Stück vom Code der goldenen Truhe.', d: 'buch', b: 'freu' }, { t: 'Kurz vor Mitternacht gehen die Lampions aus. Jemand huscht durch den Festsaal.', d: 'schatten', w: 'quer', x: 'nacht', b: 'schreck' }, { t: 'Das Licht geht wieder an, das Gästebuch ist fort. Acht Bären zeigen aufeinander. Jetzt kommst du.', d: 'leer', b: 'wackel' }];
}
})(window);
