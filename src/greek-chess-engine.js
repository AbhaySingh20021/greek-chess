export const GREEK = {
  K: "Βασιλιάς",
  Q: "Βασίλισσα",
  R: "Πύργος",
  B: "Αξιωματικός",
  N: "Ίππος",
  P: "Πιόνι",
};
export const PIECE_UNI = {
  w: { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙" },
  b: { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" },
};
export const GREEK_GLYPH = {
  w: { K: "Κ", Q: "Θ", R: "Π", B: "Β", N: "Ν", P: "Α" },
  b: { K: "κ", Q: "θ", R: "π", B: "β", N: "ν", P: "α" },
};
export const DEFAULT_CASTLING = "KQkq";
export const START_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
export const THEMES = [
  {
    id: "aegean",
    name: "Aegean",
    board: { light: "#c7e9fb", dark: "#7aa7ff" },
    bg: ["#eaf8ff", "#e8efff"],
    accent: "#00d0ff",
    piece: "#0b0b14",
    hl: "#30e3ff",
    shadow: "rgba(48,227,255,0.45)",
  },
  {
    id: "olympus",
    name: "Olympus",
    board: { light: "#e9e6df", dark: "#8d8b86" },
    bg: ["#f5f4f1", "#0c0c0d"],
    accent: "#fbbf24",
    piece: "#121212",
    hl: "#ffe08a",
    shadow: "rgba(251,191,36,0.35)",
  },
  {
    id: "apollo",
    name: "Apollo",
    board: { light: "#ffe6b0", dark: "#f59e0b" },
    bg: ["#fff8e7", "#451a03"],
    accent: "#fb7185",
    piece: "#1b1108",
    hl: "#ffb4c1",
    shadow: "rgba(253,164,175,0.4)",
  },
  {
    id: "poseidon",
    name: "Poseidon",
    board: { light: "#b2f5ea", dark: "#059669" },
    bg: ["#e6fffb", "#002a22"],
    accent: "#10b981",
    piece: "#061412",
    hl: "#80ffd8",
    shadow: "rgba(16,185,129,0.4)",
  },
  {
    id: "nyx",
    name: "Nyx",
    board: { light: "#d8dcff", dark: "#6d28d9" },
    bg: ["#eaeaff", "#0b0420"],
    accent: "#a78bfa",
    piece: "#0a0212",
    hl: "#d0baff",
    shadow: "rgba(167,139,250,0.4)",
  },
];
const Z = 8;
const DIRS_K = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const KN = [
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
  [1, 2],
  [1, -2],
  [-1, 2],
  [-1, -2],
];
export const makeEmpty = () =>
  Array.from({ length: Z }, () => Array.from({ length: Z }, () => null));
export const cloneBoard = (b) =>
  b.map((r) => r.map((c) => (c ? { ...c } : null)));
export const inB = (r, c) => r >= 0 && r < Z && c >= 0 && c < Z;
export const other = (c) => (c === "w" ? "b" : "w");
export const alg = (r, c) => String.fromCharCode(97 + c) + (8 - r);
export const fromAlg = (a) => [8 - parseInt(a[1], 10), a.charCodeAt(0) - 97];
export const startBoard = () => {
  const back = ["R", "N", "B", "Q", "K", "B", "N", "R"];
  const b = makeEmpty();
  for (let i = 0; i < Z; i++) {
    b[0][i] = { t: back[i], c: "w", m: false, id: `w${back[i]}${i}` };
    b[1][i] = { t: "P", c: "w", m: false, id: `wP${i}` };
    b[6][i] = { t: "P", c: "b", m: false, id: `bP${i}` };
    b[7][i] = { t: back[i], c: "b", m: false, id: `b${back[i]}${i}` };
  }
  return b;
};
export const parseFEN = (fen) => {
  const [pos, turn, cr, ep, hm, ft] = fen.trim().split(/\s+/);
  const rows = pos.split("/");
  const b = makeEmpty();
  for (let r = 0; r < 8; r++) {
    let c = 0;
    for (const ch of rows[r]) {
      if (/\d/.test(ch)) {
        c += parseInt(ch, 10);
      } else {
        const isW = ch === ch.toUpperCase();
        const t = ch.toUpperCase();
        b[r][c] = {
          t,
          c: isW ? "w" : "b",
          m: false,
          id: `${isW ? "w" : "b"}${t}${r}${c}`,
        };
        c++;
      }
    }
  }
  return {
    board: b,
    active: turn,
    cr: cr === "-" ? "" : cr,
    ep: ep === "-" ? null : ep,
    hm: parseInt(hm || "0", 10),
    ft: parseInt(ft || "1", 10),
  };
};
export const toFEN = (board, active, cr, ep, hm, ft = 1) => {
  const rows = [];
  for (let r = 0; r < Z; r++) {
    let s = "";
    let e = 0;
    for (let c = 0; c < Z; c++) {
      const p = board[r][c];
      if (!p) {
        e++;
        continue;
      }
      if (e) {
        s += e;
        e = 0;
      }
      s += p.c === "w" ? p.t : p.t.toLowerCase();
    }
    if (e) s += e;
    rows.push(s);
  }
  return (
    rows.join("/") +
    " " +
    (active || "w") +
    " " +
    (cr || DEFAULT_CASTLING || "-") +
    " " +
    (ep || "-") +
    " " +
    (hm ?? 0) +
    " " +
    (ft ?? 1)
  );
};
export const findKing = (board, color) => {
  for (let r = 0; r < Z; r++)
    for (let c = 0; c < Z; c++) {
      const p = board[r][c];
      if (p && p.t === "K" && p.c === color) return [r, c];
    }
  return null;
};
const pushLine = (moves, board, r, c, dr, dc, color) => {
  let nr = r + dr,
    nc = c + dc;
  while (inB(nr, nc)) {
    const t = board[nr][nc];
    if (t) {
      if (t.c !== color) moves.push([nr, nc]);
      break;
    }
    moves.push([nr, nc]);
    nr += dr;
    nc += dc;
  }
};
const genPawn = (board, r, c, color, ep) => {
  const dir = color === "w" ? 1 : -1;
  const sr = color === "w" ? 1 : 6;
  const out = [];
  const fr = r + dir;
  if (inB(fr, c) && !board[fr][c]) out.push([fr, c]);
  const fr2 = r + 2 * dir;
  if (r === sr && inB(fr2, c) && !board[fr][c] && !board[fr2][c])
    out.push([fr2, c]);
  for (const dc of [-1, 1]) {
    const cc = c + dc;
    if (!inB(fr, cc)) continue;
    const tgt = board[fr][cc];
    if (tgt && tgt.c !== color) out.push([fr, cc]);
  }
  if (ep) {
    const [er, ec] = fromAlg(ep);
    if (fr === er && Math.abs(ec - c) === 1) out.push([er, ec, "enp"]);
  }
  return out;
};
const genPieceTargets = (board, r, c, p, ep, cr) => {
  if (p.t === "P") return genPawn(board, r, c, p.c, ep);
  if (p.t === "N") {
    const out = [];
    for (const [dr, dc] of KN) {
      const nr = r + dr,
        nc = c + dc;
      if (!inB(nr, nc)) continue;
      const t = board[nr][nc];
      if (!t || t.c !== p.c) out.push([nr, nc]);
    }
    return out;
  }
  if (p.t === "B") {
    const out = [];
    pushLine(out, board, r, c, 1, 1, p.c);
    pushLine(out, board, r, c, 1, -1, p.c);
    pushLine(out, board, r, c, -1, 1, p.c);
    pushLine(out, board, r, c, -1, -1, p.c);
    return out;
  }
  if (p.t === "R") {
    const out = [];
    pushLine(out, board, r, c, 1, 0, p.c);
    pushLine(out, board, r, c, -1, 0, p.c);
    pushLine(out, board, r, c, 0, 1, p.c);
    pushLine(out, board, r, c, 0, -1, p.c);
    return out;
  }
  if (p.t === "Q") {
    const out = [];
    for (const [dr, dc] of DIRS_K) pushLine(out, board, r, c, dr, dc, p.c);
    return out;
  }
  if (p.t === "K") {
    const out = [];
    for (const [dr, dc] of DIRS_K) {
      const nr = r + dr,
        nc = c + dc;
      if (!inB(nr, nc)) continue;
      const t = board[nr][nc];
      if (!t || t.c !== p.c) out.push([nr, nc]);
    }
    const row = p.c === "w" ? 0 : 7;
    const allowK = p.c === "w" ? cr.includes("K") : cr.includes("k");
    const allowQ = p.c === "w" ? cr.includes("Q") : cr.includes("q");
    if (r === row && c === 4) {
      if (allowK && !board[row][5] && !board[row][6])
        out.push([row, 6, "castleK"]);
      if (allowQ && !board[row][3] && !board[row][2] && !board[row][1])
        out.push([row, 2, "castleQ"]);
    }
    return out;
  }
  return [];
};
export const isSquareAttacked = (board, r, c, byColor, ep, cr) => {
  for (let i = 0; i < Z; i++)
    for (let j = 0; j < Z; j++) {
      const p = board[i][j];
      if (!p || p.c !== byColor) continue;
      const targets = genPieceTargets(board, i, j, p, ep, cr);
      for (const t of targets) {
        if (t[0] === r && t[1] === c) {
          if (p.t === "P") {
            const dir = byColor === "w" ? 1 : -1;
            const ok = t[0] === i + dir && Math.abs(t[1] - j) === 1;
            if (ok) return true;
          } else return true;
        }
      }
    }
  return false;
};
export const makeMove = (board, move, state) => {
  const nb = cloneBoard(board);
  const { from, to, promo } = move;
  const f = nb[from[0]][from[1]];
  let cap = null;
  let ep = null;
  let cr = state.cr;
  let hm = state.hm;
  let ft = state.ft;
  let castle = null;
  if (move.enp) {
    const dir = f.c === "w" ? 1 : -1;
    cap = nb[to[0] - dir][to[1]];
    nb[to[0] - dir][to[1]] = null;
  }
  if (move.castle === "K") {
    nb[to[0]][5] = nb[to[0]][7];
    nb[to[0]][7] = null;
    nb[to[0]][5].m = true;
    castle = { rf: [to[0], 7], rt: [to[0], 5] };
  } else if (move.castle === "Q") {
    nb[to[0]][3] = nb[to[0]][0];
    nb[to[0]][0] = null;
    nb[to[0]][3].m = true;
    castle = { rf: [to[0], 0], rt: [to[0], 3] };
  }
  cap = cap || nb[to[0]][to[1]];
  nb[to[0]][to[1]] = f;
  nb[from[0]][from[1]] = null;
  nb[to[0]][to[1]].m = true;
  if (f.t === "P") {
    hm = 0;
    if (Math.abs(to[0] - from[0]) === 2) ep = alg((to[0] + from[0]) / 2, to[1]);
    if (promo) nb[to[0]][to[1]].t = promo;
  } else hm = cap ? 0 : hm + 1;
  if (f.t === "K") {
    cr =
      f.c === "w"
        ? cr.replace("K", "").replace("Q", "")
        : cr.replace("k", "").replace("q", "");
  }
  if (f.t === "R") {
    if (from[0] === 0 && from[1] === 0) cr = cr.replace("Q", "");
    if (from[0] === 0 && from[1] === 7) cr = cr.replace("K", "");
    if (from[0] === 7 && from[1] === 0) cr = cr.replace("q", "");
    if (from[0] === 7 && from[1] === 7) cr = cr.replace("k", "");
  }
  if (cap && cap.t === "R") {
    if (to[0] === 0 && to[1] === 0) cr = cr.replace("Q", "");
    if (to[0] === 0 && to[1] === 7) cr = cr.replace("K", "");
    if (to[0] === 7 && to[1] === 0) cr = cr.replace("q", "");
    if (to[0] === 7 && to[1] === 7) cr = cr.replace("k", "");
  }
  return { board: nb, cap, ep, cr, hm, ft, castle };
};
export const legalMovesFor = (board, r, c, state) => {
  const p = board[r][c];
  if (!p) return [];
  const raw = genPieceTargets(board, r, c, p, state.ep, state.cr);
  const out = [];
  for (const t of raw) {
    const mv = { from: [r, c], to: [t[0], t[1]] };
    if (t[2] === "enp") mv.enp = true;
    if (t[2] === "castleK") mv.castle = "K";
    if (t[2] === "castleQ") mv.castle = "Q";
    if (p.t === "P" && (t[0] === 7 || t[0] === 0)) mv.promo = "Q";
    const tmp = makeMove(board, mv, state).board;
    const k = findKing(tmp, p.c);
    if (!isSquareAttacked(tmp, k[0], k[1], other(p.c), null, state.cr))
      out.push(mv);
  }
  return out;
};
export const allLegal = (board, color, state) => {
  const m = [];
  for (let r = 0; r < Z; r++)
    for (let c = 0; c < Z; c++) {
      const p = board[r][c];
      if (!p || p.c !== color) continue;
      const ms = legalMovesFor(board, r, c, state);
      for (const mv of ms) m.push(mv);
    }
  return m;
};
export const inCheck = (board, color, state) => {
  const k = findKing(board, color);
  if (!k) return false;
  return isSquareAttacked(board, k[0], k[1], other(color), state.ep, state.cr);
};
export const result = (board, color, state) => {
  const m = allLegal(board, color, state);
  if (m.length) return null;
  if (inCheck(board, color, state))
    return { type: "checkmate", winner: other(color) };
  return { type: "stalemate" };
};
export const toSAN = (board, move, state) => {
  const p = board[move.from[0]][move.from[1]];
  if (move.castle === "K") return "O-O";
  if (move.castle === "Q") return "O-O-O";
  const nb = makeMove(board, move, state).board;
  const tgt = board[move.to[0]][move.to[1]];
  const cap = !!tgt || move.enp;
  const promo = move.promo ? "=" + move.promo : "";
  let piece = p.t === "P" ? "" : p.t;
  if (p.t !== "P") {
    const samePs = [];
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        if (
          board[r][c] &&
          board[r][c].c === p.c &&
          board[r][c].t === p.t &&
          !(r === move.from[0] && c === move.from[1])
        ) {
          const cand = legalMovesFor(board, r, c, state);
          if (
            cand.find((m) => m.to[0] === move.to[0] && m.to[1] === move.to[1])
          )
            samePs.push([r, c]);
        }
      }
    if (samePs.length) {
      const needFile = !samePs.find(([r]) => r === move.from[0]);
      const needRank = !samePs.find(([, c]) => c === move.from[1]);
      if (!needFile && !needRank) piece += alg(move.from[0], move.from[1])[0];
      else if (needFile) piece += alg(move.from[0], move.from[1])[0];
      else if (needRank) piece += alg(move.from[0], move.from[1])[1];
    }
  }
  const capS = cap ? "x" : "";
  const fromFile = p.t === "P" && cap ? alg(move.from[0], move.from[1])[0] : "";
  const chk = inCheck(nb, other(p.c), state)
    ? result(nb, other(p.c), state)?.type === "checkmate"
      ? "#"
      : "+"
    : "";
  return piece + fromFile + capS + alg(move.to[0], move.to[1]) + promo + chk;
};
export const initialState = () => ({
  board: startBoard(),
  active: "w",
  cr: DEFAULT_CASTLING,
  ep: null,
  hm: 0,
  ft: 1,
  history: [],
  positions: new Map(),
  pgn: [],
  winner: null,
  res: null,
  clock: {
    w: 300000,
    b: 300000,
    inc: 2000,
    last: Date.now(),
    running: true,
    side: "w",
  },
  settings: {
    theme: "aegean",
    sound: true,
    greek: true,
    coords: true,
    unicode: true,
    moveConfirm: false,
    drag: true,
    shadows: true,
    glow: true,
    boardLabels: true,
    showLegal: true,
    autoQueen: true,
    highlightLast: true,
    rotateAuto: false,
    showEval: false,
    showHeat: false,
  },
});
export const applyMove = (state, move) => {
  if (state.winner) return state;
  const s = {
    ...state,
    history: [...state.history],
    pgn: [...state.pgn],
    positions: new Map(state.positions),
  };
  const { board: nb, cap, ep, cr, hm } = makeMove(s.board, move, s);
  s.board = nb;
  s.ep = ep || null;
  s.cr = cr;
  s.hm = hm;
  s.active = other(s.active);
  if (s.active === "w") s.ft = s.ft + 1;
  const san = toSAN(state.board, move, state);
  s.pgn.push(san);
  const fen = toFEN(nb, s.active, s.cr, s.ep, s.hm, s.ft);
  const key = fen.split(" ").slice(0, 2).join(" ");
  s.positions.set(key, (s.positions.get(key) || 0) + 1);
  if (s.positions.get(key) >= 3) s.res = { type: "repetition" };
  if (s.hm >= 100) s.res = { type: "fifty" };
  const r = result(nb, s.active, s);
  if (r) {
    s.winner = r.winner || null;
    s.res = r;
  }
  return s;
};
export const setPromotion = (state, from, to, promo) => {
  const mv = allLegal(state.board, state.active, state).find(
    (m) =>
      m.from[0] === from[0] &&
      m.from[1] === from[1] &&
      m.to[0] === to[0] &&
      m.to[1] === to[1]
  );
  if (!mv) return state;
  mv.promo = promo;
  return applyMove(state, mv);
};
export const legalAt = (state, r, c) => legalMovesFor(state.board, r, c, state);
export const pickMove = (state, from, to) => {
  const all = allLegal(state.board, state.active, state);
  const mv = all.find(
    (m) =>
      m.from[0] === from[0] &&
      m.from[1] === from[1] &&
      m.to[0] === to[0] &&
      m.to[1] === to[1]
  );
  return mv || null;
};
export const tickClock = (state) => {
  if (!state.clock.running) return state;
  const now = Date.now();
  const d = now - state.clock.last;
  const s = { ...state, clock: { ...state.clock, last: now } };
  const side = state.clock.side;
  if (side === "w") s.clock.w = Math.max(0, state.clock.w - d);
  else s.clock.b = Math.max(0, state.clock.b - d);
  if (s.clock.w === 0 || s.clock.b === 0)
    s.res = { type: "time", winner: s.clock.w === 0 ? "b" : "w" };
  return s;
};
export const switchClock = (state) => {
  const s = { ...state, clock: { ...state.clock } };
  const side = state.clock.side;
  const inc = state.clock.inc || 0;
  if (side === "w") s.clock.w = s.clock.w + inc;
  else s.clock.b = s.clock.b + inc;
  s.clock.side = other(side);
  s.clock.last = Date.now();
  return s;
};
export const pauseClock = (state) => ({
  ...state,
  clock: { ...state.clock, running: false },
});
export const resumeClock = (state) => ({
  ...state,
  clock: { ...state.clock, running: true, last: Date.now() },
});
export const resetGame = (time = 300000, inc = 2000) => {
  const s = initialState();
  s.clock.w = time;
  s.clock.b = time;
  s.clock.inc = inc;
  s.clock.last = Date.now();
  return s;
};
export const loadFEN = (fen, time = 300000, inc = 2000) => {
  const p = parseFEN(fen);
  const s = initialState();
  s.board = p.board;
  s.active = p.active;
  s.cr = p.cr;
  s.ep = p.ep;
  s.hm = p.hm;
  s.ft = p.ft;
  s.clock.w = time;
  s.clock.b = time;
  s.clock.inc = inc;
  s.clock.last = Date.now();
  return s;
};
export const serialize = (state) =>
  JSON.stringify({
    fen: toFEN(
      state.board,
      state.active,
      state.cr,
      state.ep,
      state.hm,
      state.ft
    ),
    history: state.pgn,
    settings: state.settings,
    theme: state.settings.theme,
  });
export const deserialize = (json) => {
  try {
    const d = JSON.parse(json);
    const st = loadFEN(d.fen || START_FEN);
    st.pgn = d.history || [];
    st.settings = { ...st.settings, ...(d.settings || {}) };
    return st;
  } catch (e) {
    return resetGame();
  }
};
export const boardHash = (board) => {
  let s = "";
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      s += p ? p.c + p.t : "_";
    }
  return s;
};
export const simpleEval = (board) => {
  const v = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
  let s = 0;
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      s += p.c === "w" ? v[p.t] : -v[p.t];
    }
  return s;
};
export const heatMap = (board, color) => {
  const h = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => 0));
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.c !== color) continue;
      const tg = genPieceTargets(board, r, c, p, null, DEFAULT_CASTLING);
      for (const t of tg) {
        h[t[0]][t[1]] += 1;
      }
    }
  return h;
};
export const sanListToPGN = (sans, meta = {}) => {
  let s = "";
  if (meta.Event) s += `[Event \"${meta.Event}\"]\n`;
  if (meta.Site) s += `[Site \"${meta.Site}\"]\n`;
  if (meta.Date) s += `[Date \"${meta.Date}\"]\n`;
  if (meta.White) s += `[White \"${meta.White}\"]\n`;
  if (meta.Black) s += `[Black \"${meta.Black}\"]\n`;
  s += "\n";
  let i = 1;
  for (let k = 0; k < sans.length; k++) {
    if (k % 2 === 0) s += i++ + ". ";
    s += sans[k] + " ";
  }
  return s.trim();
};
export const coords = Array.from({ length: 8 }, (_, r) =>
  Array.from({ length: 8 }, (_, c) => alg(r, c))
);
export const mirror = (board) => {
  const b = makeEmpty();
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const nr = 7 - r,
        nc = 7 - c;
      b[nr][nc] = { ...p, c: other(p.c) };
    }
  return b;
};
export const rotate = (board) => {
  const b = makeEmpty();
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      b[c][7 - r] = board[r][c] ? { ...board[r][c] } : null;
    }
  return b;
};
export const allMovesSAN = (state) => {
  const ms = allLegal(state.board, state.active, state);
  return ms.map((m) => toSAN(state.board, m, state));
};
export const perft = (state, depth) => {
  if (depth === 0) return 1;
  let n = 0;
  const ms = allLegal(state.board, state.active, state);
  for (const m of ms) {
    const s = applyMove(state, m);
    n += perft(s, depth - 1);
  }
  return n;
};
export const UCI_from_to = (f, t) => alg(f[0], f[1]) + alg(t[0], t[1]);
export const findMoveBySAN = (state, san) => {
  const ms = allLegal(state.board, state.active, state);
  for (const m of ms) {
    if (toSAN(state.board, m, state) === san) return m;
  }
  return null;
};
export const historyFENs = (state) => {
  const arr = [];
  let st = {
    board: cloneBoard(state.board),
    active: state.active,
    cr: state.cr,
    ep: state.ep,
    hm: state.hm,
    ft: state.ft,
  };
  arr.push(toFEN(st.board, st.active, st.cr, st.ep, st.hm, st.ft));
  for (let i = state.history.length - 1; i >= 0; i--) {
    const m = state.history[i];
    st = unapply(st, m);
  }
  return arr;
};
export const unapply = (state, move) => {
  const s = { ...state, board: cloneBoard(state.board) };
  const { from, to, prev, castle, enp } = move;
  const p = s.board[to[0]][to[1]];
  s.board[from[0]][from[1]] = p;
  s.board[to[0]][to[1]] = prev || null;
  if (enp) {
    const dir = p.c === "w" ? 1 : -1;
    s.board[to[0] - dir][to[1]] = { ...enp };
  }
  if (castle === "K") {
    s.board[to[0]][7] = s.board[to[0]][5];
    s.board[to[0]][5] = null;
  }
  s.active = other(s.active);
  return s;
};
export const buildMoveRecord = (state, move) => {
  const prev = cloneBoard(state.board)[move.to[0]][move.to[1]];
  let enp = null;
  if (move.enp) {
    const dir = state.active === "w" ? 1 : -1;
    enp = state.board[move.to[0] - dir][move.to[1]];
  }
  return { ...move, prev, enp };
};
export const pushHistory = (state, rec) => {
  const s = { ...state };
  s.history = [...s.history, rec];
  return s;
};
export const startState = () => {
  const s = initialState();
  return s;
};
export const mouseToSquare = (el, x, y) => {
  const rect = el.getBoundingClientRect();
  const sz = Math.min(rect.width, rect.height);
  const ox = x - rect.left - (rect.width - sz) / 2;
  const oy = y - rect.top - (rect.height - sz) / 2;
  if (ox < 0 || oy < 0 || ox > sz || oy > sz) return null;
  const c = Math.floor(ox / (sz / 8));
  const r = Math.floor(oy / (sz / 8));
  return [r, c];
};
export const castlingBlocked = (board, color, side) => {
  const r = color === "w" ? 0 : 7;
  if (side === "K") return board[r][5] || board[r][6];
  if (side === "Q") return board[r][3] || board[r][2] || board[r][1];
  return true;
};
export const castleThroughCheck = (board, color, side, state) => {
  const r = color === "w" ? 0 : 7;
  const path =
    side === "K"
      ? [
          [r, 4],
          [r, 5],
          [r, 6],
        ]
      : [
          [r, 4],
          [r, 3],
          [r, 2],
        ];
  for (const [pr, pc] of path) {
    if (isSquareAttacked(board, pr, pc, other(color), state.ep, state.cr))
      return true;
  }
  return false;
};
export const needPromotion = (state, from, to) => {
  const p = state.board[from[0]][from[1]];
  return p && p.t === "P" && (to[0] === 0 || to[0] === 7);
};
export const notationMove = (state, from, to, promo) => {
  const mv = pickMove(state, from, to);
  if (!mv) return null;
  if (promo) mv.promo = promo;
  return toSAN(state.board, mv, state);
};
export const canClaimFifty = (state) => state.hm >= 100;
export const repetitionCount = (state) => {
  const fen = toFEN(
    state.board,
    state.active,
    state.cr,
    state.ep,
    state.hm,
    state.ft
  );
  const key = fen.split(" ").slice(0, 2).join(" ");
  return state.positions.get(key) || 0;
};
export const applyAndClock = (state, move) => {
  let s = state;
  if (state.clock.running) {
    s = tickClock(s);
  }
  const mv = pickMove(s, move.from, move.to);
  if (!mv) return state;
  if (needPromotion(s, mv.from, mv.to) && !mv.promo && s.settings.autoQueen)
    mv.promo = "Q";
  s = applyMove(s, mv);
  s = switchClock(s);
  return s;
};
export const flipActive = (state) => ({
  ...state,
  active: other(state.active),
});
export const isMate = (state) => state.res?.type === "checkmate";
export const isDraw = (state) => state.res && state.res.type !== "checkmate";
export const resetClocks = (state, time = 300000, inc = 2000) => ({
  ...state,
  clock: {
    w: time,
    b: time,
    inc,
    last: Date.now(),
    running: false,
    side: state.active,
  },
});
export const setInc = (state, inc) => ({
  ...state,
  clock: { ...state.clock, inc },
});
export const setBase = (state, time) => ({
  ...state,
  clock: { ...state.clock, w: time, b: time },
});
export const setTheme = (state, id) => ({
  ...state,
  settings: { ...state.settings, theme: id },
});
export const toggle = (state, k) => ({
  ...state,
  settings: { ...state.settings, [k]: !state.settings[k] },
});
export const setSetting = (state, k, v) => ({
  ...state,
  settings: { ...state.settings, [k]: v },
});
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const randTheme = () =>
  THEMES[Math.floor(Math.random() * THEMES.length)].id;
