/* games.jsx: the Games modal (Snake, Snakes & Ladders, Ludo, play-online links). Exports to window.
   All three games are original implementations of traditional / genre games:
   own board layouts, own art, simple computer opponents. Theme colours come from CSS vars. */

const { useState: gS, useEffect: gE, useRef: gR } = React;

const rollDie = () => 1 + Math.floor(Math.random() * 6);
const DIE_FACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* =============================== SNAKE =============================== */

const SN_N = 20;                       // grid cells per side
const SN_START_MS = 140, SN_MIN_MS = 60;

function SnakeGame() {
  const cv = gR(null), st = gR(null), touch = gR(null);
  const [score, setScore] = gS(0);
  const [best, setBest] = gS(() => { try { return +localStorage.getItem('hr_snake_best') || 0; } catch (e) { return 0; } });
  const [status, setStatus] = gS('ready');   // ready | playing | paused | over

  const freeCell = (snake) => {
    for (;;) {
      const c = { x: Math.floor(Math.random() * SN_N), y: Math.floor(Math.random() * SN_N) };
      if (!snake.some((p) => p.x === c.x && p.y === c.y)) return c;
    }
  };
  const reset = () => {
    const snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    st.current = { snake, dir: { x: 1, y: 0 }, queue: [], food: freeCell(snake), ms: SN_START_MS, score: 0 };
    setScore(0);
  };

  const draw = () => {
    const c = cv.current; if (!c || !st.current) return;
    const ctx = c.getContext('2d'), W = c.width, s = W / SN_N, { snake, food } = st.current;
    ctx.fillStyle = cssVar('--bg2'); ctx.fillRect(0, 0, W, W);
    ctx.strokeStyle = cssVar('--line-soft'); ctx.lineWidth = 1;
    for (let i = 1; i < SN_N; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, W); ctx.moveTo(0, i * s); ctx.lineTo(W, i * s); ctx.stroke(); }
    ctx.fillStyle = cssVar('--accent');                               // food
    ctx.beginPath(); ctx.arc((food.x + 0.5) * s, (food.y + 0.5) * s, s * 0.32, 0, Math.PI * 2); ctx.fill();
    const body = cssVar('--green'), ink = cssVar('--ink');
    snake.forEach((p, i) => {                                         // snake: head brighter, tail fades
      ctx.globalAlpha = i === 0 ? 1 : Math.max(0.35, 1 - i / (snake.length + 6));
      ctx.fillStyle = i === 0 ? ink : body;
      const pad = i === 0 ? s * 0.06 : s * 0.12;
      ctx.beginPath(); ctx.roundRect(p.x * s + pad, p.y * s + pad, s - pad * 2, s - pad * 2, s * 0.25); ctx.fill();
    });
    ctx.globalAlpha = 1;
  };

  const step = () => {
    const g = st.current;
    if (g.queue.length) g.dir = g.queue.shift();
    const head = { x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= SN_N || head.y >= SN_N;
    const ate = head.x === g.food.x && head.y === g.food.y;
    const body = ate ? g.snake : g.snake.slice(0, -1);               // the tail moves away unless we grow
    if (hitWall || body.some((p) => p.x === head.x && p.y === head.y)) {
      setStatus('over');
      if (g.score > best) { setBest(g.score); try { localStorage.setItem('hr_snake_best', String(g.score)); } catch (e) {} }
      return false;
    }
    g.snake = [head, ...body];
    if (ate) { g.score += 1; setScore(g.score); g.food = freeCell(g.snake); g.ms = Math.max(SN_MIN_MS, g.ms - 4); }
    draw();
    return true;
  };

  const turn = (x, y) => {
    const g = st.current; if (!g) return;
    const last = g.queue.length ? g.queue[g.queue.length - 1] : g.dir;
    if ((x === -last.x && y === -last.y) || (x === last.x && y === last.y)) return;   // no reversing into yourself
    if (g.queue.length < 3) g.queue.push({ x, y });
    if (status === 'ready') setStatus('playing');
  };

  const startOver = () => { reset(); draw(); setStatus('playing'); };

  // canvas size follows its CSS box (crisp on hi-dpi)
  gE(() => {
    reset();
    const fit = () => { const c = cv.current; if (!c) return; const px = Math.round(c.clientWidth * (window.devicePixelRatio || 1)); c.width = c.height = px; draw(); };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  // game loop
  gE(() => {
    if (status !== 'playing') return;
    let t;
    const tick = () => { if (step()) t = setTimeout(tick, st.current.ms); };
    t = setTimeout(tick, st.current.ms);
    return () => clearTimeout(t);
  }, [status]);

  // keyboard
  gE(() => {
    const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] };
    const onKey = (e) => {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      const k = keys[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (k) { e.preventDefault(); if (status === 'over') return; turn(k[0], k[1]); return; }
      if (e.key === ' ') { e.preventDefault(); if (status === 'playing') setStatus('paused'); else if (status === 'paused') setStatus('playing'); else if (status === 'over') startOver(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, best]);

  // swipe
  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0], dx = t.clientX - touch.current.x, dy = t.clientY - touch.current.y;
    touch.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    if (status === 'over') return;
    Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy));
  };

  return (
    <div className="gm-game">
      <div className="gm-stats mono"><span>score <b>{score}</b></span><span>best <b>{best}</b></span><span className="gm-dim">{status === 'paused' ? 'paused' : 'arrows / WASD / swipe · space pauses'}</span></div>
      <div className="sn-wrap">
        <canvas ref={cv} className="sn-canvas" aria-label="Snake game board" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} />
        {status !== 'playing' && (
          <div className="sn-overlay">
            {status === 'over' && <p className="serif">Game over · {score}</p>}
            {status === 'paused' && <p className="serif">Paused</p>}
            <button type="button" className="md-btn primary" data-autofocus
              onClick={() => (status === 'paused' ? setStatus('playing') : startOver())}>
              {status === 'paused' ? 'Resume' : status === 'over' ? 'Play again' : 'Start'}
            </button>
          </div>
        )}
      </div>
      <div className="sn-pad" aria-label="Direction controls">
        <button type="button" className="md-btn" aria-label="Up" onClick={() => turn(0, -1)}>▲</button>
        <button type="button" className="md-btn" aria-label="Left" onClick={() => turn(-1, 0)}>◀</button>
        <button type="button" className="md-btn" aria-label="Down" onClick={() => turn(0, 1)}>▼</button>
        <button type="button" className="md-btn" aria-label="Right" onClick={() => turn(1, 0)}>▶</button>
      </div>
    </div>
  );
}

