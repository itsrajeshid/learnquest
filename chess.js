/* ============================================================
   LearnQuest Grand Chess Studio (chess.js)
   Full legal chess rules, custom Staunton SVGs, calibrated AI,
   post-game Game Improvement Summary with arrows & coaching tips,
   and XP + coin rewards.
   ============================================================ */
(function (root) {
  'use strict';

  /* ---------- constants & piece values ---------- */
  const FILES = 'abcdefgh';
  const RANKS = '87654321';
  const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
  const PNAME = { P: 'Pawn', N: 'Knight', B: 'Bishop', R: 'Rook', Q: 'Queen', K: 'King' };
  const ORDER_VAL = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6 };

  // Piece-Square Tables from White's perspective (index 0 = a8, 63 = h1)
  const PST = {
    P: [
       0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 27, 27, 10,  5,  5,
       0,  0,  0, 24, 24,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-20,-20, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0
    ],
    N: [
      -50,-40,-30,-30,-30,-30,-40,-50,
      -40,-20,  0,  0,  0,  0,-20,-40,
      -30,  0, 10, 15, 15, 10,  0,-30,
      -30,  5, 15, 20, 20, 15,  5,-30,
      -30,  0, 15, 20, 20, 15,  0,-30,
      -30,  5, 10, 15, 15, 10,  5,-30,
      -40,-20,  0,  5,  5,  0,-20,-40,
      -50,-40,-30,-30,-30,-30,-40,-50
    ],
    B: [
      -20,-10,-10,-10,-10,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  8, 12, 12,  8,  0,-10,
      -10,  5,  5, 12, 12,  5,  5,-10,
      -10,  0, 12, 12, 12, 12,  0,-10,
      -10, 10, 10, 10, 10, 10, 10,-10,
      -10,  6,  0,  0,  0,  0,  6,-10,
      -20,-10,-10,-10,-10,-10,-10,-20
    ],
    R: [
       0,  0,  0,  0,  0,  0,  0,  0,
       5, 10, 10, 10, 10, 10, 10,  5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  6,  6,  0,  0,  0
    ],
    Q: [
      -20,-10,-10, -5, -5,-10,-10,-20,
      -10,  0,  0,  0,  0,  0,  0,-10,
      -10,  0,  5,  5,  5,  5,  0,-10,
       -5,  0,  5,  5,  5,  5,  0, -5,
        0,  0,  5,  5,  5,  5,  0, -5,
      -10,  5,  5,  5,  5,  5,  0,-10,
      -10,  0,  5,  0,  0,  0,  0,-10,
      -20,-10,-10, -5, -5,-10,-10,-20
    ],
    K: [
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20,
      -10,-20,-20,-20,-20,-20,-20,-10,
       20, 20,  0,  0,  0,  0, 20, 20,
       20, 32, 10,  0,  0, 10, 32, 20
    ],
    KE: [
      -50,-40,-30,-20,-20,-30,-40,-50,
      -30,-20,-10,  0,  0,-10,-20,-30,
      -30,-10, 20, 30, 30, 20,-10,-30,
      -30,-10, 30, 40, 40, 30,-10,-30,
      -30,-10, 30, 40, 40, 30,-10,-30,
      -30,-10, 20, 30, 30, 20,-10,-30,
      -30,-30,  0,  0,  0,  0,-30,-30,
      -50,-30,-30,-30,-30,-30,-30,-50
    ]
  };

  /* ---------- pure chess engine ---------- */
  const sqName = i => FILES[i % 8] + RANKS[Math.floor(i / 8)];
  const sqIdx = s => (8 - parseInt(s[1], 10)) * 8 + FILES.indexOf(s[0]);
  const opp = c => (c === 'w' ? 'b' : 'w');

  function makeState(fen) {
    fen = fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    const parts = fen.trim().split(/\s+/);
    const board = new Array(64).fill(null);
    const rows = parts[0].split('/');
    for (let r = 0; r < 8; r++) {
      let c = 0;
      for (const ch of rows[r]) {
        if (ch >= '1' && ch <= '8') {
          c += parseInt(ch, 10);
        } else {
          const side = ch === ch.toUpperCase() ? 'w' : 'b';
          board[r * 8 + c] = side + ch.toUpperCase();
          c++;
        }
      }
    }
    const turn = parts[1] || 'w';
    const cr = parts[2] || '-';
    const castling = {
      K: cr.includes('K'),
      Q: cr.includes('Q'),
      k: cr.includes('k'),
      q: cr.includes('q')
    };
    const ep = parts[3] && parts[3] !== '-' ? sqIdx(parts[3]) : -1;
    const half = parseInt(parts[4] || '0', 10) || 0;
    const full = parseInt(parts[5] || '1', 10) || 1;
    const st = { board, turn, castling, ep, half, full, hashes: {} };
    const h = posKey(st);
    st.hashes[h] = 1;
    return st;
  }

  function cloneState(st) {
    return {
      board: st.board.slice(),
      turn: st.turn,
      castling: { K: st.castling.K, Q: st.castling.Q, k: st.castling.k, q: st.castling.q },
      ep: st.ep,
      half: st.half,
      full: st.full,
      hashes: Object.assign({}, st.hashes)
    };
  }

  function posKey(st) {
    let s = '';
    for (let i = 0; i < 64; i++) s += st.board[i] || '..';
    const c = (st.castling.K ? 'K' : '') + (st.castling.Q ? 'Q' : '') + (st.castling.k ? 'k' : '') + (st.castling.q ? 'q' : '');
    return s + '|' + st.turn + '|' + c + '|' + st.ep;
  }

  function toFEN(st) {
    const rows = [];
    for (let r = 0; r < 8; r++) {
      let row = '', e = 0;
      for (let c = 0; c < 8; c++) {
        const p = st.board[r * 8 + c];
        if (!p) e++;
        else {
          if (e) { row += e; e = 0; }
          row += p[0] === 'w' ? p[1] : p[1].toLowerCase();
        }
      }
      if (e) row += e;
      rows.push(row);
    }
    const c = (st.castling.K ? 'K' : '') + (st.castling.Q ? 'Q' : '') + (st.castling.k ? 'k' : '') + (st.castling.q ? 'q' : '') || '-';
    return `${rows.join('/')} ${st.turn} ${c} ${st.ep >= 0 ? sqName(st.ep) : '-'} ${st.half} ${st.full}`;
  }

  function findKing(board, side) {
    const t = side + 'K';
    for (let i = 0; i < 64; i++) if (board[i] === t) return i;
    return -1;
  }

  const N_DELTAS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const B_DIRS = [[-1,-1],[-1,1],[1,-1],[1,1]];
  const R_DIRS = [[-1,0],[1,0],[0,-1],[0,1]];
  const Q_DIRS = B_DIRS.concat(R_DIRS);

  function isAttacked(board, sq, bySide) {
    const r = Math.floor(sq / 8), c = sq % 8;
    // Pawns
    const pr = bySide === 'w' ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) {
      if (c > 0 && board[pr * 8 + c - 1] === bySide + 'P') return true;
      if (c < 7 && board[pr * 8 + c + 1] === bySide + 'P') return true;
    }
    // Knights
    for (let i = 0; i < 8; i++) {
      const nr = r + N_DELTAS[i][0], nc = c + N_DELTAS[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc] === bySide + 'N') return true;
    }
    // King
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr * 8 + nc] === bySide + 'K') return true;
      }
    }
    // Diagonals (B, Q)
    for (let d = 0; d < 4; d++) {
      let nr = r + B_DIRS[d][0], nc = c + B_DIRS[d][1];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) { if (p === bySide + 'B' || p === bySide + 'Q') return true; break; }
        nr += B_DIRS[d][0]; nc += B_DIRS[d][1];
      }
    }
    // Orthogonals (R, Q)
    for (let d = 0; d < 4; d++) {
      let nr = r + R_DIRS[d][0], nc = c + R_DIRS[d][1];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr * 8 + nc];
        if (p) { if (p === bySide + 'R' || p === bySide + 'Q') return true; break; }
        nr += R_DIRS[d][0]; nc += R_DIRS[d][1];
      }
    }
    return false;
  }

  function inCheck(st, side) {
    const k = findKing(st.board, side || st.turn);
    return k >= 0 && isAttacked(st.board, k, opp(side || st.turn));
  }

  function genPseudo(st, onlyCaptures) {
    const moves = [];
    const b = st.board, side = st.turn, enemy = opp(side);
    const fwd = side === 'w' ? -1 : 1;
    const startRank = side === 'w' ? 6 : 1;
    const promoRank = side === 'w' ? 0 : 7;

    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || p[0] !== side) continue;
      const t = p[1], r = Math.floor(i / 8), c = i % 8;

      if (t === 'P') {
        const r1 = r + fwd;
        if (r1 >= 0 && r1 < 8) {
          // Single & double push
          if (!onlyCaptures && !b[r1 * 8 + c]) {
            if (r1 === promoRank) {
              ['Q','R','B','N'].forEach(pr => moves.push({ from: i, to: r1 * 8 + c, p, cap: null, promo: pr }));
            } else {
              moves.push({ from: i, to: r1 * 8 + c, p, cap: null });
              const r2 = r + fwd * 2;
              if (r === startRank && !b[r2 * 8 + c]) {
                moves.push({ from: i, to: r2 * 8 + c, p, cap: null, dbl: 1 });
              }
            }
          }
          // Captures & en passant
          for (const dc of [-1, 1]) {
            const nc = c + dc;
            if (nc < 0 || nc > 7) continue;
            const ti = r1 * 8 + nc;
            const tp = b[ti];
            if (tp && tp[0] === enemy) {
              if (r1 === promoRank) {
                ['Q','R','B','N'].forEach(pr => moves.push({ from: i, to: ti, p, cap: tp, promo: pr }));
              } else {
                moves.push({ from: i, to: ti, p, cap: tp });
              }
            } else if (ti === st.ep) {
              moves.push({ from: i, to: ti, p, cap: enemy + 'P', ep: 1 });
            }
          }
        }
      } else if (t === 'N') {
        for (let k = 0; k < 8; k++) {
          const nr = r + N_DELTAS[k][0], nc = c + N_DELTAS[k][1];
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
          const ti = nr * 8 + nc, tp = b[ti];
          if (tp && tp[0] === side) continue;
          if (onlyCaptures && !tp) continue;
          moves.push({ from: i, to: ti, p, cap: tp || null });
        }
      } else if (t === 'B' || t === 'R' || t === 'Q') {
        const dirs = t === 'B' ? B_DIRS : t === 'R' ? R_DIRS : Q_DIRS;
        for (let d = 0; d < dirs.length; d++) {
          let nr = r + dirs[d][0], nc = c + dirs[d][1];
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const ti = nr * 8 + nc, tp = b[ti];
            if (tp) {
              if (tp[0] === enemy) moves.push({ from: i, to: ti, p, cap: tp });
              break;
            }
            if (!onlyCaptures) moves.push({ from: i, to: ti, p, cap: null });
            nr += dirs[d][0]; nc += dirs[d][1];
          }
        }
      } else if (t === 'K') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
            const ti = nr * 8 + nc, tp = b[ti];
            if (tp && tp[0] === side) continue;
            if (onlyCaptures && !tp) continue;
            moves.push({ from: i, to: ti, p, cap: tp || null });
          }
        }
        // Castling
        if (!onlyCaptures && !isAttacked(b, i, enemy)) {
          if (side === 'w' && i === 60) {
            if (st.castling.K && !b[61] && !b[62] && b[63] === 'wR' && !isAttacked(b, 61, enemy) && !isAttacked(b, 62, enemy)) {
              moves.push({ from: 60, to: 62, p, cap: null, castle: 'K' });
            }
            if (st.castling.Q && !b[59] && !b[58] && !b[57] && b[56] === 'wR' && !isAttacked(b, 59, enemy) && !isAttacked(b, 58, enemy)) {
              moves.push({ from: 60, to: 58, p, cap: null, castle: 'Q' });
            }
          } else if (side === 'b' && i === 4) {
            if (st.castling.k && !b[5] && !b[6] && b[7] === 'bR' && !isAttacked(b, 5, enemy) && !isAttacked(b, 6, enemy)) {
              moves.push({ from: 4, to: 6, p, cap: null, castle: 'k' });
            }
            if (st.castling.q && !b[3] && !b[2] && !b[1] && b[0] === 'bR' && !isAttacked(b, 3, enemy) && !isAttacked(b, 2, enemy)) {
              moves.push({ from: 4, to: 2, p, cap: null, castle: 'q' });
            }
          }
        }
      }
    }
    return moves;
  }

  function applyMove(st, mv) {
    const ns = {
      board: st.board.slice(),
      turn: opp(st.turn),
      castling: { K: st.castling.K, Q: st.castling.Q, k: st.castling.k, q: st.castling.q },
      ep: -1,
      half: st.half + 1,
      full: st.full + (st.turn === 'b' ? 1 : 0),
      hashes: st.hashes
    };
    const b = ns.board;
    const moving = mv.p;
    b[mv.from] = null;
    if (mv.ep) {
      const capSq = st.turn === 'w' ? mv.to + 8 : mv.to - 8;
      b[capSq] = null;
    }
    b[mv.to] = mv.promo ? st.turn + mv.promo : moving;
    if (mv.castle === 'K') { b[63] = null; b[61] = 'wR'; }
    else if (mv.castle === 'Q') { b[56] = null; b[59] = 'wR'; }
    else if (mv.castle === 'k') { b[7] = null; b[5] = 'bR'; }
    else if (mv.castle === 'q') { b[0] = null; b[3] = 'bR'; }

    if (mv.dbl) ns.ep = (mv.from + mv.to) >> 1;
    if (moving[1] === 'P' || mv.cap) ns.half = 0;

    // Update castling rights
    if (moving === 'wK') { ns.castling.K = false; ns.castling.Q = false; }
    if (moving === 'bK') { ns.castling.k = false; ns.castling.q = false; }
    if (mv.from === 63 || mv.to === 63) ns.castling.K = false;
    if (mv.from === 56 || mv.to === 56) ns.castling.Q = false;
    if (mv.from === 7 || mv.to === 7) ns.castling.k = false;
    if (mv.from === 0 || mv.to === 0) ns.castling.q = false;

    return ns;
  }

  function applyMoveTrack(st, mv) {
    const ns = applyMove(st, mv);
    ns.hashes = Object.assign({}, st.hashes);
    const h = posKey(ns);
    ns.hashes[h] = (ns.hashes[h] || 0) + 1;
    return ns;
  }

  function legalMoves(st, onlyCaptures) {
    const ps = genPseudo(st, onlyCaptures);
    const out = [];
    for (let i = 0; i < ps.length; i++) {
      const ns = applyMove(st, ps[i]);
      if (!inCheck(ns, st.turn)) out.push(ps[i]);
    }
    return out;
  }

  function isInsufficient(board) {
    const w = [], b = [];
    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (!p || p[1] === 'K') continue;
      if (p[0] === 'w') w.push({ t: p[1], sq: i });
      else b.push({ t: p[1], sq: i });
    }
    if (!w.length && !b.length) return true;
    if (w.length === 1 && !b.length && (w[0].t === 'B' || w[0].t === 'N')) return true;
    if (b.length === 1 && !w.length && (b[0].t === 'B' || b[0].t === 'N')) return true;
    if (w.length === 1 && b.length === 1 && w[0].t === 'B' && b[0].t === 'B') {
      const c1 = (Math.floor(w[0].sq / 8) + (w[0].sq % 8)) % 2;
      const c2 = (Math.floor(b[0].sq / 8) + (b[0].sq % 8)) % 2;
      if (c1 === c2) return true;
    }
    return false;
  }

  function gameStatus(st) {
    const lm = legalMoves(st, false);
    const chk = inCheck(st, st.turn);
    if (!lm.length) {
      if (chk) return { over: true, type: 'checkmate', winner: opp(st.turn), inCheck: true };
      return { over: true, type: 'stalemate', winner: null, inCheck: false };
    }
    if (st.half >= 100) return { over: true, type: '50-move draw', winner: null, inCheck: chk };
    if (isInsufficient(st.board)) return { over: true, type: 'insufficient material', winner: null, inCheck: chk };
    const h = posKey(st);
    if (st.hashes && st.hashes[h] >= 3) return { over: true, type: 'threefold repetition', winner: null, inCheck: chk };
    return { over: false, type: 'playing', winner: null, inCheck: chk, legalCount: lm.length };
  }

  function formatSAN(st, mv, preLegal) {
    if (mv.castle === 'K' || mv.castle === 'k') {
      const ns = applyMove(st, mv);
      const st2 = gameStatus(ns);
      return 'O-O' + (st2.type === 'checkmate' ? '#' : st2.inCheck ? '+' : '');
    }
    if (mv.castle === 'Q' || mv.castle === 'q') {
      const ns = applyMove(st, mv);
      const st2 = gameStatus(ns);
      return 'O-O-O' + (st2.type === 'checkmate' ? '#' : st2.inCheck ? '+' : '');
    }
    const t = mv.p[1];
    let s = '';
    if (t !== 'P') {
      s += t;
      const lm = preLegal || legalMoves(st, false);
      const peers = lm.filter(m => m.p === mv.p && m.to === mv.to && m.from !== mv.from);
      if (peers.length) {
        const sameFile = peers.some(m => m.from % 8 === mv.from % 8);
        const sameRank = peers.some(m => Math.floor(m.from / 8) === Math.floor(mv.from / 8));
        if (!sameFile) s += FILES[mv.from % 8];
        else if (!sameRank) s += RANKS[Math.floor(mv.from / 8)];
        else s += sqName(mv.from);
      }
    } else if (mv.cap) {
      s += FILES[mv.from % 8];
    }
    if (mv.cap) s += 'x';
    s += sqName(mv.to);
    if (mv.promo) s += '=' + mv.promo;
    const ns = applyMove(st, mv);
    const st2 = gameStatus(ns);
    if (st2.type === 'checkmate') s += '#';
    else if (st2.inCheck) s += '+';
    return s;
  }

  function describeMove(st, mv, san) {
    if (mv.castle === 'K' || mv.castle === 'k') return 'Castle kingside for King safety';
    if (mv.castle === 'Q' || mv.castle === 'q') return 'Castle queenside for King safety';
    const pn = PNAME[mv.p[1]];
    let txt = `${pn} from ${sqName(mv.from)} to ${sqName(mv.to)}`;
    if (mv.cap) txt = `${pn} captures ${PNAME[mv.cap[1]]} on ${sqName(mv.to)}`;
    if (mv.ep) txt = `Pawn captures en passant on ${sqName(mv.to)}`;
    if (mv.promo) txt += ` and promotes to ${PNAME[mv.promo]}`;
    if (san && san.endsWith('#')) txt += ' — Checkmate!';
    else if (san && san.endsWith('+')) txt += ' — Check!';
    return txt;
  }

  /* ---------- evaluation & alpha-beta search ---------- */
  function evaluate(st) {
    const b = st.board;
    let nonPawnMat = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (p && p[1] !== 'P' && p[1] !== 'K') nonPawnMat += VAL[p[1]];
    }
    const endgame = nonPawnMat <= 2600;
    let score = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) continue;
      const side = p[0], t = p[1];
      const idx = side === 'w' ? i : (7 - Math.floor(i / 8)) * 8 + (i % 8);
      const tbl = t === 'K' && endgame ? PST.KE : PST[t];
      const v = VAL[t] + tbl[idx];
      score += side === 'w' ? v : -v;
    }
    return st.turn === 'w' ? score : -score;
  }

  function scoreMoveOrder(mv) {
    let s = 0;
    if (mv.cap) s += 1000 + VAL[mv.cap[1]] * 10 - VAL[mv.p[1]];
    if (mv.promo) s += 900 + VAL[mv.promo];
    if (mv.castle) s += 120;
    const tr = Math.floor(mv.to / 8), tc = mv.to % 8;
    if ((tr === 3 || tr === 4) && (tc === 3 || tc === 4)) s += 25;
    return s;
  }

  function orderMoves(moves) {
    return moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
  }

  function qsearch(st, alpha, beta, qdepth) {
    const stand = evaluate(st);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (qdepth <= 0) return alpha;

    const caps = orderMoves(legalMoves(st, true));
    for (let i = 0; i < caps.length; i++) {
      const mv = caps[i];
      const ns = applyMove(st, mv);
      const sc = -qsearch(ns, -beta, -alpha, qdepth - 1);
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  const MATE = 100000;

  function negamax(st, depth, alpha, beta, ply) {
    if (st.half >= 100 || isInsufficient(st.board)) return 0;
    const lm = legalMoves(st, false);
    if (!lm.length) {
      if (inCheck(st, st.turn)) return -MATE + ply;
      return 0;
    }
    if (depth <= 0) return qsearch(st, alpha, beta, 2);

    orderMoves(lm);
    let best = -Infinity;
    for (let i = 0; i < lm.length; i++) {
      const ns = applyMove(st, lm[i]);
      const sc = -negamax(ns, depth - 1, -beta, -alpha, ply + 1);
      if (sc > best) best = sc;
      if (sc > alpha) alpha = sc;
      if (alpha >= beta) break;
    }
    return best;
  }

  function searchBest(st, depth, opts) {
    opts = opts || {};
    const lm = legalMoves(st, false);
    if (!lm.length) return { move: null, score: inCheck(st, st.turn) ? -MATE : 0, ranked: [] };
    orderMoves(lm);
    const ranked = [];
    for (let i = 0; i < lm.length; i++) {
      const mv = lm[i];
      const ns = applyMove(st, mv);
      const sc = -negamax(ns, depth - 1, -MATE * 2, MATE * 2, 1);
      ranked.push({ move: mv, score: sc });
    }
    ranked.sort((a, b) => b.score - a.score);
    let pick = ranked[0];
    if (opts.beginner && ranked.length > 1) {
      const r = Math.random();
      const topN = Math.min(4, ranked.length);
      if (r < 0.42) pick = ranked[Math.floor(Math.random() * topN)];
    } else if (opts.friendly && ranked.length > 1) {
      const close = ranked.filter(x => ranked[0].score - x.score <= 65);
      if (close.length > 1 && Math.random() < 0.35) {
        pick = close[Math.floor(Math.random() * Math.min(3, close.length))];
      }
    }
    return { move: pick.move, score: pick.score, bestMove: ranked[0].move, bestScore: ranked[0].score, ranked };
  }

  function isSquareDefendedBy(board, sq, side) {
    // Check if side attacks sq ignoring whether piece on sq belongs to side
    return isAttacked(board, sq, side);
  }

  function hangingPieceAfter(stBefore, mv, stAfter) {
    const moved = stAfter.board[mv.to];
    if (!moved || moved[1] === 'P' || moved[1] === 'K') return null;
    const enemy = opp(stBefore.turn);
    const attacked = isAttacked(stAfter.board, mv.to, enemy);
    const defended = isSquareDefendedBy(stAfter.board, mv.to, stBefore.turn);
    if (attacked && !defended) return { sq: mv.to, piece: moved[1] };
    // Check if moved piece was attacked by a cheaper piece
    if (attacked) {
      const r = Math.floor(mv.to / 8), c = mv.to % 8;
      const pr = enemy === 'w' ? r + 1 : r - 1;
      if (pr >= 0 && pr < 8) {
        if ((c > 0 && stAfter.board[pr * 8 + c - 1] === enemy + 'P') ||
            (c < 7 && stAfter.board[pr * 8 + c + 1] === enemy + 'P')) {
          return { sq: mv.to, piece: moved[1], byPawn: true };
        }
      }
    }
    return null;
  }

  function buildCoachReason(stBefore, playedMv, playedSan, bestMv, bestSan, loss, label) {
    const stAfterPlayed = applyMove(stBefore, playedMv);
    const hang = hangingPieceAfter(stBefore, playedMv, stAfterPlayed);
    if (label === 'best' || label === 'good') {
      if (bestSan && bestSan.endsWith('#')) return 'Great vision — you spotted the checkmate!';
      if (playedMv.castle) return 'Smart move! Castling tucks your King behind pawns and connects your Rooks.';
      if (playedMv.cap) return `Nice capture winning the ${PNAME[playedMv.cap[1]]} on ${sqName(playedMv.to)}.`;
      if (['N','B'].includes(playedMv.p[1]) && Math.floor(playedMv.from / 8) === 7) return 'Strong development bringing a minor piece toward the center.';
      return 'Solid move that keeps your position active and safe.';
    }
    if (bestSan && bestSan.endsWith('#')) {
      return `You missed a checkmate with ${bestSan}! Always check for forcing checks first.`;
    }
    if (hang) {
      if (hang.byPawn) return `Your ${PNAME[hang.piece]} moved to ${sqName(hang.sq)}, where an enemy pawn can win it! ${bestSan} kept it safer.`;
      return `Your ${PNAME[hang.piece]} was left undefended on ${sqName(hang.sq)}. ${bestSan} was much safer.`;
    }
    if (bestMv.cap && !playedMv.cap) {
      return `You missed capturing a ${PNAME[bestMv.cap[1]]} on ${sqName(bestMv.to)} (${bestSan}).`;
    }
    if (bestMv.castle) {
      return `Castling (${bestSan}) would have tucked your King safely away before attacking.`;
    }
    if (bestSan && bestSan.endsWith('+')) {
      return `${bestSan} gave check and put pressure on the enemy King.`;
    }
    const bt = Math.floor(bestMv.to / 8), bc = bestMv.to % 8;
    if ((bt === 3 || bt === 4) && (bc === 3 || bc === 4)) {
      return `${bestSan} takes stronger control of the center squares (d4, e4, d5, e5).`;
    }
    if (playedMv.p[1] === 'Q' && stBefore.full <= 6) {
      return `Bringing the Queen out early gives your opponent targets. ${bestSan} develops smoothly.`;
    }
    if (loss > 300) {
      return `This move dropped big material. ${bestSan} protected your pieces and kept the lead.`;
    }
    return `${bestSan} was stronger here — it improves piece activity and board safety.`;
  }

  function classifyLoss(loss, missedMate) {
    if (missedMate) return 'blunder';
    if (loss <= 25) return 'best';
    if (loss <= 80) return 'good';
    if (loss <= 175) return 'inaccuracy';
    if (loss <= 320) return 'mistake';
    return 'blunder';
  }

  function chAnalyzeGame(history, opts) {
    opts = opts || {};
    const depth = opts.depth || (history.length > 44 ? 1 : 2);
    const playerMoves = history.filter(h => h.turn === 'w');
    if (!playerMoves.length) {
      return {
        accuracy: 100,
        counts: { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 },
        items: [],
        improvements: [],
        bestHighlight: null,
        tips: [
          'Control the center early with your e4 and d4 pawns.',
          'Develop Knights and Bishops before moving your Queen too early.',
          'Castle early to keep your King safe behind pawns.'
        ]
      };
    }

    const counts = { best: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
    const items = [];
    let accSum = 0;
    let hangCount = 0, missedCap = 0, earlyQ = 0, castled = false, centerCtr = 0;

    for (let i = 0; i < playerMoves.length; i++) {
      const h = playerMoves[i];
      const st = makeState(h.fenBefore);
      const res = searchBest(st, depth);
      const playedEntry = res.ranked.find(x => x.move.from === h.move.from && x.move.to === h.move.to && (x.move.promo || null) === (h.move.promo || null));
      const bestScore = res.bestScore != null ? res.bestScore : 0;
      const playedScore = playedEntry ? playedEntry.score : bestScore;
      const missedMate = bestScore > MATE - 200 && playedScore < MATE - 200;
      const rawLoss = Math.max(0, Math.min(2000, bestScore - playedScore));
      const bestMv = res.bestMove || h.move;
      const bestSan = formatSAN(st, bestMv);
      const label = (h.move.from === bestMv.from && h.move.to === bestMv.to && (h.move.promo || null) === (bestMv.promo || null))
        ? 'best'
        : classifyLoss(rawLoss, missedMate);
      counts[label]++;

      const moveAcc = label === 'best' ? 100 : Math.max(0, Math.min(100, Math.round(100 * Math.exp(-rawLoss / 260))));
      accSum += moveAcc;

      if (h.move.castle) castled = true;
      const tr = Math.floor(h.move.to / 8), tc = h.move.to % 8;
      if ((tr === 3 || tr === 4) && (tc === 2 || tc === 3 || tc === 4 || tc === 5) && st.full <= 8) centerCtr++;
      if (h.move.p === 'wQ' && st.full <= 6) earlyQ++;
      if (bestMv.cap && !h.move.cap && rawLoss >= 120) missedCap++;
      if (hangingPieceAfter(st, h.move, applyMove(st, h.move))) hangCount++;

      const reason = buildCoachReason(st, h.move, h.san, bestMv, bestSan, rawLoss, label);
      items.push({
        plyIndex: h.plyIndex,
        moveNo: h.moveNo,
        fenBefore: h.fenBefore,
        played: h.move,
        playedSan: h.san,
        playedDesc: describeMove(st, h.move, h.san),
        best: bestMv,
        bestSan,
        bestDesc: describeMove(st, bestMv, bestSan),
        loss: rawLoss,
        label,
        moveAcc,
        reason,
        bestScore,
        playedScore
      });
    }

    const accuracy = Math.round(accSum / playerMoves.length);
    const improvements = items
      .filter(x => x.label === 'blunder' || x.label === 'mistake' || x.label === 'inaccuracy')
      .sort((a, b) => b.loss - a.loss)
      .slice(0, 5);

    const bestCandidates = items.filter(x => x.label === 'best');
    const bestHighlight = bestCandidates.sort((a, b) => {
      const aw = (a.playedSan.endsWith('#') ? 1000 : 0) + (a.played.cap ? VAL[a.played.cap[1]] : 0) + (a.played.castle ? 220 : 0) + (a.playedSan.endsWith('+') ? 140 : 0);
      const bw = (b.playedSan.endsWith('#') ? 1000 : 0) + (b.played.cap ? VAL[b.played.cap[1]] : 0) + (b.played.castle ? 220 : 0) + (b.playedSan.endsWith('+') ? 140 : 0);
      return bw - aw;
    })[0] || items[0];

    const tips = [];
    if (hangCount > 0) tips.push('Before moving, pause 2 seconds and ask: "Is this piece defended, and can my opponent take it?"');
    if (missedCap > 0) tips.push('Scan for captures and checks every turn — free pieces can win the whole game!');
    if (!castled && playerMoves.length >= 6) tips.push('Try to castle by move 8 so your King stays safe behind pawns while your Rook enters the game.');
    if (earlyQ > 0) tips.push('Save your Queen for later! Bring out Knights and Bishops first so they cannot be chased around.');
    if (centerCtr < 2) tips.push('Fight for the four center squares (d4, e4, d5, e5) — pieces in the center control more of the board.');
    const fallbacks = [
      'Watch your opponent’s last move and ask what square or piece it just attacked.',
      'Connect your Rooks after castling so they can protect each other on the back rank.',
      'In the endgame, bring your King up the board — it becomes a strong fighting piece!'
    ];
    for (const f of fallbacks) if (tips.length < 3) tips.push(f);

    return { accuracy, counts, items, improvements, bestHighlight, tips: tips.slice(0, 3) };
  }

  /* ---------- custom Staunton SVG pieces ---------- */
  const CH_SVG = {
    wK: `<svg viewBox="0 0 45 45"><g fill="#fbf7ee" stroke="#2f2923" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#f3e8d2"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none"/></g></svg>`,
    wQ: `<svg viewBox="0 0 45 45"><g fill="#fbf7ee" stroke="#2f2923" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2" fill="#e8c36a"/><circle cx="14" cy="9" r="2.2" fill="#e8c36a"/><circle cx="22.5" cy="7.5" r="2.4" fill="#e8c36a"/><circle cx="31" cy="9" r="2.2" fill="#e8c36a"/><circle cx="39" cy="12" r="2.2" fill="#e8c36a"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    wR: `<svg viewBox="0 0 45 45"><g fill="#fbf7ee" stroke="#2f2923" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" fill="#f3e8d2"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none"/></g></svg>`,
    wB: `<svg viewBox="0 0 45 45"><g fill="#fbf7ee" stroke="#2f2923" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5" fill="#e8c36a"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none"/></g></svg>`,
    wN: `<svg viewBox="0 0 45 45"><g fill="#fbf7ee" stroke="#2f2923" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="9.5" cy="25.5" r=".8" fill="#2f2923"/><path d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#2f2923"/></g></svg>`,
    wP: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fbf7ee" stroke="#2f2923" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    bK: `<svg viewBox="0 0 45 45"><g fill="#2b2520" stroke="#181410" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke="#e5be5e" stroke-width="2"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="#d9bd78" stroke-width="1.2"/></g></svg>`,
    bQ: `<svg viewBox="0 0 45 45"><g fill="#2b2520" stroke="#181410" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2" fill="#e5be5e"/><circle cx="14" cy="9" r="2.2" fill="#e5be5e"/><circle cx="22.5" cy="7.5" r="2.4" fill="#e5be5e"/><circle cx="31" cy="9" r="2.2" fill="#e5be5e"/><circle cx="39" cy="12" r="2.2" fill="#e5be5e"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0" fill="none" stroke="#d9bd78" stroke-width="1.2"/></g></svg>`,
    bR: `<svg viewBox="0 0 45 45"><g fill="#2b2520" stroke="#181410" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z"/><path d="M14 29.5v-13h17v13H14zM14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#d9bd78" stroke-width="1.1"/></g></svg>`,
    bB: `<svg viewBox="0 0 45 45"><g fill="#2b2520" stroke="#181410" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5" fill="#e5be5e"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke="#d9bd78" stroke-width="1.2"/></g></svg>`,
    bN: `<svg viewBox="0 0 45 45"><g fill="#2b2520" stroke="#181410" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/><circle cx="9.5" cy="25.5" r=".9" fill="#e5be5e"/><path d="M14.933 15.75a.5 1.5 30 1 1-.866-.5.5 1.5 30 1 1 .866.5z" fill="#e5be5e"/><path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill="#d9bd78" stroke="none"/></g></svg>`,
    bP: `<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#2b2520" stroke="#181410" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="20.5" cy="12" rx="1.2" ry="1.8" fill="#d9bd78" opacity=".55"/></svg>`
  };

  /* ---------- UI state & themes ---------- */
  const CH_THEMES = {
    walnut: { n: 'Classic Walnut', light: '#f3e5cc', dark: '#a37146', frame: '#4a311e' },
    sage:   { n: 'Royal Sage',     light: '#f1f0e6', dark: '#6d8a64', frame: '#3d4f38' },
    slate:  { n: 'Tournament Slate', light: '#e8eef2', dark: '#5e7a94', frame: '#2d3c4d' }
  };
  const CH_DIFFS = {
    beginner: { n: 'Beginner', e: '🐣', depth: 1, winXP: 50, winCoins: 25, desc: 'Friendly learning bot' },
    friendly: { n: 'Friendly', e: '🦊', depth: 2, winXP: 70, winCoins: 35, desc: 'Balanced challenge' },
    club:     { n: 'Club',     e: '🦅', depth: 3, winXP: 100, winCoins: 50, desc: 'Sharp tactical play' }
  };

  function getSavedTheme() {
    try { const t = localStorage.getItem('lq_ch_theme'); return CH_THEMES[t] ? t : 'walnut'; } catch (e) { return 'walnut'; }
  }
  function getSavedDiff() {
    try { const d = localStorage.getItem('lq_ch_diff'); return CH_DIFFS[d] ? d : 'friendly'; } catch (e) { return 'friendly'; }
  }

  const AI_THINK_MS = 950;
  const AI_PREVIEW_MS = 950;

  let CH = null;
  let aiTimer = null;

  function chCancelAI() {
    if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }
    if (CH) { CH.thinking = false; CH.aiPreview = null; }
  }

  function initGame(diff) {
    chCancelAI();
    CH = {
      state: makeState(),
      history: [],
      sel: null,
      legalFromSel: [],
      lastMove: null,
      aiPreview: null,
      aiLastMove: null,
      aiJustLanded: false,
      diff: diff || getSavedDiff(),
      theme: getSavedTheme(),
      thinking: false,
      promoPending: null,
      hint: null,
      ended: false,
      endReason: '',
      winner: null,
      analysis: null,
      reviewIdx: null,
      rewarded: false,
      rewardMsg: ''
    };
  }

  function arrowSVG(arrows) {
    if (!arrows || !arrows.length) return '';
    const defs = `<defs>
      <marker id="chArrRed" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d97757"/></marker>
      <marker id="chArrGrn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2f9e66"/></marker>
      <marker id="chArrPur" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7c3aed"/></marker>
    </defs>`;
    const lines = arrows.map(a => {
      const fx = (a.from % 8) * 100 + 50, fy = Math.floor(a.from / 8) * 100 + 50;
      const tx = (a.to % 8) * 100 + 50, ty = Math.floor(a.to / 8) * 100 + 50;
      const dx = tx - fx, dy = ty - fy, len = Math.hypot(dx, dy) || 1;
      const ex = tx - (dx / len) * 20, ey = ty - (dy / len) * 20;
      const col = a.kind === 'best' ? '#2f9e66' : a.kind === 'ai' ? '#7c3aed' : '#d97757';
      const mk = a.kind === 'best' ? 'url(#chArrGrn)' : a.kind === 'ai' ? 'url(#chArrPur)' : 'url(#chArrRed)';
      const dash = a.dashed ? ' stroke-dasharray="22 14"' : '';
      return `<line x1="${fx}" y1="${fy}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke="${col}" stroke-width="${a.kind === 'ai' ? 12 : 14}" stroke-linecap="round"${dash} opacity="${a.kind === 'ai' ? '.86' : '.88'}" marker-end="${mk}"/>`;
    }).join('');
    return `<svg class="ch-arrows" viewBox="0 0 800 800" aria-hidden="true">${defs}${lines}</svg>`;
  }

  function capturedData(st) {
    const start = { P: 8, N: 2, B: 2, R: 2, Q: 1 };
    const cnt = { w: { P:0,N:0,B:0,R:0,Q:0 }, b: { P:0,N:0,B:0,R:0,Q:0 } };
    for (let i = 0; i < 64; i++) {
      const p = st.board[i];
      if (p && p[1] !== 'K') cnt[p[0]][p[1]]++;
    }
    const lostW = [], lostB = [];
    let matW = 0, matB = 0;
    ['Q','R','B','N','P'].forEach(t => {
      for (let i = 0; i < Math.max(0, start[t] - cnt.w[t]); i++) lostW.push('w' + t);
      for (let i = 0; i < Math.max(0, start[t] - cnt.b[t]); i++) lostB.push('b' + t);
      matW += cnt.w[t] * VAL[t];
      matB += cnt.b[t] * VAL[t];
    });
    return {
      byWhite: lostB, // black pieces captured by White
      byBlack: lostW, // white pieces captured by Black
      diff: Math.round((matW - matB) / 100)
    };
  }

  function awardChessPoints() {
    if (CH.rewarded) return;
    const playerMoves = CH.history.filter(h => h.turn === 'w').length;
    if (!CH.winner && CH.endReason !== 'stalemate' && CH.endReason !== '50-move draw' && CH.endReason !== 'insufficient material' && CH.endReason !== 'threefold repetition' && playerMoves < 4) {
      CH.rewardMsg = 'Play at least 4 moves to earn XP and coins!';
      return;
    }
    CH.rewarded = true;
    const d = CH_DIFFS[CH.diff] || CH_DIFFS.friendly;
    let xp = 20, coins = 10, title = 'Great chess game! ♟️';
    const isWin = CH.winner === 'w';
    const isDraw = CH.winner === null && ['stalemate','50-move draw','insufficient material','threefold repetition'].includes(CH.endReason);
    if (isWin) {
      xp = d.winXP;
      coins = d.winCoins;
      title = `Checkmate! You beat ${d.n}! 👑`;
    } else if (isDraw) {
      xp = 35;
      coins = 18;
      title = 'A hard-fought draw! 🤝';
    }
    if (typeof S !== 'undefined' && S) {
      S.xp = (S.xp || 0) + xp;
      S.coins = (S.coins || 0) + coins;
      if (typeof bankLog === 'function' && coins > 0) bankLog(coins, 'chess', isWin ? `Won chess vs ${d.n}` : isDraw ? `Drew chess vs ${d.n}` : `Played chess vs ${d.n}`);
      (S.hist = S.hist || []).push({
        t: Date.now(),
        m: 'chess',
        r: isWin ? 1 : 0,
        n: 1,
        diff: CH.diff,
        acc: CH.analysis ? CH.analysis.accuracy : null,
        res: isWin ? 'win' : isDraw ? 'draw' : 'played'
      });
      if (typeof save === 'function') save();
      if (typeof cloudSync === 'function') cloudSync();
      if (typeof logResult === 'function') logResult('chess', isWin ? 1 : 0, 1);
      if (typeof uSyncCoins === 'function') uSyncCoins();
      if (typeof sfx === 'function') sfx(isWin ? 'win' : 'catch');
      if (typeof rewardPop === 'function') {
        rewardPop(title, `+${xp} XP · +${coins} 🪙 coins earned!`);
      }
    }
    CH.rewardMsg = `Earned +${xp} XP and +${coins} 🪙 coins!`;
  }

  function finishGame(statusObj, forcedLabel) {
    chCancelAI();
    CH.ended = true;
    CH.thinking = false;
    CH.sel = null;
    CH.legalFromSel = [];
    CH.hint = null;
    CH.winner = statusObj ? statusObj.winner : null;
    CH.endReason = forcedLabel || (statusObj ? statusObj.type : 'review');
    CH.analysis = chAnalyzeGame(CH.history);
    awardChessPoints();
    chRender();
  }

  function scheduleAIMove() {
    chCancelAI();
    if (!CH || CH.ended || CH.state.turn !== 'b') return;
    CH.thinking = true;
    CH.aiPreview = null;
    chRender();
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (!CH || CH.ended || CH.state.turn !== 'b') return;
      const cfg = CH_DIFFS[CH.diff] || CH_DIFFS.friendly;
      const res = searchBest(CH.state, cfg.depth, {
        beginner: CH.diff === 'beginner',
        friendly: CH.diff === 'friendly'
      });
      if (!res.move) {
        CH.thinking = false;
        finishGame(gameStatus(CH.state));
        return;
      }
      const movingPiece = CH.state.board[res.move.from];
      const san = formatSAN(CH.state, res.move);
      CH.aiPreview = {
        from: res.move.from,
        to: res.move.to,
        piece: movingPiece,
        pieceName: movingPiece ? PNAME[movingPiece[1]] : 'piece',
        san,
        cap: res.move.cap || null
      };
      chRender();
      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (!CH || CH.ended || CH.state.turn !== 'b') return;
        CH.thinking = false;
        CH.aiPreview = null;
        executeMove(res.move, true);
      }, AI_PREVIEW_MS);
    }, AI_THINK_MS);
  }

  function executeMove(mv, isAI) {
    const fenBefore = toFEN(CH.state);
    const san = formatSAN(CH.state, mv);
    const desc = describeMove(CH.state, mv, san);
    const next = applyMoveTrack(CH.state, mv);
    CH.history.push({
      plyIndex: CH.history.length,
      moveNo: CH.state.full,
      turn: CH.state.turn,
      move: mv,
      san,
      desc,
      fenBefore,
      fenAfter: toFEN(next)
    });
    CH.state = next;
    CH.lastMove = { from: mv.from, to: mv.to, by: isAI ? 'b' : 'w' };
    if (isAI) {
      CH.aiLastMove = {
        from: mv.from,
        to: mv.to,
        piece: mv.p,
        pieceName: mv.p ? PNAME[mv.p[1]] : 'piece',
        san,
        cap: mv.cap || null
      };
      CH.aiJustLanded = true;
    } else {
      CH.aiLastMove = null;
      CH.aiJustLanded = false;
    }
    CH.sel = null;
    CH.legalFromSel = [];
    CH.hint = null;
    CH.reviewIdx = null;
    if (typeof sfx === 'function') sfx(mv.cap ? 'catch' : 'hop');

    const st = gameStatus(CH.state);
    if (st.over) {
      finishGame(st);
      return;
    }
    if (!isAI && CH.state.turn === 'b') {
      scheduleAIMove();
    } else {
      chRender();
    }
  }

  /* ---------- public UI handlers ---------- */
  function chess() {
    if (!CH) initGame();
    if (!CH.ended && CH.state.turn === 'b' && !aiTimer) {
      scheduleAIMove();
      return;
    }
    chRender();
  }

  function chNew(diff) {
    if (diff && CH_DIFFS[diff]) {
      try { localStorage.setItem('lq_ch_diff', diff); } catch (e) {}
    }
    initGame(diff || (CH && CH.diff) || getSavedDiff());
    chRender();
  }

  function chDiff(diff) {
    if (!CH_DIFFS[diff]) return;
    try { localStorage.setItem('lq_ch_diff', diff); } catch (e) {}
    CH.diff = diff;
    if (CH.history.length === 0) chRender();
    else chNew(diff);
  }

  function chTheme(t) {
    if (!CH_THEMES[t]) return;
    try { localStorage.setItem('lq_ch_theme', t); } catch (e) {}
    CH.theme = t;
    chRender();
  }

  function chClick(sq) {
    if (!CH || CH.ended || CH.thinking || CH.promoPending) return;
    if (CH.state.turn !== 'w') return;

    const match = CH.legalFromSel.filter(m => m.to === sq);
    if (match.length) {
      if (match.some(m => m.promo)) {
        CH.promoPending = { from: CH.sel, to: sq, moves: match };
        chRender();
        return;
      }
      executeMove(match[0], false);
      return;
    }

    const p = CH.state.board[sq];
    if (p && p[0] === 'w') {
      if (CH.sel === sq) { CH.sel = null; CH.legalFromSel = []; }
      else {
        CH.sel = sq;
        CH.legalFromSel = legalMoves(CH.state, false).filter(m => m.from === sq);
      }
      chRender();
    } else {
      CH.sel = null;
      CH.legalFromSel = [];
      chRender();
    }
  }

  function chPromote(piece) {
    if (!CH || !CH.promoPending) return;
    const mv = CH.promoPending.moves.find(m => m.promo === piece) || CH.promoPending.moves[0];
    CH.promoPending = null;
    executeMove(mv, false);
  }

  function chHint() {
    if (!CH || CH.ended || CH.thinking || CH.state.turn !== 'w') return;
    const res = searchBest(CH.state, 2);
    if (res.bestMove) {
      CH.hint = { from: res.bestMove.from, to: res.bestMove.to, san: formatSAN(CH.state, res.bestMove) };
      chRender();
    }
  }

  function chUndo() {
    if (!CH || CH.ended || CH.thinking) return;
    if (!CH.history.length) return;
    // Undo back to player's turn (remove AI reply + player move)
    let pops = 1;
    if (CH.history.length >= 2 && CH.history[CH.history.length - 1].turn === 'b') pops = 2;
    const targetIdx = Math.max(0, CH.history.length - pops);
    const prevFen = targetIdx === 0 ? null : CH.history[targetIdx - 1].fenAfter;
    CH.history = CH.history.slice(0, targetIdx);
    CH.state = makeState(prevFen);
    CH.lastMove = targetIdx > 0
      ? { from: CH.history[targetIdx - 1].move.from, to: CH.history[targetIdx - 1].move.to, by: CH.history[targetIdx - 1].turn }
      : null;
    CH.aiPreview = null;
    CH.aiLastMove = (CH.lastMove && CH.lastMove.by === 'b')
      ? {
          from: CH.history[targetIdx - 1].move.from,
          to: CH.history[targetIdx - 1].move.to,
          piece: CH.history[targetIdx - 1].move.p,
          pieceName: CH.history[targetIdx - 1].move.p ? PNAME[CH.history[targetIdx - 1].move.p[1]] : 'piece',
          san: CH.history[targetIdx - 1].san
        }
      : null;
    CH.aiJustLanded = false;
    CH.sel = null;
    CH.legalFromSel = [];
    CH.hint = null;
    CH.reviewIdx = null;
    chRender();
  }

  function chEndReview() {
    if (!CH || CH.ended) return;
    if (CH.history.filter(h => h.turn === 'w').length < 2) {
      if (typeof toast === 'function') toast('Play at least 2 moves to get your Game Improvement Summary!');
      return;
    }
    chCancelAI();
    finishGame({ winner: null, type: 'ended' }, 'ended');
  }

  function chReviewMove(idx) {
    if (!CH || !CH.analysis) return;
    CH.reviewIdx = idx;
    chRender();
    const wrap = document.querySelector('.ch-board-wrap');
    if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function chClearReview() {
    if (!CH) return;
    CH.reviewIdx = null;
    chRender();
  }

  const LABEL_META = {
    best:       { e: '🌟', n: 'Best',       cls: 'best' },
    good:       { e: '✅', n: 'Good',       cls: 'good' },
    inaccuracy: { e: '⚠️', n: 'Inaccuracy', cls: 'inacc' },
    mistake:    { e: '❗', n: 'Mistake',    cls: 'mist' },
    blunder:    { e: '💥', n: 'Blunder',    cls: 'blund' }
  };

  function summaryHTML() {
    const a = CH.analysis;
    if (!a) return '';
    const isWin = CH.winner === 'w';
    const isLoss = CH.winner === 'b';
    const headline = isWin ? '👑 Victory! Checkmate!' : isLoss ? '💪 Great Battle! Check out how to beat them next time' : CH.endReason === 'ended' ? '📋 Game Improvement Summary' : '🤝 Game Drawn — Well Played!';
    const badgeCol = a.accuracy >= 80 ? 'strong' : a.accuracy >= 60 ? 'ok' : 'weak';
    const cards = a.improvements.length
      ? a.improvements.map(it => {
          const lm = LABEL_META[it.label];
          const active = CH.reviewIdx === it.plyIndex ? ' active' : '';
          return `<div class="ch-imp ${lm.cls}${active}">
            <div class="ch-imp-head">
              <span class="ch-badge ${lm.cls}">${lm.e} ${lm.n}</span>
              <b>Move ${it.moveNo}</b>
              <button class="btn ghost ch-show-btn" onclick="chReviewMove(${it.plyIndex})">👀 Show on board</button>
            </div>
            <div class="ch-imp-pair">
              <div class="ch-mv played"><small>Your move</small><b>${it.playedSan}</b><span>${it.playedDesc}</span></div>
              <div class="ch-mv best"><small>Best move</small><b>${it.bestSan}</b><span>${it.bestDesc}</span></div>
            </div>
            <p class="ch-reason">💡 ${it.reason}</p>
          </div>`;
        }).join('')
      : `<div class="ch-imp best"><p>🌟 <b>Incredible game!</b> You didn't make any major mistakes. Try bumping up the difficulty to test your skills!</p></div>`;

    const starMove = a.bestHighlight
      ? `<div class="ch-star"><b>🌟 Best move of the game:</b> Move ${a.bestHighlight.moveNo} — <b>${a.bestHighlight.playedSan}</b> <small>(${a.bestHighlight.playedDesc})</small> <button class="btn ghost ch-show-btn" onclick="chReviewMove(${a.bestHighlight.plyIndex})">👀 See it</button></div>`
      : '';

    return `<section class="card ch-summary" aria-label="Game Improvement Summary">
      <div class="ch-sum-top">
        <div>
          <p class="eyebrow">Post-Game Coaching</p>
          <h3>${headline}</h3>
          ${CH.rewardMsg ? `<p class="ch-reward-pill">${CH.rewardMsg}</p>` : ''}
        </div>
        <div class="ch-acc ${badgeCol}" aria-label="Accuracy ${a.accuracy} percent">
          <b>${a.accuracy}%</b>
          <small>Accuracy</small>
        </div>
      </div>
      <div class="ch-counts">
        <span class="ch-pill best">🌟 ${a.counts.best} Best</span>
        <span class="ch-pill good">✅ ${a.counts.good} Good</span>
        <span class="ch-pill inacc">⚠️ ${a.counts.inaccuracy} Inaccuracy</span>
        <span class="ch-pill mist">❗ ${a.counts.mistake} Mistake</span>
        <span class="ch-pill blund">💥 ${a.counts.blunder} Blunder</span>
      </div>
      ${starMove}
      <h4 style="margin:14px 0 8px">Where you can improve</h4>
      <div class="ch-imp-list">${cards}</div>
      <div class="ch-tips">
        <h4>🎯 Tips for your next game</h4>
        <ul>${a.tips.map(t => `<li>${t}</li>`).join('')}</ul>
      </div>
      <div class="row" style="margin-top:14px">
        <button class="btn" onclick="chNew()">🔄 Play Again</button>
        ${CH.reviewIdx != null ? `<button class="btn ghost" onclick="chClearReview()">Back to final board</button>` : ''}
      </div>
    </section>`;
  }

  function chRender() {
    const appEl = document.getElementById('app');
    if (!appEl || !CH) return;

    const th = CH_THEMES[CH.theme] || CH_THEMES.walnut;
    const revItem = CH.reviewIdx != null && CH.analysis
      ? CH.analysis.items.find(x => x.plyIndex === CH.reviewIdx)
      : null;

    const dispState = revItem ? makeState(revItem.fenBefore) : CH.state;
    const stInfo = gameStatus(dispState);
    const kingCheckSq = stInfo.inCheck ? findKing(dispState.board, dispState.turn) : -1;
    const cap = capturedData(dispState);

    const arrows = [];
    if (revItem) {
      arrows.push({ from: revItem.played.from, to: revItem.played.to, kind: 'played' });
      if (revItem.best.from !== revItem.played.from || revItem.best.to !== revItem.played.to) {
        arrows.push({ from: revItem.best.from, to: revItem.best.to, kind: 'best' });
      }
    } else if (CH.aiPreview) {
      arrows.push({ from: CH.aiPreview.from, to: CH.aiPreview.to, kind: 'ai', dashed: true });
    } else if (CH.hint) {
      arrows.push({ from: CH.hint.from, to: CH.hint.to, kind: 'best' });
    } else if (CH.aiLastMove) {
      arrows.push({ from: CH.aiLastMove.from, to: CH.aiLastMove.to, kind: 'ai' });
    }

    const aiLandAnim = !revItem && CH.aiJustLanded && CH.aiLastMove ? CH.aiLastMove.to : -1;
    CH.aiJustLanded = false;

    const legalTargets = new Set(CH.legalFromSel.map(m => m.to));
    let squaresHTML = '';
    for (let i = 0; i < 64; i++) {
      const r = Math.floor(i / 8), c = i % 8;
      const isLight = (r + c) % 2 === 0;
      const p = dispState.board[i];
      const cls = ['ch-sq', isLight ? 'l' : 'd'];
      if (!revItem && CH.sel === i) cls.push('sel');
      if (!revItem && CH.aiPreview) {
        if (CH.aiPreview.from === i) cls.push('ai-pick');
        else if (CH.aiPreview.to === i) cls.push('ai-target');
      } else if (!revItem && CH.aiLastMove && (CH.aiLastMove.from === i || CH.aiLastMove.to === i)) {
        cls.push(CH.aiLastMove.from === i ? 'ai-from' : 'ai-to');
      } else if (!revItem && CH.lastMove && CH.lastMove.by !== 'b' && (CH.lastMove.from === i || CH.lastMove.to === i)) {
        cls.push('last');
      }
      if (kingCheckSq === i) cls.push('chk');
      const isLegal = !revItem && legalTargets.has(i);
      const sqBg = isLight ? th.light : th.dark;
      const pcCls = i === aiLandAnim ? 'ch-pc ai-land' : 'ch-pc';
      squaresHTML += `<button type="button" class="${cls.join(' ')}" style="background:${sqBg}" onclick="chClick(${i})" aria-label="${sqName(i)}${p ? ', ' + (p[0]==='w'?'White ':'Black ') + PNAME[p[1]] : ''}">
        ${c === 0 ? `<span class="ch-coord-r" style="color:${isLight?th.dark:th.light}">${RANKS[r]}</span>` : ''}
        ${r === 7 ? `<span class="ch-coord-f" style="color:${isLight?th.dark:th.light}">${FILES[c]}</span>` : ''}
        ${p ? `<span class="${pcCls}">${CH_SVG[p]}</span>` : ''}
        ${isLegal ? `<span class="${p ? 'ch-ring' : 'ch-dot'}" aria-hidden="true"></span>` : ''}
      </button>`;
    }

    // Move history pairs
    const moveRows = [];
    for (let i = 0; i < CH.history.length; i += 2) {
      const w = CH.history[i], b = CH.history[i + 1];
      moveRows.push(`<div class="ch-mrow"><span class="ch-mno">${w.moveNo}.</span><span class="ch-msan">${w.san}</span><span class="ch-msan">${b ? b.san : ''}</span></div>`);
    }

    const botName = `${CH_DIFFS[CH.diff].e} ${CH_DIFFS[CH.diff].n} Bot`;
    const statusText = revItem
      ? `🔍 Reviewing Move ${revItem.moveNo}: <span style="color:#d97757">Your move ${revItem.playedSan}</span> vs <span style="color:#2f9e66">Best ${revItem.bestSan}</span>`
      : CH.ended
        ? (CH.winner === 'w' ? '👑 Checkmate — You Won!' : CH.winner === 'b' ? 'Checkmate — Good game!' : CH.endReason === 'ended' ? 'Game finished — Review below!' : 'Draw — ' + CH.endReason)
        : CH.aiPreview
          ? `<span class="ch-ai-pill"></span> ${botName} is moving its <b>${CH.aiPreview.pieceName}</b> from <b>${sqName(CH.aiPreview.from)}</b> to <b>${sqName(CH.aiPreview.to)}</b>…`
          : CH.thinking
            ? `${CH_DIFFS[CH.diff].e} Thinking…`
            : stInfo.inCheck
              ? '⚠️ You are in Check! Protect your King.'
              : CH.hint
                ? `💡 Hint: Try <b>${CH.hint.san}</b> (green arrow)`
                : CH.aiLastMove
                  ? `<span class="ch-ai-pill"></span> Bot moved <b>${CH.aiLastMove.pieceName}</b> to <b>${sqName(CH.aiLastMove.to)}</b>${CH.aiLastMove.cap ? ' (capture!)' : ''} · Your turn`
                  : 'Your turn (White)';

    const promoOverlay = CH.promoPending
      ? `<div class="ch-promo-bg"><div class="ch-promo"><b>Promote your Pawn!</b><div class="ch-promo-row">${['Q','R','B','N'].map(t => `<button class="ch-promo-btn" onclick="chPromote('${t}')" aria-label="Promote to ${PNAME[t]}">${CH_SVG['w'+t]}<small>${PNAME[t]}</small></button>`).join('')}</div></div></div>`
      : '';

    appEl.innerHTML = `<div class="row between" style="margin-bottom:10px">
      <button class="btn ghost" onclick="back()">← Back</button>
      <h2 style="margin:0">♟️ Grand Chess</h2>
      <span class="pill coin">Win: +${CH_DIFFS[CH.diff].winXP} XP · +${CH_DIFFS[CH.diff].winCoins} 🪙</span>
    </div>
    <div class="ch-controls card">
      <div class="ch-ctrl-grp">
        <small>Opponent</small>
        <div class="vseg" role="group" aria-label="Difficulty">${Object.entries(CH_DIFFS).map(([k, v]) => `<button type="button" aria-pressed="${CH.diff===k}" onclick="chDiff('${k}')">${v.e} ${v.n}</button>`).join('')}</div>
      </div>
      <div class="ch-ctrl-grp">
        <small>Board Style</small>
        <div class="vseg" role="group" aria-label="Board theme">${Object.entries(CH_THEMES).map(([k, v]) => `<button type="button" aria-pressed="${CH.theme===k}" onclick="chTheme('${k}')">${v.n.split(' ')[1]}</button>`).join('')}</div>
      </div>
    </div>

    <div class="ch-layout">
      <div class="ch-stage">
        <div class="ch-tray">
          <div class="ch-tray-who"><span class="ch-av">${CH_DIFFS[CH.diff].e}</span><b>${CH_DIFFS[CH.diff].n} Bot</b></div>
          <div class="ch-caps">${cap.byBlack.map(p => `<span class="ch-cap">${CH_SVG[p]}</span>`).join('')}${cap.diff < 0 ? `<span class="ch-mat">+${-cap.diff}</span>` : ''}</div>
        </div>
        <div class="ch-board-wrap" style="--ch-frame:${th.frame}">
          <div class="ch-board-in">
            <div class="ch-grid" role="grid" aria-label="Chessboard">${squaresHTML}</div>
            ${arrowSVG(arrows)}
            ${promoOverlay}
          </div>
        </div>
        <div class="ch-tray">
          <div class="ch-tray-who"><span class="ch-av">${typeof avImgHTML === 'function' ? avImgHTML((typeof S !== 'undefined' && S.av) || '🦊', 'av-top', 'port') : ((typeof S !== 'undefined' && S.av) || '🦊')}</span><b>${(typeof S !== 'undefined' && S.name) || 'You'}</b></div>
          <div class="ch-caps">${cap.byWhite.map(p => `<span class="ch-cap">${CH_SVG[p]}</span>`).join('')}${cap.diff > 0 ? `<span class="ch-mat">+${cap.diff}</span>` : ''}</div>
        </div>
        <div class="ch-status" role="status">${statusText}</div>
        <div class="row center ch-btns">
          ${CH.ended ? `<button class="btn" onclick="chNew()">🔄 New Game</button>${CH.reviewIdx != null ? `<button class="btn ghost" onclick="chClearReview()">Back to final board</button>` : ''}` : `
            <button class="btn teal" onclick="chHint()" ${CH.thinking?'disabled':''}>💡 Hint</button>
            <button class="btn ghost" onclick="chUndo()" ${(!CH.history.length||CH.thinking)?'disabled':''}>↩️ Take back</button>
            <button class="btn alt" onclick="chEndReview()" ${CH.thinking?'disabled':''}>🏁 End & Review</button>
            <button class="btn ghost" onclick="chNew()">🔄 New</button>
          `}
        </div>
      </div>

      <aside class="ch-side">
        <div class="card ch-moves-card">
          <div class="row between"><h3 style="margin:0">Moves</h3><small>${CH.history.length} plies</small></div>
          <div class="ch-moves">${moveRows.length ? moveRows.join('') : '<small style="opacity:.7">Tap a White piece to start playing!</small>'}</div>
        </div>
        <div class="card ch-legend">
          <small><b>Move colors</b><br><span class="ch-key you"></span> Your last move<br><span class="ch-key bot"></span> Computer’s move</small>
          <hr style="border:0;border-top:1px solid var(--line);margin:8px 0">
          <small><b>Scoring</b><br>Play a game (4+ moves): <b>+20 XP · +10 🪙</b><br>Draw: <b>+35 XP · +18 🪙</b><br>Win (${CH_DIFFS[CH.diff].n}): <b>+${CH_DIFFS[CH.diff].winXP} XP · +${CH_DIFFS[CH.diff].winCoins} 🪙</b></small>
        </div>
      </aside>
    </div>
    ${CH.ended ? summaryHTML() : ''}`;
  }

  /* ---------- exports ---------- */
  const ENGINE = {
    makeState, toFEN, legalMoves, applyMove, applyMoveTrack,
    gameStatus, inCheck, formatSAN, describeMove,
    evaluate, searchBest, chAnalyzeGame, sqName, sqIdx
  };

  root.CH_ENGINE = ENGINE;
  root.chess = chess;
  root.chNew = chNew;
  root.chDiff = chDiff;
  root.chTheme = chTheme;
  root.chClick = chClick;
  root.chPromote = chPromote;
  root.chHint = chHint;
  root.chUndo = chUndo;
  root.chEndReview = chEndReview;
  root.chReviewMove = chReviewMove;
  root.chClearReview = chClearReview;
  root.chCancelAI = chCancelAI;
  root.chAnalyzeGame = chAnalyzeGame;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ENGINE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
