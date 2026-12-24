// A small chess opponent. BOT.pick(chess, level) returns a move for the side to play.
// chess.js supplies the legal moves at the root; the search below uses its own fast board.
const BOT = (() => {
  const VAL = [0, 100, 320, 330, 500, 900, 20000], CODE = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 };
  const DIR = { 2: [-33, -31, -18, -14, 14, 18, 31, 33], 3: [-17, -15, 15, 17], 4: [-16, -1, 1, 16], 5: [-17, -16, -15, -1, 1, 15, 16, 17], 6: [-17, -16, -15, -1, 1, 15, 16, 17] };
  const sq = s => (8 - s[1]) * 16 + s.charCodeAt(0) - 97;   // 0x88 board, a8 = 0
  let B = new Int8Array(128), stop = 0, nodes = 0;

  // small bonuses: centre for pieces, advancing for pawns, home for the king
  const PST = Array.from({ length: 7 }, () => new Int16Array(128));
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const i = r * 16 + f, c = 7 - (Math.abs(f - 3.5) + Math.abs(r - 3.5));
    PST[1][i] = (6 - r) * 5 + (f > 1 && f < 6 ? c * 3 : 0);
    PST[2][i] = c * 9; PST[3][i] = c * 5; PST[4][i] = r === 1 ? 15 : (f === 3 || f === 4 ? 6 : 0); PST[5][i] = c * 2;
    PST[6][i] = r === 7 ? (f === 6 || f === 2 ? 40 : f === 4 ? 10 : 15) : -20 * (7 - r);
  }
  function evaluate(side) {
    let s = 0;
    for (let i = 0; i < 128; i++) { if (i & 0x88) { i += 7; continue } const p = B[i]; if (p > 0) s += VAL[p] + PST[p][i]; else if (p < 0) s -= VAL[-p] + PST[-p][i ^ 0x70] }
    return s * side;
  }
  function gen(side, caps) {
    const out = [];
    for (let i = 0; i < 128; i++) {
      if (i & 0x88) { i += 7; continue }
      const p = B[i] * side; if (p <= 0) continue;
      if (p === 1) {
        const f = -16 * side, t = i + f;
        for (const d of [f - 1, f + 1]) { const c = i + d; if (!(c & 0x88) && B[c] * side < 0) out.push([i, c, -B[c] * side * 10 - 1]) }
        if (!(t & 0x88) && !B[t]) {
          const last = t >> 4 === (side > 0 ? 0 : 7);
          if (!caps || last) out.push([i, t, last ? 45 : 0]);
          if (!caps && i >> 4 === (side > 0 ? 6 : 1) && !B[t + f]) out.push([i, t + f, 0]);
        }
        continue;
      }
      const slide = p > 2 && p < 6;
      for (const d of DIR[p]) for (let t = i + d; !(t & 0x88); t += d) {
        const x = B[t] * side; if (x > 0) break;
        if (x < 0) { out.push([i, t, -x * 10 - p]); break }
        if (!caps) out.push([i, t, 0]);
        if (!slide) break;
      }
    }
    return out.sort((a, b) => b[2] - a[2]);
  }
  function make(m) { const p = B[m[0]], c = B[m[1]]; B[m[1]] = (p === 1 && m[1] < 16) ? 5 : (p === -1 && m[1] > 111) ? -5 : p; B[m[0]] = 0; m.p = p; m.c = c }
  function undo(m) { B[m[0]] = m.p; B[m[1]] = m.c }
  function quiet(side, a, b) {
    nodes++; let s = evaluate(side); if (s >= b) return s; if (s > a) a = s;
    for (const m of gen(side, true)) { if (B[m[1]] * side === -6) return 19000; make(m); s = -quiet(-side, -b, -a); undo(m); if (s >= b) return s; if (s > a) a = s }
    return a;
  }
  function search(side, d, a, b, ply) {
    if (d <= 0) return quiet(side, a, b);
    if (!(++nodes & 1023) && Date.now() > stop) throw 0;
    let best = -30000;
    for (const m of gen(side, false)) {
      if (B[m[1]] * side === -6) return 19000 - ply;      // king can be taken: last move was illegal
      make(m); const s = -search(-side, d - 1, -b, -a, ply + 1); undo(m);
      if (s > best) best = s; if (s > a) a = s; if (a >= b) break;
    }
    return best;
  }
  function read(chess) { B.fill(0); chess.board().forEach((r, y) => r.forEach((p, x) => { if (p) B[y * 16 + x] = CODE[p.type] * (p.color === 'w' ? 1 : -1) })) }

  // level 0 often wanders and never looks far; level 2 searches properly
  function pick(chess, level) {
    const side = chess.turn() === 'w' ? 1 : -1, moves = chess.moves({ verbose: true }).filter(m => !m.promotion || m.promotion === 'q');
    const wild = [.22, .04, 0][level], noise = [170, 55, 6][level], depth = [1, 2, 5][level];
    if (Math.random() < wild) return moves[Math.random() * moves.length | 0];
    for (const m of moves) {
      chess.move(m); m.end = chess.in_checkmate() ? 1 : chess.in_stalemate() || chess.in_threefold_repetition() ? 2 : 0; m.fen = chess.fen(); chess.undo();
      m.rnd = (Math.random() - .5) * 2 * noise; m.score = 0;
    }
    const mate = moves.find(m => m.end === 1); if (mate && (level || Math.random() < .5)) return mate;
    stop = Date.now() + [300, 500, 900][level]; let best = null;
    for (let d = 1; d <= depth; d++) {
      let a = -30000, top = null; read(chess); const keep = B.slice();
      try {
        for (const m of moves) {
          let s;
          if (m.end === 2) s = 0;
          else {
            B.set(keep); const f = sq(m.from), t = sq(m.to); B[t] = m.promotion ? 5 * side : B[f]; B[f] = 0;
            if (m.flags.includes('e')) B[sq(m.to[0] + m.from[1])] = 0;
            if (m.flags.includes('k')) { B[t - 1] = B[t + 1]; B[t + 1] = 0 } if (m.flags.includes('q')) { B[t + 1] = B[t - 2]; B[t - 2] = 0 }
            s = level ? -search(-side, d - 1, -30000, -(a - noise * 2), 1) : -search(-side, 0, -30000, 30000, 1);
          }
          s += m.rnd; m.now = s; if (s > a) { a = s; top = m }
        }
        best = top; for (const m of moves) m.score = m.now; moves.sort((x, y) => y.score - x.score);
      } catch (e) { if (e !== 0) throw e; break }
    }
    return best || moves[0];
  }
  return { pick };
})();