/* ========================== SNAKES & LADDERS ========================== */

// Our own layout (start square -> end square).
const SL_LADDERS = { 3: 22, 8: 30, 20: 41, 27: 56, 50: 69, 57: 76, 63: 81, 72: 93 };
const SL_SNAKES = { 17: 4, 33: 12, 46: 25, 54: 34, 66: 45, 78: 59, 89: 68, 97: 79, 99: 80 };
const SL_NAMES = ['You', 'CPU'];

// square n (1..100) -> centre in a 10x10 viewBox; rows snake left/right from the bottom
function slXY(n) {
  if (n < 1) return { x: -0.45, y: 9.5 };            // waiting off the board, left of square 1
  const r = Math.floor((n - 1) / 10), c = (n - 1) % 10;
  return { x: (r % 2 ? 9 - c : c) + 0.5, y: 9 - r + 0.5 };
}

function Ladder({ from, to }) {
  const a = slXY(from), b = slXY(to), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 0.16, ny = (dx / len) * 0.16, rungs = Math.floor(len / 0.45);
  return (
    <g className="sl-ladder">
      <line x1={a.x + nx} y1={a.y + ny} x2={b.x + nx} y2={b.y + ny} />
      <line x1={a.x - nx} y1={a.y - ny} x2={b.x - nx} y2={b.y - ny} />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 0.5) / rungs, x = a.x + dx * t, y = a.y + dy * t;
        return <line key={i} x1={x + nx} y1={y + ny} x2={x - nx} y2={y - ny} />;
      })}
    </g>
  );
}

function SnakeLine({ from, to }) {
  const h = slXY(from), t = slXY(to), mx = (h.x + t.x) / 2, my = (h.y + t.y) / 2;
  const dx = t.x - h.x, dy = t.y - h.y, len = Math.hypot(dx, dy), w = Math.min(1.2, len * 0.3);
  const ox = (-dy / len) * w, oy = (dx / len) * w;     // S-curve bulges either side of the midline
  const d = `M${h.x},${h.y} C${h.x + dx * 0.25 + ox},${h.y + dy * 0.25 + oy} ${mx - ox},${my - oy} ${mx},${my} S${t.x - dx * 0.25 - ox},${t.y - dy * 0.25 - oy} ${t.x},${t.y}`;
  return (
    <g className="sl-snake">
      <path d={d} />
      <circle cx={h.x} cy={h.y} r="0.2" />
    </g>
  );
}