export const rankFileLabels = {
  files: ["a", "b", "c", "d", "e", "f", "g", "h"],
  ranks: ["8", "7", "6", "5", "4", "3", "2", "1"],
};
export const playable = (state) => !state.winner && !state.res;
export const stringifyResult = (state) => {
  if (!state.res) return "*";
  if (state.res.type === "checkmate")
    return state.res.winner === "w" ? "1-0" : "0-1";
  if (state.res.type === "stalemate") return "1/2-1/2";
  if (state.res.type === "repetition") return "1/2-1/2";
  if (state.res.type === "fifty") return "1/2-1/2";
  if (state.res.type === "time")
    return state.res.winner === "w" ? "1-0" : "0-1";
  return "*";
};
export const exportPNG = async (canvas) => {
  return canvas.toDataURL("image/png");
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const idPiece = (p) => (p ? `${p.c}${p.t}` : "");
export const ghostMove = (state, from, to) => {
  const mv = pickMove(state, from, to);
  if (!mv) return state;
  const s = { ...state };
  s.board = makeGhost(state.board, mv);
  return s;
};
const makeGhost = (board, mv) => {
  const b = cloneBoard(board);
  const f = b[mv.from[0]][mv.from[1]];
  b[mv.to[0]][mv.to[1]] = { ...f, ghost: true };
  b[mv.from[0]][mv.from[1]] = null;
  return b;
};
export const clearGhost = (board) =>
  board.map((r) => r.map((p) => (p ? { ...p, ghost: false } : null)));
export const approxMobility = (state, color) =>
  allLegal(state.board, color, state).length;
export const advantageString = (evalScore) =>
  evalScore > 0
    ? `+${(evalScore / 100).toFixed(2)}`
    : evalScore < 0
    ? `${(evalScore / 100).toFixed(2)}`
    : "0.00";
export const moveKey = (m) =>
  `${m.from[0]}${m.from[1]}-${m.to[0]}${m.to[1]}${m.promo || ""}`;
export const bookOpenings = [
  ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5"],
  ["d2d4", "d7d5", "c2c4", "e7e6"],
  ["c2c4", "e7e5", "b1c3", "b8c6", "g2g3"],
];
export const suggest = (state) => {
  const legal = allLegal(state.board, state.active, state);
  if (!legal.length) return null;
  const e = legal
    .map((m) => {
      const s = applyMove(state, m);
      return [simpleEval(s.board) + (Math.random() * 10 - 5), m];
    })
    .sort((a, b) => b[0] - a[0])[0];
  return e ? e[1] : legal[0];
};
export const squaresBetween = (a, b) => {
  const [r1, c1] = a,
    [r2, c2] = b;
  const dr = Math.sign(r2 - r1),
    dc = Math.sign(c2 - c1);
  const path = [];
  let r = r1 + dr,
    c = c1 + dc;
  while (r !== r2 || c !== c2) {
    path.push([r, c]);
    r += dr;
    c += dc;
  }
  return path;
};
export const lastMove = (state) =>
  state.history[state.history.length - 1] || null;
export const lastMoveSquares = (state) => {
  const lm = lastMove(state);
  return lm ? [lm.from, lm.to] : null;
};
export const quickMove = (s, uci) => {
  const from = [8 - parseInt(uci[1], 10), uci.charCodeAt(0) - 97];
  const to = [8 - parseInt(uci[3], 10), uci.charCodeAt(2) - 97];
  const mv = pickMove(s, from, to);
  return mv ? applyAndClock(s, { from, to }) : s;
};
export const listMoves = (s) =>
  allLegal(s.board, s.active, s).map((m) => UCI_from_to(m.from, m.to));
export const stateFromPGN = (pgn) => {
  const s = resetGame();
  const sans = pgn
    .trim()
    .replace(/\d+\./g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  let cur = s;
  for (const san of sans) {
    const m = findMoveBySAN(cur, san);
    if (!m) break;
    cur = applyAndClock(cur, m);
  }
  return cur;
};
export const zfill = (n, w) => String(n).padStart(w, "0");
export const fmtClock = (ms) => {
  ms = Math.max(0, ms);
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${zfill(r, 2)}`;
};
export const isDarkSquare = (r, c) => (r + c) % 2 === 1;
export const greekName = (p) => GREEK[p.t];
export const uni = (p) => PIECE_UNI[p.c][p.t];
export const glyph = (p) => GREEK_GLYPH[p.c][p.t];
export const squares = Array.from({ length: 64 }, (_, i) => [
  Math.floor(i / 8),
  i % 8,
]);
export const parseUci = (u) => {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) return null;
  const from = [8 - parseInt(u[1], 10), u.charCodeAt(0) - 97];
  const to = [8 - parseInt(u[3], 10), u.charCodeAt(2) - 97];
  const promo = u[4] ? u[4].toUpperCase() : undefined;
  return { from, to, promo };
};
export const auralMove = (state, move) => {
  const p = state.board[move.from[0]][move.from[1]];
  const san = toSAN(state.board, move, state);
  return `${p.c === "w" ? "Λευκά" : "Μαύρα"} ${san}`;
};
export const makeTheme = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
export const overlayHint = (moves) => {
  const m = new Set();
  for (const mv of moves) m.add(`${mv.to[0]}-${mv.to[1]}`);
  return m;
};
export const delta = (a, b) => [b[0] - a[0], b[1] - a[1]];
export const sameSq = (a, b) => a[0] === b[0] && a[1] === b[1];
export const within = (p, rect) =>
  p.x >= rect.x &&
  p.x <= rect.x + rect.w &&
  p.y >= rect.y &&
  p.y <= rect.y + rect.h;
export const keyEvtToMove = (state, e) => {
  const k = e.key.toLowerCase();
  const map = { w: -1, s: 1, a: -1, d: 1 };
  return map[k] || 0;
};
export const coordsIndex = (sq) => sq[0] * 8 + sq[1];
export const serializeSettings = (s) => JSON.stringify(s.settings);
export const mergeSettings = (s, json) => {
  try {
    return { ...s, settings: { ...s.settings, ...JSON.parse(json) } };
  } catch {
    return s;
  }
};
export const playableSide = (s) => s.active;
export const scoreBar = (s) => clamp(0.5 + simpleEval(s.board) / 2000, -0, 1);
export const uid = () => Math.random().toString(36).slice(2);
export const ts = () => Date.now();
export const moveDuration = (a, b) => b - a;
export const perfTrackStart = (state) => ({ ...state, perfStart: Date.now() });
export const perfTrackStop = (state) => ({
  ...state,
  perfTook: Date.now() - (state.perfStart || Date.now()),
});
export const hintArrow = (from, to) => ({ from, to, id: uid() });
export const mvSort = (state, moves) => {
  return [...moves].sort((a, b) => {
    const ca = state.board[a.to[0]][a.to[1]] ? 1 : 0;
    const cb = state.board[b.to[0]][b.to[1]] ? 1 : 0;
    return cb - ca;
  });
};
export const openers = () => shuffle(bookOpenings)[0] || [];
export const tryBook = (state) => {
  const seq = openers();
  let s = state;
  for (const u of seq) {
    const mv = parseUci(u);
    if (!mv) break;
    const m = pickMove(s, mv.from, mv.to);
    if (!m) break;
    s = applyAndClock(s, m);
  }
  return s;
};
export const offboard = (sq) => !inB(sq[0], sq[1]);
export const edges = [
  [0, 0],
  [0, 7],
  [7, 0],
  [7, 7],
];
export const circle = (cx, cy, r) => {
  const pts = [];
  for (let i = 0; i < 32; i++) {
    const t = (i / 32) * 2 * Math.PI;
    pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]);
  }
  return pts;
};
export const diag = (sq) => {
  const arr = [];
  for (let d = -7; d <= 7; d++) {
    const r = sq[0] + d,
      c = sq[1] + d;
    if (inB(r, c)) arr.push([r, c]);
  }
  return arr;
};
export const antiDiag = (sq) => {
  const arr = [];
  for (let d = -7; d <= 7; d++) {
    const r = sq[0] + d,
      c = sq[1] - d;
    if (inB(r, c)) arr.push([r, c]);
  }
  return arr;
};
export const files = (f) => Array.from({ length: 8 }, (_, i) => [i, f]);
export const ranks = (r) => Array.from({ length: 8 }, (_, i) => [r, i]);
export const between = (a, b) => {
  const [dr, dc] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  const out = [];
  let r = a[0] + dr,
    c = a[1] + dc;
  while (r !== b[0] || c !== b[1]) {
    out.push([r, c]);
    r += dr;
    c += dc;
  }
  return out;
};
export const obstruction = (board, a, b) =>
  between(a, b).find(([r, c]) => board[r][c]);
export const quickSAN = (state, u) => {
  const m = parseUci(u);
  if (!m) return null;
  const mv = pickMove(state, m.from, m.to);
  if (!mv) return null;
  if (m.promo) mv.promo = m.promo;
  return toSAN(state.board, mv, state);
};
export const withMove = (state, u) => {
  const m = parseUci(u);
  if (!m) return state;
  return applyAndClock(state, m);
};
export const snap = (x, grid) => Math.round(x / grid) * grid;
export const posEq = (a, b) => a.x === b.x && a.y === b.y;
export const shrink = (arr, n) => arr.slice(0, Math.max(0, arr.length - n));
export const expandMS = (t) => ({
  ms: t,
  s: Math.floor(t / 1000),
  m: Math.floor(t / 60000),
});
export const labelGreek = (p) =>
  `${p.c === "w" ? "Λευκό" : "Μαύρο"} ${GREEK[p.t]}`;
export const labelLatin = (p) => `${p.c === "w" ? "White" : "Black"} ${p.t}`;
export const shareable = (state) =>
  btoa(unescape(encodeURIComponent(serialize(state))));
export const fromShare = (s) => {
  try {
    return deserialize(decodeURIComponent(escape(atob(s))));
  } catch {
    return resetGame();
  }
};
export const snapToSquare = (rect, x, y) => {
  const sz = Math.min(rect.width, rect.height);
  const cell = sz / 8;
  const col = Math.max(
    0,
    Math.min(7, Math.floor((x - rect.left - (rect.width - sz) / 2) / cell))
  );
  const row = Math.max(
    0,
    Math.min(7, Math.floor((y - rect.top - (rect.height - sz) / 2) / cell))
  );
  return [row, col];
};
export const elapsed = (state) => {
  const now = Date.now();
  return now - state.clock.last;
};
export const willTimeout = (state) => state.clock[state.clock.side] <= 0;
export const moveListUCI = (state) =>
  state.history.map((m) => UCI_from_to(m.from, m.to));
export const navGo = (state, idx) => {
  let s = resetGame();
  for (let i = 0; i < Math.min(idx, state.history.length); i++) {
    const rec = state.history[i];
    s = applyAndClock(s, rec);
  }
  return s;
};
export const cursor = (state) => state.history.length;
export const bounds = (el) => el.getBoundingClientRect();
export const gridAt = (rect, r, c) => ({
  x: rect.x + rect.width / 2 - rect.height / 2 + ((c + 0.5) * rect.height) / 8,
  y: rect.y + ((r + 0.5) * rect.height) / 8,
});
export const svgArrow = (from, to) => ({
  x1: from.x,
  y1: from.y,
  x2: to.x,
  y2: to.y,
});
export const shade = (c, a) => {
  const n = parseInt(c.slice(1), 16);
  let r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  r = Math.floor(r * a);
  g = Math.floor(g * a);
  b = Math.floor(b * a);
  const v = (r << 16) | (g << 8) | b;
  return `#${v.toString(16).padStart(6, "0")}`;
};
export const hot = (n) => `hsl(${clamp(240 - 240 * n, 0, 240)} 90% 55%)`;
export const sqId = (r, c) => `sq-${r}-${c}`;
export const importPGN = (txt) => {
  const s = resetGame();
  const body = txt.replace(/\[(.*?)\]\s*/g, "").trim();
  const tokens = body.split(/\s+/).filter((t) => !/\d+\./.test(t));
  let cur = s;
  for (const t of tokens) {
    const m = findMoveBySAN(cur, t);
    if (!m) break;
    cur = applyAndClock(cur, m);
  }
  return cur;
};
export const exportPGN = (state, meta = {}) => sanListToPGN(state.pgn, meta);
export const evalBlip = (state) => ({
  eval: simpleEval(state.board),
  mobW: approxMobility(state, "w"),
  mobB: approxMobility(state, "b"),
});
export const noise = (v, amt) => v + (Math.random() * 2 - 1) * amt;
export const dragState = () => ({
  dragging: null,
  from: null,
  mouse: { x: 0, y: 0 },
  offset: { x: 0, y: 0 },
  over: null,
});
export const canDrag = (state, p) =>
  !!p && p.c === state.active && playable(state);
export const pickPromo = (state, from, to) => {
  if (!needPromotion(state, from, to)) return null;
  return state.settings.autoQueen ? "Q" : null;
};
export const colorOf = (state, r, c) => state.board[r][c]?.c || null;
export const typeOf = (state, r, c) => state.board[r][c]?.t || null;
export const allSquares = () => {
  const a = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) a.push([r, c]);
  return a;
};
export const touchMove = (state, from, to) =>
  applyAndClock(state, { from, to });
export const squareColor = (theme, r, c) =>
  isDarkSquare(r, c) ? theme.board.dark : theme.board.light;
export const sqLabel = (r, c) => `${String.fromCharCode(65 + c)}${8 - r}`;
export const mvNotation = (state, m) => toSAN(state.board, m, state);
export const pips = (n) => Array.from({ length: n }, (_, i) => i);
export const parsedPGN = (txt) =>
  txt.split(/\s+/).filter((t) => !/\d+\./.test(t) && t !== "");
export const moveTimes = (state) => state.history.map((h) => h.dt || 0);
export const withMoveTime = (state, dt) => {
  const s = { ...state };
  if (s.history.length)
    s.history[s.history.length - 1] = {
      ...s.history[s.history.length - 1],
      dt,
    };
  return s;
};
export const lastEval = (state) => state.eval || 0;
export const setEval = (state, v) => ({ ...state, eval: v });
export const animPath = (from, to) => {
  const pts = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([lerp(from[0], to[0], t), lerp(from[1], to[1], t)]);
  }
  return pts;
};
export const mark = (r, c) => ({ r, c, id: uid() });
export const marksForMove = (m) => [
  mark(m.from[0], m.from[1]),
  mark(m.to[0], m.to[1]),
];
export const resBanner = (state) => {
  if (!state.res) return "";
  if (state.res.type === "checkmate")
    return state.res.winner === "w" ? "1-0" : "0-1";
  if (state.res.type === "stalemate") return "½-½";
  if (state.res.type === "repetition") return "½-½";
  if (state.res.type === "fifty") return "½-½";
  if (state.res.type === "time")
    return state.res.winner === "w" ? "1-0" : "0-1";
  return "*";
};
export const scrub = (state, idx) => {
  let s = resetGame();
  for (let i = 0; i < idx; i++) {
    const rec = state.history[i];
    s = applyAndClock(s, rec);
  }
  return s;
};
