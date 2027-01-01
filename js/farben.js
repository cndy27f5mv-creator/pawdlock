/* Pawdlock Farben: drei Paletten aus je drei Hauptfarben, neun Truhen. Die AMS-Plätze bleiben je Palette gleich.
   Verteilung überall gleich: Leisten, Schloss, Ziffern und QR-Muster in einer Farbe, Zahlenringe, Schrift, Nähte und QR-Grund in der anderen.
   Ausnahme beim QR-Code, damit er lesbar bleibt: Frostpfote, Casino und Rosa Tatz haben das Muster in der hellsten Farbe der Palette.
   t Truhe, z Beschläge und Schloss, r Zahlenringe, n Ziffern, s Schrift auf dem Schild, x die drei Nähte, q QR-Muster, g sein Grund.
   f: [Name, Farbe am Bildschirm, Filament] */
const PALETTE = {
  holz: { n: 'Holz', f: [['Dunkelbraun', '#5f3d2e', 'Matt Dark Brown'], ['Schwarz', '#26262a', 'Schwarz'], ['Beige', '#e6d2a6', 'Matt Desert Tan']] },
  bronze: { n: 'Bronze', f: [['Bronze', '#84683a', 'Basic Bronze'], ['Hellbraun', '#a88a70', 'Matt Latte Brown'], ['Weiss', '#f4f1ea', 'Basic Jade White']] },
  gold: { n: 'Gold', f: [['Gold', '#d9a13a', 'Basic Gold'], ['Schwarz', '#26262a', 'Schwarz'], ['Grau', '#7b7c7e', 'Matt Nardo Gray']] }
};
const VARIANTE = {
  h1: { p: 'holz', t: 1, z: 2, r: 3, n: 2, s: 3, x: 3, q: 2, g: 3 }, h2: { p: 'holz', t: 2, z: 3, r: 1, n: 3, s: 1, x: 1, q: 3, g: 1 }, h3: { p: 'holz', t: 3, z: 1, r: 2, n: 1, s: 2, x: 2, q: 3, g: 2 },
  z1: { p: 'bronze', t: 1, z: 3, r: 2, n: 3, s: 2, x: 2, q: 3, g: 2 }, z2: { p: 'bronze', t: 3, z: 2, r: 1, n: 2, s: 1, x: 1, q: 3, g: 1 }, z3: { p: 'bronze', t: 2, z: 1, r: 3, n: 1, s: 3, x: 3, q: 1, g: 3 },
  g1: { p: 'gold', t: 3, z: 2, r: 1, n: 2, s: 1, x: 1, q: 2, g: 1 }, g2: { p: 'gold', t: 2, z: 1, r: 3, n: 1, s: 3, x: 3, q: 1, g: 2 }, g3: { p: 'gold', t: 1, z: 3, r: 2, n: 3, s: 2, x: 2, q: 3, g: 2 }
};
/* Jede Welt hat ihre feste Truhe, dazu kommt die goldene Special Edition */
const WELTFARBE = { labor: 'g1', schiff: 'h1', winter: 'z2', casino: 'g2', gummi: 'z3', detektiv: 'h3', tempel: 'z1', orakel: 'h2', bande: 'g3' }, SPEZIAL = 'g3', SPEZIAL_MAX = 25;
const varianteVon = f => VARIANTE[f] ? f : 'h1';
const farben = f => { const v = VARIANTE[varianteVon(f)], P = PALETTE[v.p], c = i => P.f[i - 1][1]; return { t: c(v.t), z: c(v.z), r: c(v.r), n: c(v.n), s: c(v.s), x: c(v.x), qm: c(v.q), qg: c(v.g) }; };
const truhenfarbe = f => { const v = VARIANTE[varianteVon(f)]; return PALETTE[v.p].f[v.t - 1][0]; };
const dreiFarben = f => { const v = VARIANTE[varianteVon(f)], n = i => PALETTE[v.p].f[i - 1][0]; return `${n(v.t)}, ${n(v.z)} und ${n(v.r)}`; };
const farbmuster = f => { const c = farben(f); return `linear-gradient(135deg,${c.t} 0 50%,${c.z} 50% 76%,${c.r} 76%)`; };
/* 2D-Bär: einfarbig, passend zur Truhe. Bei schwarzer oder weisser Truhe in der Farbe der Leisten, damit man das Gesicht erkennt
   und er sich vom weissen Bären zum Anmalen unterscheidet. Liefert [Name, Farbe am Bildschirm, Filament]. */
const BAERPLATZ = { labor: 3, schiff: 1, winter: 2, casino: 1, gummi: 2, detektiv: 3, tempel: 1, orakel: 3, bande: 1 }, BAERWEISS = PALETTE.bronze.f[2];
const baerfarbe = (welt, weiss, special) => weiss ? BAERWEISS : special ? PALETTE.gold.f[0] : PALETTE[VARIANTE[WELTFARBE[welt]].p].f[BAERPLATZ[welt] - 1];