function SnakesLadders() {
  const fresh = () => ({ pos: [0, 0], turn: 0, roll: null, busy: false, winner: null, msg: 'Your turn. Roll the die.' });
  const [g, setG] = gS(fresh);
  const timers = gR([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  gE(() => () => timers.current.forEach(clearTimeout), []);

  const play = () => {
    if (g.busy || g.winner !== null) return;
    const who = g.turn, roll = rollDie(), from = g.pos[who];
    const landing = from + roll;
    if (landing > 100) {                                                   // exact roll needed
      setG((s) => ({ ...s, roll, busy: true, msg: `${SL_NAMES[who]} rolled ${roll}: needs exactly ${100 - from}.` }));
      later(() => setG((s) => ({ ...s, busy: false, turn: 1 - who, msg: who ? 'Your turn.' : 'CPU is rolling…' })), 900);
      return;
    }
    const jump = SL_LADDERS[landing] || SL_SNAKES[landing];
    setG((s) => { const pos = [...s.pos]; pos[who] = landing; return { ...s, pos, roll, busy: true, msg: `${SL_NAMES[who]} rolled ${roll}.` }; });
    const settle = (final) => {
      if (final === 100) { setG((s) => ({ ...s, busy: false, winner: who, msg: who ? 'CPU wins this round.' : 'You win! 🎉' })); return; }
      later(() => setG((s) => ({ ...s, busy: false, turn: 1 - who, msg: who ? 'Your turn.' : 'CPU is rolling…' })), 500);
    };
    if (jump) {
      later(() => {
        setG((s) => { const pos = [...s.pos]; pos[who] = jump; return { ...s, pos, msg: `${SL_NAMES[who]} ${jump > landing ? 'climbed a ladder' : 'hit a snake'}: ${landing} → ${jump}.` }; });
        later(() => settle(jump), 500);
      }, 550);
    } else later(() => settle(landing), 350);
  };

  // CPU plays on its turn
  gE(() => { if (g.turn === 1 && !g.busy && g.winner === null) { const t = setTimeout(play, 800); return () => clearTimeout(t); } }, [g.turn, g.busy, g.winner]);

  const tokens = [0, 1].map((p) => {
    const { x, y } = slXY(g.pos[p]), shared = g.pos[0] === g.pos[1];
    return { p, x: x + (shared ? (p ? 0.18 : -0.18) : 0), y };
  });

  return (
    <div className="gm-game">
      <div className="gm-stats mono">
        <span><i className="gm-dot you" /> you <b>{g.pos[0]}</b></span>
        <span><i className="gm-dot cpu" /> cpu <b>{g.pos[1]}</b></span>
        <span className="gm-dim">first to 100 · exact roll to finish</span>
      </div>
      <svg className="sl-board" viewBox="-0.9 0 10.9 10" role="img" aria-label={`Snakes and ladders board. You are on ${g.pos[0]}, CPU on ${g.pos[1]}.`}>
        {Array.from({ length: 100 }, (_, i) => {
          const n = i + 1, { x, y } = slXY(n);
          return (
            <g key={n}>
              <rect x={x - 0.5} y={y - 0.5} width="1" height="1" className={(Math.floor(x) + Math.floor(y)) % 2 ? 'sl-c a' : 'sl-c b'} />
              <text x={x - 0.42} y={y - 0.28} className="sl-n">{n}</text>
            </g>
          );
        })}
        {Object.entries(SL_LADDERS).map(([a, b]) => <Ladder key={'l' + a} from={+a} to={b} />)}
        {Object.entries(SL_SNAKES).map(([a, b]) => <SnakeLine key={'s' + a} from={+a} to={b} />)}
        {tokens.map((t) => (
          <g key={t.p} className="sl-token" style={{ transform: `translate(${t.x}px, ${t.y}px)` }}>
            <circle r="0.27" className={t.p ? 'cpu' : 'you'} />
          </g>
        ))}
      </svg>
      <div className="gm-row">
        <button type="button" className="md-btn primary" data-autofocus onClick={play}
          disabled={g.turn !== 0 || g.busy || g.winner !== null}>Roll {g.roll ? DIE_FACE[g.roll] : '🎲'}</button>
        <span className="gm-msg" aria-live="polite">{g.msg}</span>
        {g.winner !== null && <button type="button" className="md-btn" onClick={() => setG(fresh())}>Play again</button>}
      </div>
    </div>
  );
}

/* ================================ LUDO ================================ */
// 15x15 board, 52-square loop, clockwise. Colours: 0 red (top-left, you), 1 green, 2 yellow, 3 blue.
// A piece's progress p: -1 in yard, 0..50 on the loop (from its own start), 51..55 home column, 56 home.

const LD_COLORS = [
  { name: 'Red', fill: '#e2504c' }, { name: 'Green', fill: '#2f9e5c' },
  { name: 'Yellow', fill: '#e3a90f' }, { name: 'Blue', fill: '#2f7fe0' },
];
const LD_TRACK = (() => {
  const t = [], seg = (pts) => pts.forEach((p) => t.push(p)), range = (a, b) => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : Array.from({ length: a - b + 1 }, (_, i) => a - i));
  seg(range(1, 5).map((x) => [x, 6])); seg(range(5, 0).map((y) => [6, y])); seg([[7, 0], [8, 0]]);
  seg(range(1, 5).map((y) => [8, y])); seg(range(9, 14).map((x) => [x, 6])); seg([[14, 7], [14, 8]]);
  seg(range(13, 9).map((x) => [x, 8])); seg(range(9, 14).map((y) => [8, y])); seg([[7, 14], [6, 14]]);
  seg(range(13, 9).map((y) => [6, y])); seg(range(5, 0).map((x) => [x, 8])); seg([[0, 7], [0, 6]]);
  return t;                                                                   // 52 squares
})();
const LD_HOME = [
  [1, 2, 3, 4, 5].map((x) => [x, 7]), [1, 2, 3, 4, 5].map((y) => [7, y]),
  [13, 12, 11, 10, 9].map((x) => [x, 7]), [13, 12, 11, 10, 9].map((y) => [7, y]),
];
const LD_YARD = [
  [[2, 2], [4, 2], [2, 4], [4, 4]], [[11, 2], [13, 2], [11, 4], [13, 4]],
  [[11, 11], [13, 11], [11, 13], [13, 13]], [[2, 11], [4, 11], [2, 13], [4, 13]],
];
const LD_FINISH = [[6.6, 7.5], [7.5, 6.6], [8.4, 7.5], [7.5, 8.4]];
const LD_SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);                      // starts + stars

const ldAbs = (color, p) => (color * 13 + p) % 52;
function ldXY(color, p, i) {
  if (p < 0) return { x: LD_YARD[color][i][0], y: LD_YARD[color][i][1] };
  if (p <= 50) { const [x, y] = LD_TRACK[ldAbs(color, p)]; return { x: x + 0.5, y: y + 0.5 }; }
  if (p <= 55) { const [x, y] = LD_HOME[color][p - 51]; return { x: x + 0.5, y: y + 0.5 }; }
  return { x: LD_FINISH[color][0], y: LD_FINISH[color][1] };
}
const ldLegal = (mine, roll) => mine.map((p, i) => ((p < 0 && roll === 6) || (p >= 0 && p + roll <= 56) ? i : -1)).filter((i) => i >= 0);

