/* Pawdlock – Selbstprüfung: Jede digitale Truhe wird geprüft, bevor sie jemand bekommt.
   Nur wenn alle Papierrätsel genau eine Lösung haben und zum richtigen Code führen, wird sie ausgegeben. */
const Pruef = (() => {
  const DR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  /* Rohre: alle erlaubten Lagen durchgehen. Liefert die Felder, die in jeder Lösung gleich liegen. */
  const rohre = p => {
    const N = 5, lagen = p.cell.map(m => [...new Set([0, 1, 2, 3].map(k => KB.rot(m, k)))]), g = [], L = [];
    const geh = i => { if (L.length > 40) return; if (i === 25) { if (KB.pipesDone(N, p.src, g)) L.push(g.slice()); return; } const y = i / N | 0, x = i % N;
      for (const m of lagen[i]) { if (!y && m & 1 || x === 4 && m & 2 || y === 4 && m & 4 || !x && m & 8) continue; if (y && !(g[i - N] & 4) !== !(m & 1)) continue; if (x && !(g[i - 1] & 2) !== !(m & 8)) continue; g[i] = m; geh(i + 1); } };
    geh(0); return { n: L.length, fest: L.length > 40 ? [] : [...Array(25).keys()].filter(i => L.every(l => l[i] === p.cell[i])) };
  };
  const ECKE = [3, 6, 12, 9], stern = p => { const r = rohre(p); return p.cell.map((v, i) => ECKE.includes(v) && i !== 12 && r.fest.includes(i) ? i : -1).filter(i => i >= 0); };
  const ALLE = [...Array(1000).keys()].map(x => String(x).padStart(3, '0'));
  /* Der Codezettel: Nur der richtige Code darf zu allen vier echten Zeilen passen */
  const zettel = (seed, code) => { const c = KB.note(seed, code).clues; return c.length === 4 && ALLE.filter(x => c.every(k => { const [a, b] = KB.judge(x, k.g); return a === k.hit && b === k.near; })).join() === code; };
  const gut = t => { try {
    const c = KB.read(t); if (!c || c.type && c.type !== 'chest' || !c.lock && c.lock !== 0) return false; const P = KB.puzzles(c.seed, c.world), code = KB.unlock(c, KB.answers(P)), K = KBW.WELT[c.world].kap;
    for (const i of [0, 1, 2, 3]) { if (!P[i]) return false; if (P[i].test && P[i].test() !== 1) return false; if (i < 3 && K[i].art === 'tents' && !P[i].row.includes(1)) return false; if (i < 3 && K[i].art === 'pipes' && (rohre(P[i]).n !== 1 || !stern(P[i]).length)) return false; }
    return zettel(c.seed, code); } catch { return false; } };
  return { gut, rohre, stern, zettel };
})();
if (typeof module !== 'undefined') module.exports = Pruef;
