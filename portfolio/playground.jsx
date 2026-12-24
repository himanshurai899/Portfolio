/* playground.jsx: shared Modal shell + sandboxed JS playground. Exports to window. */

const { useState: mS, useEffect: mE, useRef: mR } = React;

/* ---------------- MODAL SHELL (used by the playground and the games) ---------------- */

function Modal({ title, note, onClose, wide = false, children }) {
  const box = mR(null);
  mE(() => {
    const prev = document.activeElement;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    (box.current.querySelector('[data-autofocus]') || box.current).focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
      if (prev && prev.focus) prev.focus();
    };
  }, []);
  return (
    <div className="md-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className={'md' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <div className="md-hd">
          <b className="serif">{title}</b>
          {note && <span className="md-note mono">{note}</span>}
          <button type="button" className="md-x" aria-label={'Close ' + title} onClick={onClose}>✕</button>
        </div>
        <div className="md-body">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- JS PLAYGROUND ----------------
   Typed code never runs in this page. It runs in a Web Worker started inside an
   <iframe sandbox="allow-scripts"> (no allow-same-origin => opaque origin: no access
   to this page's DOM, cookies, storage, or top navigation). The iframe's own CSP
   blocks network (connect-src none) and remote scripts. The worker is killed after
   PG_TIMEOUT_MS so infinite loops can't freeze the tab. Output arrives via
   postMessage, is checked against a fixed shape, and is rendered as text only. */

const PG_TIMEOUT_MS = 3000;
const PG_MAX_LINES = 500;
const PG_MAX_CHARS = 2000;
const PG_TYPES = ['log', 'info', 'warn', 'error', 'debug', 'timeout'];

// Runs inside the worker, before the user's code. Plain ES5 on purpose (no
// backslashes, backticks or template placeholders: it lives inside a template literal).
const PG_PRELUDE = `
var __post = self.postMessage.bind(self);
var __count = 0;
function __fmt(v, seen, d) {
  var t = typeof v;
  if (v === null) return 'null';
  if (t === 'undefined') return 'undefined';
  if (t === 'string') return d ? JSON.stringify(v) : v;
  if (t === 'number' || t === 'boolean') return String(v);
  if (t === 'bigint') return String(v) + 'n';
  if (t === 'symbol') return v.toString();
  if (t === 'function') return '[Function ' + (v.name || 'anonymous') + ']';
  if (v instanceof Error) return v.stack || (v.name + ': ' + v.message);
  if (seen.indexOf(v) >= 0) return '[Circular]';
  if (d > 4) return Array.isArray(v) ? '[Array]' : '[Object]';
  seen = seen.concat([v]);
  if (Array.isArray(v)) return '[' + v.slice(0, 100).map(function (x) { return __fmt(x, seen, d + 1); }).join(', ') + (v.length > 100 ? ', ...' : '') + ']';
  if (v instanceof Map) return 'Map(' + v.size + ') {' + Array.from(v).slice(0, 50).map(function (p) { return __fmt(p[0], seen, d + 1) + ' => ' + __fmt(p[1], seen, d + 1); }).join(', ') + '}';
  if (v instanceof Set) return 'Set(' + v.size + ') {' + Array.from(v).slice(0, 50).map(function (x) { return __fmt(x, seen, d + 1); }).join(', ') + '}';
  if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString();
  if (v instanceof RegExp) return String(v);
  var name = v.constructor && v.constructor.name && v.constructor.name !== 'Object' ? v.constructor.name + ' ' : '';
  return name + '{' + Object.keys(v).slice(0, 100).map(function (k) { return k + ': ' + __fmt(v[k], seen, d + 1); }).join(', ') + '}';
}
function __emit(type, args) {
  if (++__count > 500) return;
  var text;
  try { text = Array.prototype.map.call(args, function (a) { return typeof a === 'string' ? a : __fmt(a, [], 0); }).join(' '); }
  catch (e) { text = '[unprintable value]'; }
  __post({ type: type, text: String(text).slice(0, 2000) });
}
self.console = {
  log: function () { __emit('log', arguments); }, info: function () { __emit('info', arguments); },
  warn: function () { __emit('warn', arguments); }, error: function () { __emit('error', arguments); },
  debug: function () { __emit('debug', arguments); },
  table: function () { __emit('log', arguments); }, dir: function () { __emit('log', arguments); }
};
self.addEventListener('unhandledrejection', function (e) { e.preventDefault(); __emit('error', ['Uncaught (in promise)', e.reason]); });
function __done() { __post({ type: 'done' }); }
function __fail(e) { __emit('error', [e]); __post({ type: 'done' }); }
['postMessage', 'importScripts', 'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'indexedDB', 'caches', 'BroadcastChannel']
  .forEach(function (k) { try { self[k] = undefined; } catch (e) {} });
`;

// The sandbox document. Inline script only; its CSP allows nothing else.
const PG_SANDBOX = `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:">
</head><body><script type="text/plain" id="prelude">${PG_PRELUDE}</script><script>
(function () {
  var NL = String.fromCharCode(10);
  var prelude = document.getElementById('prelude').textContent;
  var worker = null, url = null, killTimer = null, graceTimer = null, runId = 0;
  function send(m) { m.id = runId; parent.postMessage(m, '*'); }
  function stop() {
    if (worker) { worker.terminate(); worker = null; }
    if (url) { URL.revokeObjectURL(url); url = null; }
    clearTimeout(killTimer); clearTimeout(graceTimer);
  }
  function end() { stop(); send({ type: 'end' }); }
  window.addEventListener('message', function (e) {
    if (e.source !== parent) return;
    var d = e.data;
    if (!d || d.type !== 'run' || typeof d.code !== 'string' || typeof d.id !== 'number') return;
    stop();
    runId = d.id;
    var src = prelude + NL + ';(async function () {' + NL + d.code + NL + '})().then(__done, __fail);';
    url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = function (ev) {
      var m = ev.data;
      if (m && m.type === 'done') { graceTimer = setTimeout(end, 600); return; }
      send(m);
    };
    worker.onerror = function (ev) { ev.preventDefault(); send({ type: 'error', text: ev.message || 'Script error' }); end(); };
    killTimer = setTimeout(function () { send({ type: 'timeout', text: 'Stopped: exceeded the ${PG_TIMEOUT_MS / 1000}s time limit' }); end(); }, ${PG_TIMEOUT_MS});
  });
  parent.postMessage({ type: 'ready' }, '*');
})();
</script></body></html>`;

const PG_SAMPLE = `// Runs in an isolated sandbox: no access to this page, cookies or network.
// Print with console.log(). Ctrl/Cmd + Enter runs.

const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
console.log('fib(1..10):', Array.from({ length: 10 }, (_, i) => fib(i + 1)));

const stack = new Map([['frontend', 'React'], ['backend', '.NET + Node.js'], ['ai', 'Claude + MCP']]);
console.log(stack);

await new Promise((r) => setTimeout(r, 300));
console.info('async works too. Try: while (true) {}');
`;

function Playground({ onClose }) {
  const [code, setCode] = mS(() => { try { return localStorage.getItem('hr_pg_code') || PG_SAMPLE; } catch (e) { return PG_SAMPLE; } });
  const [lines, setLines] = mS([]);
  const [ready, setReady] = mS(false);
  const [running, setRunning] = mS(false);
  const frame = mR(null), out = mR(null), runId = mR(0), started = mR(0);

  mE(() => {
    const onMsg = (e) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;   // only our sandbox
      const d = e.data;
      if (!d || typeof d !== 'object') return;
      if (d.type === 'ready') { setReady(true); return; }
      if (d.id !== runId.current) return;                                         // stale run
      if (d.type === 'end') {
        setRunning(false);
        setLines((l) => [...l, { type: 'meta', text: `finished in ${Date.now() - started.current} ms` }]);
        return;
      }
      if (!PG_TYPES.includes(d.type) || typeof d.text !== 'string') return;      // fixed shape only
      setLines((l) => (l.length >= PG_MAX_LINES ? l : [...l, { type: d.type, text: d.text.slice(0, PG_MAX_CHARS) }]));
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  mE(() => { if (out.current) out.current.scrollTop = out.current.scrollHeight; }, [lines]);
  mE(() => { try { localStorage.setItem('hr_pg_code', code); } catch (e) {} }, [code]);

  const run = () => {
    if (!ready || running) return;
    runId.current += 1;
    started.current = Date.now();
    setLines([]);
    setRunning(true);
    frame.current.contentWindow.postMessage({ type: 'run', id: runId.current, code }, '*');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    if (e.key === 'Tab' && !e.shiftKey) {                                         // indent instead of leaving the editor
      e.preventDefault();
      const el = e.currentTarget, s = el.selectionStart, en = el.selectionEnd;
      setCode(code.slice(0, s) + '  ' + code.slice(en));
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 2; });
    }
  };

  return (
    <Modal title="JS playground" note={`sandboxed · no network · ${PG_TIMEOUT_MS / 1000}s limit`} onClose={onClose} wide>
      <textarea className="pg-code mono" data-autofocus spellCheck={false} autoCapitalize="off" autoComplete="off"
        aria-label="JavaScript code" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={onKeyDown} />
      <div className="pg-bar">
        <button type="button" className="md-btn primary" onClick={run} disabled={!ready || running}>{running ? 'running…' : 'Run ▸'}</button>
        <button type="button" className="md-btn" onClick={() => setLines([])}>Clear output</button>
        <button type="button" className="md-btn" onClick={() => setCode(PG_SAMPLE)}>Reset code</button>
        <span className="pg-hint mono">Ctrl/⌘ + Enter · Esc closes</span>
      </div>
      <div ref={out} className="pg-out mono" role="log" aria-live="polite" aria-label="Output">
        {lines.length
          ? lines.map((l, i) => <div key={i} className={'pg-line ' + l.type}>{l.text}</div>)
          : <div className="pg-line meta">Output appears here.</div>}
        {lines.length >= PG_MAX_LINES && <div className="pg-line meta">output capped at {PG_MAX_LINES} lines</div>}
      </div>
      <iframe ref={frame} className="pg-frame" title="JavaScript sandbox" sandbox="allow-scripts" srcDoc={PG_SANDBOX} tabIndex={-1} aria-hidden="true" />
    </Modal>
  );
}

Object.assign(window, { Modal, Playground });