// Returns the next pieces and what happened. Landing on an opponent outside a safe square sends it home.
function ldApply(s, color, i, roll) {
  const pieces = s.pieces.map((a) => [...a]);
  const p = pieces[color][i], np = p < 0 ? 0 : p + roll;
  pieces[color][i] = np;
  let captured = false;
  if (np <= 50 && !LD_SAFE.has(ldAbs(color, np))) {
    s.players.forEach((o) => {
      if (o === color) return;
      pieces[o] = pieces[o].map((q) => (q >= 0 && q <= 50 && ldAbs(o, q) === ldAbs(color, np) ? ((captured = true), -1) : q));
    });
  }
  return { pieces, captured, finished: np === 56 };
}

// CPU: capture > bring a piece home > leave the yard > reach safety > escape danger > advance the leader
function ldPick(s, color, moves, roll) {
  const threatened = (pcs, c, q) => q >= 0 && q <= 50 && !LD_SAFE.has(ldAbs(c, q)) && s.players.some((o) => o !== c && pcs[o].some((r) => r >= 0 && r <= 50 && ((ldAbs(c, q) - ldAbs(o, r) + 52) % 52) >= 1 && ((ldAbs(c, q) - ldAbs(o, r) + 52) % 52) <= 6));
  let best = moves[0], bestScore = -Infinity;
  moves.forEach((i) => {
    const p = s.pieces[color][i], r = ldApply(s, color, i, roll), np = r.pieces[color][i];
    let score = np;
    if (r.captured) score += 100;
    if (r.finished) score += 80;
    if (p < 0) score += 60;
    if (np <= 50 && LD_SAFE.has(ldAbs(color, np))) score += 25;
    if (threatened(s.pieces, color, p)) score += 30;
    if (threatened(r.pieces, color, np)) score -= 35;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}

const ldWho = (c) => (c === 0 ? 'You' : LD_COLORS[c].name);

function Ludo() {
  const [g, setG] = gS(null);                                       // null => choose players

  const start = (n) => setG({
    players: n === 2 ? [0, 2] : [0, 1, 2, 3],
    pieces: [0, 1, 2, 3].map(() => [-1, -1, -1, -1]),
    turn: 0, roll: null, phase: 'roll', winner: null, msg: 'Your turn. Roll the die (a 6 leaves the yard).',
  });
  const color = g ? g.players[g.turn] : 0;

  const nextTurn = (s, msg) => {
    const turn = (s.turn + 1) % s.players.length, c = s.players[turn];
    return { ...s, turn, roll: null, phase: 'roll', msg: (msg ? msg + ' ' : '') + (c === 0 ? 'Your turn.' : `${LD_COLORS[c].name}'s turn.`) };
  };

  const doRoll = () => setG((s) => {
    if (!s || s.phase !== 'roll') return s;
    const roll = rollDie(), c = s.players[s.turn], moves = ldLegal(s.pieces[c], roll);
    return { ...s, roll, phase: moves.length ? 'move' : 'pass', msg: `${ldWho(c)} rolled ${roll}${moves.length ? '.' : ': no move.'}${moves.length && c === 0 ? ' Pick a piece.' : ''}` };
  });

  const doMove = (i) => setG((s) => {
    if (!s || s.phase !== 'move') return s;
    const c = s.players[s.turn];
    if (!ldLegal(s.pieces[c], s.roll).includes(i)) return s;
    const r = ldApply(s, c, i, s.roll), next = { ...s, pieces: r.pieces };
    if (r.pieces[c].every((p) => p === 56)) return { ...next, phase: 'over', winner: c, msg: c === 0 ? 'You win! 🎉' : `${LD_COLORS[c].name} wins.` };
    const note = r.captured ? `${ldWho(c)} captured a piece!` : r.finished ? `${ldWho(c)} brought a piece home.` : '';
    if (s.roll === 6 || r.captured || r.finished) return { ...next, roll: null, phase: 'roll', msg: `${note} ${ldWho(c)} ${c === 0 ? 'roll' : 'rolls'} again.`.trim() };
    return nextTurn(next, note);
  });

  // drive the CPUs, auto-pass, and auto-move when you have exactly one option
  gE(() => {
    if (!g || g.phase === 'over') return;
    const human = color === 0;
    let t;
    if (g.phase === 'pass') t = setTimeout(() => setG((s) => nextTurn(s)), 1000);
    else if (g.phase === 'roll' && !human) t = setTimeout(doRoll, 650);
    else if (g.phase === 'move') {
      const moves = ldLegal(g.pieces[color], g.roll);
      if (!human) t = setTimeout(() => doMove(ldPick(g, color, moves, g.roll)), 600);
      else if (moves.length === 1) t = setTimeout(() => doMove(moves[0]), 450);
    }
    return () => clearTimeout(t);
  }, [g]);

  if (!g) {
    return (
      <div className="gm-game gm-setup">
        <p className="serif gm-big">Ludo</p>
        <p className="gm-dim">You play Red. Roll a 6 to leave the yard, land on rivals to send them home, and bring all four pieces to the centre. Stars and start squares are safe.</p>
        <div className="gm-row">
          <button type="button" className="md-btn primary" data-autofocus onClick={() => start(2)}>You vs 1 CPU</button>
          <button type="button" className="md-btn" onClick={() => start(4)}>You vs 3 CPUs</button>
        </div>
      </div>
    );
  }

  const movable = g.phase === 'move' && color === 0 ? ldLegal(g.pieces[0], g.roll) : [];
  const tokens = [];
  g.players.forEach((c) => g.pieces[c].forEach((p, i) => tokens.push({ c, i, p, ...ldXY(c, p, i) })));
  const stacks = {};
  tokens.forEach((t) => { const k = t.x + ',' + t.y; t.k = (stacks[k] = (stacks[k] || 0) + 1) - 1; });
  const cell = (x, y, cls, fill, key) => <rect key={key} x={x} y={y} width="1" height="1" className={cls} style={fill ? { fill } : undefined} />;

  return (
    <div className="gm-game">
      <div className="gm-stats mono">
        {g.players.map((c) => (
          <span key={c} className={c === color && g.phase !== 'over' ? 'gm-turn' : ''}>
            <i className="gm-dot" style={{ background: LD_COLORS[c].fill }} /> {c === 0 ? 'you' : LD_COLORS[c].name.toLowerCase()} <b>{g.pieces[c].filter((p) => p === 56).length}/4</b>
          </span>
        ))}
      </div>
      <svg className="ld-board" viewBox="0 0 15 15" role="img" aria-label="Ludo board">
        <rect width="15" height="15" className="ld-bg" />
        {[[0, 0], [9, 0], [9, 9], [0, 9]].map(([x, y], c) => (
          <g key={'y' + c}>
            <rect x={x} y={y} width="6" height="6" style={{ fill: LD_COLORS[c].fill }} />
            <rect x={x + 1} y={y + 1} width="4" height="4" rx="0.4" className="ld-yard" />
            {LD_YARD[c].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="0.45" className="ld-spot" />)}
          </g>
        ))}
        {LD_TRACK.map(([x, y], i) => cell(x, y, 'ld-cell', i % 13 === 0 ? LD_COLORS[i / 13].fill : null, 't' + i))}
        {LD_TRACK.map(([x, y], i) => (LD_SAFE.has(i) && i % 13 ? <text key={'s' + i} x={x + 0.5} y={y + 0.72} className="ld-star">★</text> : null))}
        {LD_HOME.map((col, c) => col.map(([x, y], k) => cell(x, y, 'ld-cell', LD_COLORS[c].fill, 'h' + c + k)))}
        <polygon points="6,6 6,9 7.5,7.5" style={{ fill: LD_COLORS[0].fill }} />
        <polygon points="6,6 9,6 7.5,7.5" style={{ fill: LD_COLORS[1].fill }} />
        <polygon points="9,6 9,9 7.5,7.5" style={{ fill: LD_COLORS[2].fill }} />
        <polygon points="6,9 9,9 7.5,7.5" style={{ fill: LD_COLORS[3].fill }} />
        {tokens.map((t) => {
          const can = t.c === 0 && movable.includes(t.i);
          const off = t.k * 0.16;
          return (
            <g key={t.c + '-' + t.i} className={'ld-token' + (can ? ' can' : '')}
              style={{ transform: `translate(${t.x + off}px, ${t.y - off}px)` }}
              {...(can ? { role: 'button', tabIndex: 0, 'aria-label': `Move piece ${t.i + 1}`, onClick: () => doMove(t.i), onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doMove(t.i); } } } : {})}>
              {can && <circle r="0.5" className="ld-ring" />}
              <circle r="0.34" style={{ fill: LD_COLORS[t.c].fill }} className="ld-piece" />
            </g>
          );
        })}
      </svg>
      <div className="gm-row">
        <button type="button" className="md-btn primary" data-autofocus onClick={doRoll}
          disabled={color !== 0 || g.phase !== 'roll'}>Roll {g.roll ? DIE_FACE[g.roll] : '🎲'}</button>
        <span className="gm-msg" aria-live="polite">{g.msg}</span>
        {g.phase === 'over' && <button type="button" className="md-btn" onClick={() => setG(null)}>New game</button>}
      </div>
    </div>
  );
}

