/* Pawdlock – digitale Truhe: Zugangscodes, zufällige Truhen und Geschenklinks */
const Digital = (() => {
  const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', lies = KB.read;
  const zeichen = b => { let n = KB.sha('pawdlock-digital-1|' + b)[0] >>> 12, s = ''; for (let i = 0; i < 4; i++) { s = ABC[n & 31] + s; n >>>= 5; } return s; };
  /* Zugangscode: D + fünf Zeichen + vier Prüfzeichen */
  const zugang = serie => 'D' + serie + zeichen('D' + serie);
  KB.read = t => { const c = KB.clean(t); return c.length === 10 && c[0] === 'D' ? (zugang(c.slice(1, 6)) === c ? { type: 'digital', token: c } : null) : lies(t); };
  const zufall = n => { const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= Math.floor(2 ** 32 / n) * n); return a[0] % n; };
  /* Jede neue Truhe hat eigene Rätsel und einen eigenen Code. Digitale Truhen beginnen mit P.
     Ausgegeben wird nur, was die Selbstprüfung besteht. */
  const neu = welt => { for (;;) { const code = String(zufall(1000)).padStart(3, '0'), s = 'P' + KB.randomSeed().slice(1); if (s[1] === 'X') continue; const t = KB.makeChest(welt, s, code); if (Pruef.gut(t)) return { t, code }; } };
  const istDigital = c => !!c && c.type === 'chest' && c.seed[0] === 'P' && c.seed[1] !== 'X';
  const pack = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const text = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  const auf = s => { try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return { n: text(o.n, 14), v: text(o.v, 24), m: text(o.m, 240) }; } catch { return {}; } };
  /* 3D-Bären: Bärennummer mit Seriennummer AT001 bis AT999, ohne Höchstzahl für Käufer */
  const AUFLAGE = 999, atelier = (welt, nr) => KB.makeBear(welt, 'AT' + String(nr).padStart(3, '0')), nummer = t => { const m = /^AT(\d{3})$/.exec(t.serial || ''); return m && +m[1] >= 1 && +m[1] <= AUFLAGE ? +m[1] : 0; };
  return { zugang, neu, istDigital, pack, auf, AUFLAGE, atelier, nummer };
})();
