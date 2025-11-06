import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Save,
  RotateCcw,
  RotateCw,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Crown,
  Flag,
  Swords,
  Shield,
  Clock,
  RefreshCw,
  Settings,
  Download,
  Upload,
  Eye,
  EyeOff,
  Layers,
  Palette,
  Zap,
  Map,
  List,
  Play,
  Pause,
  StopCircle,
  Share2,
  Copy,
  CirclePlus,
  History,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import {
  THEMES,
  makeTheme,
  initialState,
  applyAndClock,
  allLegal,
  findKing,
  inCheck,
  toFEN,
  serialize,
  deserialize,
  resetGame,
  setTheme,
  toggle,
  setSetting,
  fmtClock,
  rankFileLabels,
  PIECE_UNI,
  GREEK_GLYPH,
  GREEK,
  greekName,
  uni,
  glyph,
  squareColor,
  coords,
  overlayHint,
  pickMove,
  needPromotion,
  setPromotion,
  applyMove,
  lastMoveSquares,
  simpleEval,
  advantageString,
  suggest,
  heatMap,
  coordsIndex,
  parseUci,
  withMove,
  exportPGN,
  importPGN,
  exportPNG,
  cloneBoard,
  randTheme,
  resetClocks,
  setInc,
  setBase,
  stringifyResult,
  shareable,
  fromShare,
  dragState,
  canDrag,
  mouseToSquare,
  gridAt,
  svgArrow,
  shade,
  hot,
  mark,
  mvNotation,
  pips,
} from "./greek-chess-engine";
const useKey = (k, cb) => {
  useEffect(() => {
    const f = (e) => {
      if (e.key === k) cb(e);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [k, cb]);
};
const useResize = (cb) => {
  useEffect(() => {
    window.addEventListener("resize", cb);
    return () => window.removeEventListener("resize", cb);
  }, [cb]);
};
const Bead = ({ v, active }) => (
  <div
    className={`h-1.5 w-1.5 rounded-full ${
      active ? "bg-white" : "bg-black/50"
    }`}
  />
);
const ColorDot = ({ c }) => (
  <div className="h-3 w-3 rounded-full" style={{ background: c }} />
);
const PaneHeader = ({ icon: Icon, label, extra }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4" />
      <span className="font-medium">{label}</span>
    </div>
    {extra}
  </div>
);
export default function GreekChessApp() {
  const [state, setState] = useState(() => {
    const s = initialState();
    s.settings.theme = randTheme();
    return s;
  });
  const [dark, setDark] = useState(true);
  const [drag, setDrag] = useState(dragState());
  const [promo, setPromo] = useState(null);
  const [hover, setHover] = useState(null);
  const [sel, setSel] = useState(null);
  const [nav, setNav] = useState(null);
  const [share, setShare] = useState("");
  const [importText, setImportText] = useState("");
  const [hotSquares, setHotSquares] = useState(null);
  const [boardRef, setBoardRef] = useState(null);
  const [preview, setPreview] = useState(null);
  const [sound, setSound] = useState(true);
  const [ghost, setGhost] = useState(null);
  const theme = useMemo(
    () => makeTheme(state.settings.theme),
    [state.settings.theme]
  );
  const legal = useMemo(() => {
    if (!sel) return [];
    return allLegal(state.board, state.active, state).filter(
      (m) => m.from[0] === sel[0] && m.from[1] === sel[1]
    );
  }, [sel, state]);
  const legalOverlay = useMemo(() => overlayHint(legal), [legal]);
  const lastSquares = useMemo(() => lastMoveSquares(state), [state]);
  const evalScore = useMemo(() => simpleEval(state.board), [state.board]);
  const advantage = useMemo(() => advantageString(evalScore), [evalScore]);
  const hm = useMemo(
    () => heatMap(state.board, state.active),
    [state.board, state.active]
  );
  useEffect(() => {
    const id = setInterval(() => {
      setState((s) => {
        if (!s.clock.running || !s || s.winner || s.res) return s;
        const now = Date.now();
        const d = now - s.clock.last;
        const sc = { ...s.clock, last: now };
        if (s.clock.side === "w") sc.w = Math.max(0, sc.w - d);
        else sc.b = Math.max(0, sc.b - d);
        const nx = { ...s, clock: sc };
        if (sc.w === 0 || sc.b === 0) {
          nx.res = { type: "time", winner: sc.w === 0 ? "b" : "w" };
          nx.clock.running = false;
        }
        return nx;
      });
    }, 100);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    setHotSquares(hm);
  }, [hm]);
  useEffect(() => {
    if (!boardRef) return;
    const onMove = (e) => {
      if (!drag.dragging) return;
      setDrag((d) => ({ ...d, mouse: { x: e.clientX, y: e.clientY } }));
    };
    const up = (e) => {
      if (!drag.dragging) return;
      const rect = boardRef.getBoundingClientRect();
      const sq = mouseToSquare(boardRef, e.clientX, e.clientY);
      if (!sq) {
        setDrag(dragState());
        setGhost(null);
        return;
      }
      const mv = pickMove(state, drag.from, sq);
      if (!mv) {
        setDrag(dragState());
        setGhost(null);
        return;
      }
      if (needPromotion(state, mv.from, mv.to) && !state.settings.autoQueen) {
        setPromo({ from: mv.from, to: mv.to });
        setDrag(dragState());
        setGhost(null);
        return;
      }
      const st0 = Date.now();
      let ns = applyAndClock(state, mv);
      ns = { ...ns, history: [...ns.history, { ...mv, dt: Date.now() - st0 }] };
      setState(ns);
      setDrag(dragState());
      setGhost(null);
    };
    const move = (e) => onMove(e);
    const upF = (e) => up(e);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", upF);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", upF);
    };
  }, [boardRef, drag.dragging, state]);
  const clickSquare = (r, c) => {
    if (state.winner || state.res) return;
    if (sel && sel[0] === r && sel[1] === c) {
      setSel(null);
      return;
    }
    if (sel) {
      const mv = pickMove(state, sel, [r, c]);
      if (mv) {
        if (needPromotion(state, mv.from, mv.to) && !state.settings.autoQueen) {
          setPromo({ from: mv.from, to: mv.to });
          return;
        }
        const st = Date.now();
        let ns = applyAndClock(state, mv);
        ns = {
          ...ns,
          history: [...ns.history, { ...mv, dt: Date.now() - st }],
        };
        setState(ns);
        setSel(null);
        return;
      }
    }
    const p = state.board[r][c];
    if (p && p.c === state.active) {
      setSel([r, c]);
    } else setSel(null);
  };
  const onDragStart = (r, c, e) => {
    const p = state.board[r][c];
    if (!canDrag(state, p)) return;
    const rect = boardRef.getBoundingClientRect();
    setDrag({
      dragging: PIECE_UNI[p.c][p.t],
      from: [r, c],
      mouse: { x: e.clientX, y: e.clientY },
      offset: {
        x: e.clientX - gridAt(rect, r, c).x,
        y: e.clientY - gridAt(rect, r, c).y,
      },
      over: null,
    });
    setGhost({ from: [r, c] });
  };
  const onMouseOver = (r, c) => {
    if (!drag.dragging) return;
    setDrag((d) => ({ ...d, over: [r, c] }));
  };
  const rotate = () =>
    setSettingState("rotateAuto", !state.settings.rotateAuto);
  const setSettingState = (k, v) => setState((s) => setSetting(s, k, v));
  const newGame = () => setState(resetGame(state.clock.w, state.clock.inc));
  const saveJSON = () => {
    const data = serialize(state);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "greek-chess.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const loadJSON = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      const s = deserialize(String(r.result));
      setState(s);
    };
    r.readAsText(f);
  };
  const exportPGNClick = () => {
    const pgn = exportPGN(state, {
      Event: "Greek Chess",
      Site: "Local",
      Date: new Date().toISOString().slice(0, 10),
      White: "White",
      Black: "Black",
    });
    const blob = new Blob([pgn], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "game.pgn";
    a.click();
    URL.revokeObjectURL(url);
  };
  const importPGNClick = () => {
    const s = importPGN(importText);
    setState(s);
  };
  const copyFEN = () => {
    navigator.clipboard.writeText(
      toFEN(state.board, state.active, state.cr, state.ep, state.hm, state.ft)
    );
  };
  const copyShare = () => {
    const str = shareable(state);
    setShare(str);
    navigator.clipboard.writeText(
      location.origin + location.pathname + "#" + str
    );
  };
  const openShare = () => {
    const h = location.hash.replace("#", "");
    if (!h) return;
    const s = fromShare(h);
    setState(s);
  };
  const exportBoardPNG = async () => {
    const el = document.getElementById("board-canvas");
    if (!el) return;
    const data = await exportPNG(el);
    const a = document.createElement("a");
    a.href = data;
    a.download = "board.png";
    a.click();
  };
  const themeId = state.settings.theme;
  const pieceSet = (p) =>
    state.settings.unicode ? PIECE_UNI[p.c][p.t] : GREEK_GLYPH[p.c][p.t];
  const playSuggest = () => {
    const mv = suggest(state);
    if (!mv) return;
    const st = Date.now();
    let ns = applyAndClock(state, mv);
    ns = { ...ns, history: [...ns.history, { ...mv, dt: Date.now() - st }] };
    setState(ns);
  };
  const applyPromo = (t) => {
    if (!promo) return;
    const mv = pickMove(state, promo.from, promo.to);
    if (!mv) return;
    mv.promo = t;
    const st = Date.now();
    let ns = applyAndClock(state, mv);
    ns = { ...ns, history: [...ns.history, { ...mv, dt: Date.now() - st }] };
    setPromo(null);
    setState(ns);
  };
  const cancelPromo = () => setPromo(null);
  const startStop = () =>
    setState((s) => ({
      ...s,
      clock: { ...s.clock, running: !s.clock.running, last: Date.now() },
    }));
  const resetCl = () =>
    setState((s) =>
      resetClocks(
        s,
        s.clock.w + s.clock.b ? s.clock.w : 300000,
        s.clock.inc || 2000
      )
    );
  const incChange = (v) => setState((s) => setInc(s, Math.floor(v)));
  const baseChange = (v) => setState((s) => setBase(s, Math.floor(v)));
  const bgGrad = dark ? theme.bg?.[1] || "#040404" : theme.bg?.[0] || "#fafafa";
  const outline = theme.accent;
  return (
    <div
      className="min-h-screen"
      style={{
        background: dark
          ? `radial-gradient(1200px 1200px at 120% -20%, ${theme.bg[1]} 0%, #000 60%)`
          : `radial-gradient(1200px 1200px at -20% -20%, ${theme.bg[0]} 0%, #fff 60%)`,
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Crown className="h-6 w-6" />
            <h1 className="text-2xl font-bold tracking-tight">
              Ελληνικό Σκάκι
            </h1>
            <Badge variant="outline" className="ml-2">
              2-Player
            </Badge>
            <Badge className="ml-1">Local</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setDark(!dark)}>
              <Sun className={`h-5 w-5 ${dark ? "opacity-20" : ""}`} />
              <Moon className={`h-5 w-5 -ml-3 ${dark ? "" : "opacity-20"}`} />
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Theme</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Select
                        value={themeId}
                        onValueChange={(v) => setState((s) => setTheme(s, v))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {THEMES.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              <div className="flex items-center gap-2">
                                <ColorDot c={t.board.dark} />
                                <span>{t.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setState((s) => setTheme(s, randTheme()))
                        }
                      >
                        <Palette className="h-4 w-4 mr-2" />
                        Randomize
                      </Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Board</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Coordinates</span>
                        <Switch
                          checked={state.settings.coords}
                          onCheckedChange={(v) => setSettingState("coords", v)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Greek Glyphs</span>
                        <Switch
                          checked={state.settings.greek}
                          onCheckedChange={(v) => setSettingState("greek", v)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Unicode Pieces</span>
                        <Switch
                          checked={state.settings.unicode}
                          onCheckedChange={(v) => setSettingState("unicode", v)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Legal Highlights</span>
                        <Switch
                          checked={state.settings.showLegal}
                          onCheckedChange={(v) =>
                            setSettingState("showLegal", v)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Last Move</span>
                        <Switch
                          checked={state.settings.highlightLast}
                          onCheckedChange={(v) =>
                            setSettingState("highlightLast", v)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Shadows</span>
                        <Switch
                          checked={state.settings.shadows}
                          onCheckedChange={(v) => setSettingState("shadows", v)}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Glow</span>
                        <Switch
                          checked={state.settings.glow}
                          onCheckedChange={(v) => setSettingState("glow", v)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Clocks</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4" />
                        <span>Base (ms)</span>
                      </div>
                      <Slider
                        value={[state.clock.w]}
                        onValueChange={([v]) => baseChange(v)}
                        min={60000}
                        max={900000}
                        step={15000}
                      />
                      <div className="flex items-center gap-3">
                        <Sparkles className="h-4 w-4" />
                        <span>Increment (ms)</span>
                      </div>
                      <Slider
                        value={[state.clock.inc]}
                        onValueChange={([v]) => incChange(v)}
                        min={0}
                        max={10000}
                        step={500}
                      />
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={startStop}>
                          {state.clock.running ? (
                            <Pause className="h-4 w-4 mr-1" />
                          ) : (
                            <Play className="h-4 w-4 mr-1" />
                          )}
                          {state.clock.running ? "Pause" : "Start"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={resetCl}>
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Reset
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Persistence</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={saveJSON}>
                          <Save className="h-4 w-4 mr-1" />
                          Save JSON
                        </Button>
                        <label className="inline-flex items-center">
                          <input
                            type="file"
                            className="hidden"
                            onChange={loadJSON}
                          />
                          <Button size="sm" variant="outline">
                            <Upload className="h-4 w-4 mr-1" />
                            Load JSON
                          </Button>
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={exportPGNClick}>
                          <Download className="h-4 w-4 mr-1" />
                          Export PGN
                        </Button>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Upload className="h-4 w-4 mr-1" />
                              Import PGN
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-96">
                            <PaneHeader icon={List} label="PGN" />
                            <Textarea
                              value={importText}
                              onChange={(e) => setImportText(e.target.value)}
                            />
                            <div className="flex justify-end mt-2">
                              <Button size="sm" onClick={importPGNClick}>
                                Import
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={copyFEN}>
                          <Copy className="h-4 w-4 mr-1" />
                          Copy FEN
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={copyShare}
                        >
                          <Share2 className="h-4 w-4 mr-1" />
                          Share
                        </Button>
                        <Button size="sm" variant="outline" onClick={openShare}>
                          Open
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" onClick={newGame}>
              <RotateCcw className="h-4 w-4 mr-2" />
              New
            </Button>
            <Button variant="outline" size="sm" onClick={playSuggest}>
              <Zap className="h-4 w-4 mr-2" />
              Hint
            </Button>
            <Button variant="outline" size="sm" onClick={exportBoardPNG}>
              <Download className="h-4 w-4 mr-2" />
              PNG
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    {state.active === "w" ? "White" : "Black"}
                  </Badge>
                  <Badge variant="outline">{advantage}</Badge>
                  <Badge>{stringifyResult(state)}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        board: cloneBoard(s.board)
                          .map((r) => r.slice().reverse())
                          .reverse(),
                      }))
                    }
                  >
                    <RotateCw className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setState((s) => setTheme(s, randTheme()))}
                  >
                    <Palette className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <div className="relative flex items-center justify-center">
                <div
                  id="board-canvas"
                  ref={setBoardRef}
                  className="relative rounded-xl select-none"
                  style={{
                    width: "min(85vw, 720px)",
                    aspectRatio: "1/1",
                    boxShadow: state.settings.shadows
                      ? `0 40px 120px -20px ${theme.shadow}`
                      : "none",
                    border: `1px solid ${shade(theme.board.dark, 0.6)}`,
                  }}
                >
                  {Array.from({ length: 8 }).map((_, r) => (
                    <div
                      key={r}
                      className="absolute left-0 w-full"
                      style={{ top: `${r * 12.5}%`, height: "12.5%" }}
                    >
                      {Array.from({ length: 8 }).map((_, c) => {
                        const sqColor = squareColor(theme, r, c);
                        const isHL =
                          state.settings.highlightLast &&
                          lastSquares &&
                          ((lastSquares[0][0] === r &&
                            lastSquares[0][1] === c) ||
                            (lastSquares[1][0] === r &&
                              lastSquares[1][1] === c));
                        const isSel = sel && sel[0] === r && sel[1] === c;
                        const showLegal =
                          state.settings.showLegal &&
                          legalOverlay.has(`${r}-${c}`);
                        const heat = hotSquares ? hotSquares[r][c] : 0;
                        return (
                          <div
                            key={c}
                            onMouseDown={(e) => onDragStart(r, c, e)}
                            onMouseOver={() => onMouseOver(r, c)}
                            onClick={() => clickSquare(r, c)}
                            className="absolute"
                            style={{
                              left: `${c * 12.5}%`,
                              width: "12.5%",
                              height: "100%",
                              background: sqColor,
                              outline: isSel
                                ? `3px solid ${outline}`
                                : isHL
                                ? `3px dashed ${shade(outline, 0.6)}`
                                : "none",
                              transition: "outline 120ms linear",
                            }}
                          >
                            {state.settings.coords && r === 7 && (
                              <div className="absolute right-1 bottom-1 text-[10px] opacity-70">
                                {String.fromCharCode(65 + c)}
                              </div>
                            )}
                            {state.settings.coords && c === 0 && (
                              <div className="absolute left-1 top-1 text-[10px] opacity-70">
                                {8 - r}
                              </div>
                            )}
                            {showLegal && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <div
                                  className="h-3 w-3 rounded-full"
                                  style={{ background: outline, opacity: 0.45 }}
                                />
                              </div>
                            )}
                            {heat > 0 && (
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                  background: `radial-gradient(circle at 50% 50%, ${hot(
                                    Math.min(1, heat / 4)
                                  )}33 0%, transparent 60%)`,
                                }}
                              />
                            )}
                            <SquarePiece
                              state={state}
                              r={r}
                              c={c}
                              pieceSet={pieceSet}
                            />
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  <DragPreview drag={drag} piece={drag.dragging} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <Card>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      <span>White</span>
                    </div>
                    <div className="font-mono">{fmtClock(state.clock.w)}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Swords className="h-4 w-4" />
                      <span>Turn</span>
                    </div>
                    <div className="font-semibold">
                      {state.active === "w" ? "White" : "Black"}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 rotate-180" />
                      <span>Black</span>
                    </div>
                    <div className="font-mono">{fmtClock(state.clock.b)}</div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Move List</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-64 p-3">
                  <ol className="text-sm grid grid-cols-2 gap-x-4 gap-y-1">
                    {state.pgn.map((s, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between px-2 py-1 rounded hover:bg-black/5"
                      >
                        <span className="opacity-70">
                          {i % 2 === 0 ? Math.floor(i / 2) + 1 : ""}
                        </span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </ScrollArea>
                <div className="flex items-center justify-between p-3">
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() =>
                        setState(resetGame(state.clock.w, state.clock.inc))
                      }
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          pgn: [],
                          history: [],
                          res: null,
                          winner: null,
                        }))
                      }
                    >
                      <StopCircle className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => copyFEN()}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => copyShare()}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Controls</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        clock: { ...s.clock, side: "w", last: Date.now() },
                      }))
                    }
                  >
                    White Clock
                  </Button>
                  <Button
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        clock: { ...s.clock, side: "b", last: Date.now() },
                      }))
                    }
                  >
                    Black Clock
                  </Button>
                  <Button variant="secondary" onClick={startStop}>
                    {state.clock.running ? "Pause" : "Start"}
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        settings: {
                          ...s.settings,
                          unicode: !s.settings.unicode,
                        },
                      }))
                    }
                  >
                    <Layers className="h-4 w-4 mr-1" />
                    Pieces
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        settings: {
                          ...s.settings,
                          showHeat: !s.settings.showHeat,
                        },
                      }))
                    }
                  >
                    <Map className="h-4 w-4 mr-1" />
                    Heat
                  </Button>
                  <Button variant="outline" onClick={() => rotate()}>
                    <RotateCw className="h-4 w-4 mr-1" />
                    Rotate
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <span>Check</span>
                  <Badge>
                    {inCheck(state.board, state.active, state) ? "Yes" : "No"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Result</span>
                  <Badge variant="outline">{stringifyResult(state)}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span>Eval</span>
                  <Badge>{advantage}</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <AnimatePresence>
          {promo && (
            <motion.div
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-white dark:bg-zinc-900 rounded-xl p-4 w-[300px]"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
              >
                <div className="font-semibold mb-2">Promote</div>
                <div className="grid grid-cols-4 gap-2">
                  {["Q", "R", "B", "N"].map((t) => (
                    <Button key={t} onClick={() => applyPromo(t)}>
                      {t}
                    </Button>
                  ))}
                </div>
                <div className="flex justify-end mt-3">
                  <Button variant="ghost" onClick={cancelPromo}>
                    Cancel
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
function Textarea(props) {
  return (
    <textarea
      {...props}
      className="w-full h-40 border rounded p-2 bg-transparent"
    />
  );
}
function SquarePiece({ state, r, c, pieceSet }) {
  const p = state.board[r][c];
  if (!p || p.ghost) return null;
  return (
    <div className="w-full h-full flex items-center justify-center text-3xl select-none">
      {pieceSet(p)}
    </div>
  );
}
function DragPreview({ drag, piece }) {
  if (!piece || !drag.dragging) return null;
  return (
    <div
      className="pointer-events-none fixed z-[9999]"
      style={{ left: drag.mouse.x - 16, top: drag.mouse.y - 16 }}
    >
      <div className="text-3xl drop-shadow-[0_6px_16px_rgba(0,0,0,0.6)]">
        {piece}
      </div>
    </div>
  );
}