/* ============================ MINESWEEPER ============================ */
// First click is always safe (mines are placed after it, away from it). Right-click or
// long-press flags; on touch there's also a flag-mode toggle. Click a number to chord.

const MS_LEVELS = { easy: { w: 9, h: 9, m: 10 }, medium: { w: 14, h: 14, m: 30 } };

function Minesweeper() {
  const [lvl, setLvl] = gS('easy');
  const { w, h, m } = MS_LEVELS[lvl];
  const fresh = () => ({ cells: Array.from({ length: w * h }, () => ({ mine: false, open: false, flag: false, n: 0 })), started: false, over: null, boom: -1, t0: 0 });
  const [g, setG] = gS(fresh);
  const [now, setNow] = gS(Date.now());
  const [flagMode, setFlagMode] = gS(false);
  const [best, setBest] = gS(() => { try { return JSON.parse(localStorage.getItem('hr_ms_best') || '{}'); } catch (e) { return {}; } });
  const press = gR(null);

  gE(() => { setG(fresh()); }, [lvl]);
  gE(() => { if (!g.started || g.over) return; const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, [g.started, g.over]);

  const around = (i) => {
    const x = i % w, y = Math.floor(i / w), r = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < w && ny < h) r.push(ny * w + nx);
    }
    return r;
  };

  const openFrom = (s, cells, starts) => {
    const stack = [...starts];
    while (stack.length) {
      const i = stack.pop(), c = cells[i];
      if (c.open || c.flag) continue;
      c.open = true;
      if (c.mine) return { ...s, cells: cells.map((k) => (k.mine ? { ...k, open: true } : k)), over: 'lost', boom: i };
      if (c.n === 0) around(i).forEach((j) => stack.push(j));
    }
    if (cells.every((c) => c.mine || c.open)) {
      const secs = Math.round((Date.now() - s.t0) / 1000);
      if (!best[lvl] || secs < best[lvl]) { const b = { ...best, [lvl]: secs }; setBest(b); try { localStorage.setItem('hr_ms_best', JSON.stringify(b)); } catch (e) {} }
      return { ...s, cells: cells.map((k) => (k.mine ? { ...k, flag: true } : k)), over: 'won', t1: Date.now() };
    }
    return { ...s, cells };
  };

  const reveal = (i) => setG((s) => {
    if (s.over || s.cells[i].open || s.cells[i].flag) return s;
    let cells = s.cells.map((c) => ({ ...c })), next = s;
    if (!s.started) {                                                   // place mines now, away from the first click
      const banned = new Set([i, ...around(i)]);
      const spots = cells.map((_, k) => k).filter((k) => !banned.has(k));
      for (let k = 0; k < m; k++) { const j = k + Math.floor(Math.random() * (spots.length - k)); [spots[k], spots[j]] = [spots[j], spots[k]]; cells[spots[k]].mine = true; }
      cells.forEach((c, k) => { c.n = around(k).filter((j) => cells[j].mine).length; });
      next = { ...s, started: true, t0: Date.now() };
      setNow(Date.now());
    }
    return openFrom(next, cells, [i]);
  });

  const chord = (i) => setG((s) => {
    const c = s.cells[i];
    if (s.over || !c.open || !c.n) return s;
    const nb = around(i);
    if (nb.filter((j) => s.cells[j].flag).length !== c.n) return s;
    return openFrom(s, s.cells.map((k) => ({ ...k })), nb.filter((j) => !s.cells[j].flag && !s.cells[j].open));
  });

  const flag = (i) => setG((s) => {
    if (s.over || s.cells[i].open) return s;
    const cells = [...s.cells]; cells[i] = { ...cells[i], flag: !cells[i].flag };
    return { ...s, cells };
  });

  const act = (i) => { if (press.current === 'flagged') { press.current = null; return; } if (flagMode) flag(i); else if (g.cells[i].open) chord(i); else reveal(i); };
  const onTouchStart = (i) => { press.current = setTimeout(() => { flag(i); press.current = 'flagged'; if (navigator.vibrate) navigator.vibrate(15); }, 420); };
  const onTouchEnd = () => { if (typeof press.current === 'number') { clearTimeout(press.current); press.current = null; } };

  const flags = g.cells.filter((c) => c.flag).length;
  const secs = g.started ? Math.round(((g.over ? g.t1 || now : now) - g.t0) / 1000) : 0;

  return (
    <div className="gm-game">
      <div className="gm-row">
        {Object.keys(MS_LEVELS).map((k) => (
          <button key={k} type="button" className={'md-btn' + (lvl === k ? ' primary' : '')} onClick={() => setLvl(k)}>{k} {MS_LEVELS[k].w}×{MS_LEVELS[k].h}</button>
        ))}
        <button type="button" className={'md-btn' + (flagMode ? ' primary' : '')} aria-pressed={flagMode} onClick={() => setFlagMode((f) => !f)}>⚑ flag mode</button>
      </div>
      <div className="gm-stats mono">
        <span>mines <b>{m - flags}</b></span><span>time <b>{secs}s</b></span>
        {best[lvl] && <span>best <b>{best[lvl]}s</b></span>}
        <span className="gm-dim">right-click / long-press to flag · click a number to chord</span>
      </div>
      <div className="ms-grid" style={{ '--w': w }} role="grid" aria-label={`Minesweeper ${w} by ${h}`} onContextMenu={(e) => e.preventDefault()}>
        {g.cells.map((c, i) => (
          <button key={i} type="button" role="gridcell"
            className={'ms-c' + (c.open ? ' open' : '') + (c.open && c.mine ? ' mine' : '') + (i === g.boom ? ' boom' : '') + (c.open && !c.mine && c.n ? ' n' + c.n : '')}
            aria-label={c.open ? (c.mine ? 'mine' : c.n ? String(c.n) : 'empty') : c.flag ? 'flagged' : 'hidden'}
            onClick={() => act(i)} onContextMenu={(e) => { e.preventDefault(); flag(i); }}
            onTouchStart={() => onTouchStart(i)} onTouchEnd={onTouchEnd} onTouchMove={onTouchEnd}>
            {c.open ? (c.mine ? '✹' : c.n || '') : c.flag ? '⚑' : ''}
          </button>
        ))}
      </div>
      <div className="gm-row">
        <span className="gm-msg" aria-live="polite">{g.over === 'won' ? `Cleared in ${secs}s! 🎉` : g.over === 'lost' ? 'Boom. Try again?' : g.started ? '' : 'Click any square to start. The first click is always safe.'}</span>
        <button type="button" className="md-btn" onClick={() => setG(fresh())}>New game</button>
      </div>
    </div>
  );
}

