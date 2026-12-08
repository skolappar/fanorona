/* hopp-motor.js – the board graph and captures of "Världens spel": Alquerque and Fanorona
   share it. A grid of points (5 × 5 or 9 × 5); every point has lines to its orthogonal
   neighbours, and points where row + column is even also have diagonals.

   Alquerque (as played here): 12 stones each. A step goes forward or sideways, never back.
   A capture jumps over an adjacent enemy stone to the empty point behind it, in any direction,
   and must go on while the same stone can jump again. If a capture is possible, a capture
   must be made (any one).

   Fanorona (as played here): 22 stones each, the centre empty. A step goes to an adjacent
   empty point. Approach: the enemy stone on the next point in the same direction is taken,
   with the unbroken line of enemy stones behind it. Withdrawal: the enemy stone just behind
   the starting point is taken, with its line. If both, the player chooses. Captures are
   compulsory; after one the same stone may go on capturing (optional), never in the same
   direction twice in a row and never to a point it has already visited this turn.

   Both: the side that has no stones or no move loses; quietLimit turns without a capture: a draw. */
(function () {
  'use strict';
  var DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function opp(d) { return 7 - d; } /* DIRS is symmetric: index i and 7 - i are opposite */

  function grid(W, H) {
    var N = W * H, points = [], nb = [], lines = [];
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) points.push([c, r]);
    for (var i = 0; i < N; i++) {
      var r0 = Math.floor(i / W), c0 = i % W, row = [];
      for (var d = 0; d < 8; d++) {
        var dr = DIRS[d][0], dc = DIRS[d][1], r1 = r0 + dr, c1 = c0 + dc;
        var diag = dr !== 0 && dc !== 0;
        row.push(r1 >= 0 && r1 < H && c1 >= 0 && c1 < W && (!diag || (r0 + c0) % 2 === 0) ? r1 * W + c1 : -1);
      }
      nb.push(row);
    }
    for (i = 0; i < N; i++) for (d = 4; d < 8; d++) if (nb[i][d] >= 0) lines.push([i, nb[i][d]]);
    /* DIRS 4..7 are (0,1),(1,-1),(1,0),(1,1): each line once */
    return { W: W, H: H, N: N, points: points, nb: nb, lines: lines };
  }

  function count(b, p) { var n = 0; for (var i = 0; i < b.length; i++) if (b[i] === p) n++; return n; }

  function common(g, opt, rules) {
    var QUIET = opt.quietLimit || 40, T = opt.text;
    function result(s) {
      var p = s.turn;
      if (!count(s.board, p)) return { over: true, winner: 3 - p, reason: p === 1 ? T.ljusSlut : T.morkSlut };
      if (!rules.hasMove(s)) return { over: true, winner: 3 - p, reason: p === 1 ? T.ljusFast : T.morkFast };
      if (s.quiet >= QUIET) return { over: true, winner: 0, reason: T.lugnt };
      return { over: false };
    }
    function apply(s, m) {
      var b = s.board.slice(), p = s.turn;
      b[m.from] = 0; b[m.to] = p;
      for (var i = 0; i < m.captured.length; i++) b[m.captured[i]] = 0;
      return { board: b, turn: 3 - p, quiet: m.takes ? 0 : s.quiet + 1, ply: s.ply + 1 };
    }
    function position(light, dark) {
      var b = []; for (var i = 0; i < g.N; i++) b.push(0);
      light.forEach(function (j) { b[j] = 1; });
      dark.forEach(function (j) { b[j] = 2; });
      return { board: b, turn: 1, quiet: 0, ply: 0 };
    }
    return {
      geo: { w: g.W - 1, h: g.H - 1, points: g.points, lines: g.lines, rotateInPortrait: g.W > g.H },
      nb: g.nb, W: g.W, H: g.H,
      result: result, apply: apply, position: position,
      legal: rules.legal, evaluate: rules.evaluate,
      count: function (s, p) { var n = count(s.board, p); return n + ' ' + (n === 1 ? opt.ord.en : opt.ord.flera) + ' kvar'; },
      info: function (s) { return { stones: [0, count(s.board, 1), count(s.board, 2)], quiet: s.quiet }; },
      kind: function (m, k) { return m.kinds[k]; },
      describe: rules.describe, why: rules.why,
      maxDepth: opt.maxDepth || 6, thinkMs: opt.thinkMs || 1000
    };
  }

  /* ------------------------------------------------------------ Alquerque */
  function alquerque(opt) {
    var g = grid(5, 5), nb = g.nb, N = g.N, T = opt.text;
    function fwd(p) { return p === 1 ? -1 : 1; }

    function captures(b, p, out) {
      var o = 3 - p;
      for (var a = 0; a < N; a++) if (b[a] === p) jump(b, p, o, a, a, [a], [[]], ['select'], [], out);
    }
    function jump(b, p, o, from, cur, path, steps, kinds, caps, out) {
      var found = false;
      for (var d = 0; d < 8; d++) {
        var mid = nb[cur][d]; if (mid < 0 || b[mid] !== o) continue;
        var land = nb[mid][d]; if (land < 0 || b[land]) continue;
        found = true;
        b[cur] = 0; b[mid] = 0; b[land] = p;
        jump(b, p, o, from, land, path.concat([land]),
          steps.concat([[{ t: 'move', from: cur, to: land }, { t: 'take', at: mid }]]),
          kinds.concat(['dest']), caps.concat([mid]), out);
        b[land] = 0; b[mid] = o; b[cur] = p;
      }
      if (!found && caps.length) out.push({ path: path, steps: steps, kinds: kinds, from: from, to: cur, captured: caps, takes: caps.length });
    }
    function steps(b, p, out) {
      var f = fwd(p);
      for (var a = 0; a < N; a++) if (b[a] === p) for (var d = 0; d < 8; d++) {
        if (DIRS[d][0] === -f) continue;
        var t = nb[a][d];
        if (t >= 0 && !b[t]) out.push({ path: [a, t], steps: [[], [{ t: 'move', from: a, to: t }]], kinds: ['select', 'dest'], from: a, to: t, captured: [], takes: 0 });
      }
    }
    function legal(s) {
      var out = [], b = s.board.slice();
      captures(b, s.turn, out);
      if (!out.length) steps(b, s.turn, out);
      return out;
    }
    function hasMove(s) {
      var b = s.board, p = s.turn, o = 3 - p, f = fwd(p);
      for (var a = 0; a < N; a++) if (b[a] === p) for (var d = 0; d < 8; d++) {
        var t = nb[a][d]; if (t < 0) continue;
        if (!b[t] && DIRS[d][0] !== -f) return true;
        if (b[t] === o) { var l = nb[t][d]; if (l >= 0 && !b[l]) return true; }
      }
      return false;
    }
    function mobile(b, p) {
      var f = fwd(p), n = 0;
      for (var a = 0; a < N; a++) if (b[a] === p) for (var d = 0; d < 8; d++) {
        var t = nb[a][d]; if (t >= 0 && !b[t] && DIRS[d][0] !== -f) { n++; break; }
      }
      return n;
    }
    function evaluate(s) {
      var p = s.turn, o = 3 - p, b = s.board;
      var mat = count(b, p) - count(b, o);
      /* a stone that can be jumped next move is in danger: count the side to move's threats */
      var threat = 0;
      for (var a = 0; a < N; a++) if (b[a] === p) for (var d = 0; d < 8; d++) {
        var mid = nb[a][d]; if (mid < 0 || b[mid] !== o) continue;
        var l = nb[mid][d]; if (l >= 0 && !b[l]) { threat++; }
      }
      return mat * 100 + Math.min(threat, 2) * 20 + (mobile(b, p) - mobile(b, o)) * 4;
    }
    function describe(s, prefix, cands) {
      var k = prefix.length, mustJump = cands.length && cands[0].takes > 0;
      if (k === 0) return mustJump ? T.maste : T.valj;
      if (k === 1) return mustJump ? T.hoppaVart : T.stegVart;
      return T.hoppaIgen;
    }
    function why(s, at, prefix, disp) {
      var p = s.turn, k = prefix.length, ms = legal(s), mustJump = ms.length && ms[0].takes > 0;
      if (k === 0) {
        if (disp[at] === 3 - p) return T.inteDin;
        if (disp[at] === p) return mustJump ? T.masteAnnan : T.fast;
        return T.valjForst;
      }
      if (mustJump) return T.hoppaOver;
      var a = prefix[0];
      for (var d = 0; d < 8; d++) if (nb[a][d] === at && DIRS[d][0] === -fwd(p)) return T.bakat;
      return T.ettSteg;
    }
    var E = common(g, opt, { legal: legal, hasMove: hasMove, evaluate: evaluate, describe: describe, why: why });
    E.initial = function () {
      var b = [];
      for (var i = 0; i < N; i++) {
        var r = Math.floor(i / 5), c = i % 5;
        b.push(r < 2 || (r === 2 && c < 2) ? 2 : (r > 2 || (r === 2 && c > 2) ? 1 : 0));
      }
      return { board: b, turn: 1, quiet: 0, ply: 0 };
    };
    return E;
  }

  /* ------------------------------------------------------------ Fanorona */
  function fanorona(opt) {
    var g = grid(9, 5), nb = g.nb, N = g.N, T = opt.text;

    function line(b, start, d, o) {
      var out = [], x = start;
      while (x >= 0 && b[x] === o) { out.push(x); x = nb[x][d]; }
      return out;
    }
    function anyCapture(b, p) {
      var o = 3 - p;
      for (var a = 0; a < N; a++) if (b[a] === p) for (var d = 0; d < 8; d++) {
        var t = nb[a][d]; if (t < 0 || b[t]) continue;
        var c = nb[t][d]; if (c >= 0 && b[c] === o) return true;
        var w = nb[a][opp(d)]; if (w >= 0 && b[w] === o) return true;
      }
      return false;
    }
    function chain(b, p, o, from, cur, visited, lastDir, path, steps, kinds, caps, hows, out) {
      for (var d = 0; d < 8; d++) {
        if (d === lastDir) continue;
        var t = nb[cur][d]; if (t < 0 || b[t] || visited[t]) continue;
        var c = nb[t][d], w = nb[cur][opp(d)];
        var A = c >= 0 && b[c] === o ? line(b, c, d, o) : null;
        var Wl = w >= 0 && b[w] === o ? line(b, w, opp(d), o) : null;
        if (!A && !Wl) continue;
        var both = A && Wl, opts = [];
        if (A) opts.push(['a', A, c]);
        if (Wl) opts.push(['w', Wl, w]);
        for (var k = 0; k < opts.length; k++) {
          var how = opts[k][0], taken = opts[k][1];
          var mv = { t: 'move', from: cur, to: t }, tk = taken.map(function (x) { return { t: 'take', at: x }; });
          var np, ns, nk;
          if (both) {
            np = path.concat([t, opts[k][2]]); ns = steps.concat([[mv], tk]); nk = kinds.concat(['dest', 'choose']);
          } else {
            np = path.concat([t]); ns = steps.concat([[mv].concat(tk)]); nk = kinds.concat(['dest']);
          }
          var nc = caps.concat(taken), nh = hows.concat([how]);
          out.push({ path: np, steps: ns, kinds: nk, from: from, to: t, captured: nc, takes: nc.length, hows: nh, choice: both || kinds.indexOf('choose') >= 0 });
          b[cur] = 0; b[t] = p; for (var x = 0; x < taken.length; x++) b[taken[x]] = 0;
          visited[t] = true;
          chain(b, p, o, from, t, visited, d, np, ns, nk, nc, nh, out);
          visited[t] = false;
          for (x = 0; x < taken.length; x++) b[taken[x]] = o; b[t] = 0; b[cur] = p;
        }
      }
    }
    function legal(s) {
      var b = s.board.slice(), p = s.turn, o = 3 - p, out = [], a, d;
      if (anyCapture(b, p)) {
        for (a = 0; a < N; a++) if (b[a] === p) {
          var vis = {}; vis[a] = true;
          chain(b, p, o, a, a, vis, -1, [a], [[]], ['select'], [], [], out);
        }
        return out;
      }
      for (a = 0; a < N; a++) if (b[a] === p) for (d = 0; d < 8; d++) {
        var t = nb[a][d];
        if (t >= 0 && !b[t]) out.push({ path: [a, t], steps: [[], [{ t: 'move', from: a, to: t }]], kinds: ['select', 'dest'], from: a, to: t, captured: [], takes: 0, hows: [] });
      }
      return out;
    }
    function hasMove(s) {
      var b = s.board, p = s.turn;
      for (var a = 0; a < N; a++) if (b[a] === p) for (var d = 0; d < 8; d++) { var t = nb[a][d]; if (t >= 0 && !b[t]) return true; }
      return false;
    }
    /* material, a capture ready to make, and in the endgame: the side ahead hunts (comes
       closer to the enemy stones), the side behind keeps away */
    function evaluate(s) {
      var p = s.turn, o = 3 - p, b = s.board;
      var np = count(b, p), no = count(b, o), mat = np - no;
      var mine = anyCapture(b, p) ? 1 : 0;
      return mat * 100 + mine * 30 + (mat && np + no <= 14 ? hunt(b, mat > 0 ? p : o, mat > 0 ? o : p) * (mat > 0 ? 1 : -1) : 0);
    }
    function hunt(b, a, d) {
      var sum = 0, n = 0;
      for (var i = 0; i < N; i++) if (b[i] === a) {
        var best = 99, ri = Math.floor(i / 9), ci = i % 9;
        for (var j = 0; j < N; j++) if (b[j] === d) {
          var dist = Math.max(Math.abs(Math.floor(j / 9) - ri), Math.abs(j % 9 - ci));
          if (dist < best) best = dist;
        }
        sum += best; n++;
      }
      return n ? -sum / n * 6 : 0;
    }
    function describe(s, prefix, cands) {
      var k = prefix.length;
      if (k === 0) return cands.length && cands[0].takes ? T.maste : T.valj;
      for (var i = 0; i < cands.length; i++) if (cands[i].path.length > k && cands[i].kinds[k] === 'choose') return T.valjRad;
      if (k === 1) return cands.length && cands[0].takes ? T.slaVart : T.stegVart;
      return T.slaIgen;
    }
    function why(s, at, prefix, disp, cands) {
      var p = s.turn, k = prefix.length, mustTake = anyCapture(s.board, p);
      if (k === 0) {
        if (disp[at] === 3 - p) return T.inteDin;
        if (disp[at] === p) return mustTake ? T.masteAnnan : T.fast;
        return T.valjForst;
      }
      if (disp[at] === 3 - p) return T.valjRadFel;
      return mustTake ? T.slaFel : T.ettSteg;
    }
    var E = common(g, opt, { legal: legal, hasMove: hasMove, evaluate: evaluate, describe: describe, why: why });
    E.initial = function () {
      var b = [], mid = [2, 1, 2, 1, 0, 2, 1, 2, 1];
      for (var i = 0; i < N; i++) {
        var r = Math.floor(i / 9), c = i % 9;
        b.push(r < 2 ? 2 : (r > 2 ? 1 : mid[c]));
      }
      return { board: b, turn: 1, quiet: 0, ply: 0 };
    };
    E.anyCapture = anyCapture;
    return E;
  }

  window.HOPP = { alquerque: alquerque, fanorona: fanorona, grid: grid, DIRS: DIRS };
})();