/* ============================= SOLITAIRE ============================= */
// Klondike, draw one, unlimited passes. Click a card to pick it up, click where it should go.
// Double-click sends a card to the foundations. Undo keeps every move.

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const isRed = (c) => c.s === 1 || c.s === 2;

function solDeal() {
  const deck = [];
  for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ s, r, up: false });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const tab = Array.from({ length: 7 }, (_, c) => deck.splice(0, c + 1).map((k, i) => ({ ...k, up: i === c })));
  return { stock: deck, waste: [], found: [[], [], [], []], tab, moves: 0 };
}
const solClone = (s) => ({ stock: [...s.stock], waste: [...s.waste], found: s.found.map((p) => [...p]), tab: s.tab.map((p) => p.map((c) => ({ ...c }))), moves: s.moves });
const canFound = (c, pile) => (pile.length ? pile[pile.length - 1].s === c.s && c.r === pile[pile.length - 1].r + 1 : c.r === 1);
const canTab = (c, pile) => (pile.length ? pile[pile.length - 1].up && isRed(pile[pile.length - 1]) !== isRed(c) && c.r === pile[pile.length - 1].r - 1 : c.r === 13);

// Picks up the cards a selection refers to: { from: 'waste' } | { from: 'tab', col, idx } | { from: 'found', f }
function solTake(s, sel) {
  if (sel.from === 'waste') return s.waste.length ? [s.waste[s.waste.length - 1]] : [];
  if (sel.from === 'found') return s.found[sel.f].length ? [s.found[sel.f][s.found[sel.f].length - 1]] : [];
  const pile = s.tab[sel.col];
  return pile[sel.idx] && pile[sel.idx].up ? pile.slice(sel.idx) : [];
}
// Returns the new state, or null when the move isn't legal. to: { to: 'tab', col } | { to: 'found', f }
function solMove(s, sel, to) {
  const cards = solTake(s, sel);
  if (!cards.length) return null;
  if (to.to === 'found' && (cards.length !== 1 || !canFound(cards[0], s.found[to.f]))) return null;
  if (to.to === 'tab' && (!canTab(cards[0], s.tab[to.col]) || (sel.from === 'tab' && sel.col === to.col))) return null;
  const n = solClone(s);
  if (sel.from === 'waste') n.waste.pop();
  else if (sel.from === 'found') n.found[sel.f].pop();
  else { n.tab[sel.col].splice(sel.idx); const p = n.tab[sel.col]; if (p.length && !p[p.length - 1].up) p[p.length - 1].up = true; }
  if (to.to === 'found') n.found[to.f].push({ ...cards[0] }); else n.tab[to.col].push(...cards.map((c) => ({ ...c })));
  n.moves += 1;
  return n;
}
const solToFoundation = (s, sel) => { for (let f = 0; f < 4; f++) { const n = solMove(s, sel, { to: 'found', f }); if (n) return n; } return null; };

function Card({ c, selected, onClick, onDoubleClick, style }) {
  if (!c.up) return <div className="sol-card down" style={style} aria-hidden="true" />;
  return (
    <button type="button" className={'sol-card up' + (isRed(c) ? ' red' : '') + (selected ? ' sel' : '')} style={style}
      onClick={onClick} onDoubleClick={onDoubleClick} aria-label={`${RANKS[c.r]} of ${['spades', 'hearts', 'diamonds', 'clubs'][c.s]}`} aria-pressed={!!selected}>
      <span className="sol-corner">{RANKS[c.r]}<br />{SUITS[c.s]}</span>
      <span className="sol-pip">{SUITS[c.s]}</span>
    </button>
  );
}

function Solitaire() {
  const [s, setS] = gS(solDeal);
  const [hist, setHist] = gS([]);
  const [sel, setSel] = gS(null);
  const [cw, setCw] = gS(72);
  const board = gR(null);

  gE(() => {                                                           // card width follows the board width
    const fit = () => { if (board.current) setCw(Math.min(84, Math.floor((board.current.clientWidth - 6 * 8) / 7))); };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(board.current);
    return () => ro.disconnect();
  }, []);

  const commit = (n) => { if (!n) return false; setHist((h) => [...h.slice(-200), s]); setS(n); setSel(null); return true; };
  const won = s.found.every((p) => p.length === 13);
  const canAuto = !won && !s.stock.length && !s.waste.length && s.tab.every((p) => p.every((c) => c.up));

  // auto-finish: one card per tick to the foundations
  const [auto, setAuto] = gS(false);
  gE(() => {
    if (!auto) return;
    const t = setTimeout(() => {
      let n = null;
      for (let col = 0; col < 7 && !n; col++) if (s.tab[col].length) n = solToFoundation(s, { from: 'tab', col, idx: s.tab[col].length - 1 });
      if (n) setS(n); else setAuto(false);
    }, 70);
    return () => clearTimeout(t);
  }, [auto, s]);

  const drawStock = () => {
    const n = solClone(s);
    if (n.stock.length) n.waste.push({ ...n.stock.pop(), up: true });
    else if (n.waste.length) { n.stock = n.waste.reverse().map((c) => ({ ...c, up: false })); n.waste = []; }
    else return;
    n.moves += 1;
    commit(n);
  };

  // click a card: move the current selection onto it, or pick it up
  const clickCard = (here, target) => {
    if (sel && target && commit(solMove(s, sel, target))) return;
    const same = sel && JSON.stringify(sel) === JSON.stringify(here);
    setSel(same || !solTake(s, here).length ? null : here);
  };
  const clickEmpty = (target) => { if (sel) commit(solMove(s, sel, target)); };
  const toFound = (here) => commit(solToFoundation(s, here));
  const isSel = (here) => sel && JSON.stringify(sel) === JSON.stringify(here);

  const ch = Math.round(cw * 1.4);
  const wasteTop = s.waste[s.waste.length - 1];

  return (
    <div className="gm-game">
      <div className="gm-stats mono"><span>moves <b>{s.moves}</b></span><span>stock <b>{s.stock.length}</b></span><span className="gm-dim">click to pick up · click to drop · double-click → foundation</span></div>
      <div ref={board} className="sol" style={{ '--cw': cw + 'px', '--ch': ch + 'px' }}>
        <div className="sol-row">
          <button type="button" className={'sol-slot' + (s.stock.length ? ' stock' : '')} onClick={drawStock} aria-label={s.stock.length ? `Draw a card, ${s.stock.length} left` : 'Recycle the waste pile'}>
            {s.stock.length ? '' : '↺'}
          </button>
          <div className="sol-slot empty">
            {wasteTop && <Card c={wasteTop} selected={isSel({ from: 'waste' })} onClick={() => clickCard({ from: 'waste' }, null)} onDoubleClick={() => toFound({ from: 'waste' })} />}
          </div>
          <div className="sol-gap" />
          {s.found.map((p, f) => (
            <div key={f} className="sol-slot empty found" onClick={() => !p.length && clickEmpty({ to: 'found', f })}>
              {p.length
                ? <Card c={p[p.length - 1]} selected={isSel({ from: 'found', f })} onClick={() => clickCard({ from: 'found', f }, { to: 'found', f })} />
                : <span className="sol-ghost">A</span>}
            </div>
          ))}
        </div>
        <div className="sol-row tab">
          {s.tab.map((pile, col) => {
            const ys = [];                                                 // fan: face-down cards overlap more than face-up ones
            pile.forEach((c, i) => ys.push(i ? ys[i - 1] + (pile[i - 1].up ? Math.round(cw * 0.3) : Math.round(cw * 0.14)) : 0));
            return (
              <div key={col} className="sol-col" style={{ height: (ys.length ? ys[ys.length - 1] : 0) + ch }}>
                {!pile.length && <div className="sol-slot empty" onClick={() => clickEmpty({ to: 'tab', col })}><span className="sol-ghost">K</span></div>}
                {pile.map((c, idx) => {
                  const here = { from: 'tab', col, idx };
                  return <Card key={idx} c={c} style={{ top: ys[idx] }} selected={sel && sel.from === 'tab' && sel.col === col && idx >= sel.idx}
                    onClick={() => clickCard(here, { to: 'tab', col })}
                    onDoubleClick={() => idx === pile.length - 1 && toFound(here)} />;
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="gm-row">
        <span className="gm-msg" aria-live="polite">{won ? `Solved in ${s.moves} moves! 🎉` : sel ? 'Now click where it goes.' : ''}</span>
        {canAuto && <button type="button" className="md-btn primary" onClick={() => setAuto(true)}>Auto-finish</button>}
        <button type="button" className="md-btn" disabled={!hist.length} onClick={() => { setS(hist[hist.length - 1]); setHist((h) => h.slice(0, -1)); setSel(null); }}>Undo</button>
        <button type="button" className="md-btn" onClick={() => { setS(solDeal()); setHist([]); setSel(null); setAuto(false); }}>New deal</button>
      </div>
    </div>
  );
}

/* ============================ PLAY ONLINE ============================ */
// Third-party sites, opened in a new tab. Checked reachable 2026-12-24.
const ONLINE_GAMES = [
  { name: 'Quake III Arena (Q3JS)', url: 'https://q3js.com', kind: 'arena FPS · multiplayer', desc: 'The classic arena shooter compiled to WebAssembly. Pick a live server and jump in, no install.' },
  { name: '2048', url: 'https://play2048.co', kind: 'puzzle', desc: 'Slide and merge tiles to reach 2048. The original open-source version.' },
  { name: 'Lichess', url: 'https://lichess.org', kind: 'chess · multiplayer', desc: 'Free, open-source chess: play people or the computer, puzzles, no ads.' },
  { name: 'Open-source games on itch.io', url: 'https://itch.io/games/html5/tag-open-source', kind: 'collection', desc: 'Hundreds of free browser games from indie developers, with source.' },
];

function PlayOnline() {
  return (
    <div className="gm-online">
      {ONLINE_GAMES.map((o) => (
        <a key={o.url} className="gm-link" href={o.url} target="_blank" rel="noopener noreferrer">
          <span className="gm-link-hd"><b className="serif">{o.name}</b><span className="mono gm-dim">{o.kind} ↗</span></span>
          <span className="gm-dim">{o.desc}</span>
        </a>
      ))}
      <p className="gm-dim gm-note">These are external sites run by others; they open in a new tab.</p>
    </div>
  );
}

/* ============================ GAMES MODAL ============================ */

const GAME_TABS = [
  { id: 'snake', label: 'Snake', C: SnakeGame },
  { id: 'snl', label: 'Snakes & Ladders', C: SnakesLadders },
  { id: 'ludo', label: 'Ludo', C: Ludo },
  { id: 'mines', label: 'Minesweeper', C: Minesweeper },
  { id: 'solitaire', label: 'Solitaire', C: Solitaire },
  { id: 'online', label: 'Play online', C: PlayOnline },
];

function Games({ onClose }) {
  const [tab, setTab] = gS(() => { try { return localStorage.getItem('hr_game_tab') || 'snake'; } catch (e) { return 'snake'; } });
  gE(() => { try { localStorage.setItem('hr_game_tab', tab); } catch (e) {} }, [tab]);
  const Active = (GAME_TABS.find((t) => t.id === tab) || GAME_TABS[0]).C;
  return (
    <Modal title="Games" note="free · no sign-up · runs in your browser" onClose={onClose} wide>
      <div className="gm-tabs" role="tablist" aria-label="Games">
        {GAME_TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className="gm-tab mono" onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab}><Active key={tab} /></div>
    </Modal>
  );
}

Object.assign(window, { Games });
