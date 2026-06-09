/* helpers.jsx — hooks, cursor, canvas animations. Exports to window. */

const { useState, useEffect, useRef, useCallback } = React;

 

const prefersReduced = () =>

  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isTouch = () => window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

 

/* ---- scroll reveal (rAF-driven: fires on ANY navigation, not just scroll events) ---- */

function useReveal() {

  useEffect(() => {

    if (prefersReduced()) {

      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));

      return;

    }

    let raf, last = 0, stop = false;

    const tick = (t) => {

      if (stop) return;

      if (t - last > 80) {

        last = t;

        const rem = document.querySelectorAll('.reveal:not(.in)');

        if (rem.length === 0) { stop = true; return; }

        const vh = window.innerHeight;

        rem.forEach(el => {

          const r = el.getBoundingClientRect();

          if (r.top < vh * 0.9 && r.bottom > 0) el.classList.add('in');

        });

      }

      raf = requestAnimationFrame(tick);

    };

    raf = requestAnimationFrame(tick);

    return () => { stop = true; cancelAnimationFrame(raf); };

  }, []);

}

 

/* ---- active section for rail (scroll-based) ---- */

function useActiveSection(ids) {

  const [active, setActive] = useState(ids[0]);

  useEffect(() => {

    const pick = () => {

      const mid = window.innerHeight * 0.4;

      let cur = ids[0];

      ids.forEach(id => {

        const el = document.getElementById(id);

        if (el && el.getBoundingClientRect().top <= mid) cur = id;

      });

      setActive(cur);

    };

    pick();

    window.addEventListener('scroll', pick, { passive: true });

    return () => window.removeEventListener('scroll', pick);

  }, [ids.join(',')]);

  return active;

}

 

/* ---- timeline fill on scroll ---- */

function useTimelineFill(ref) {

  useEffect(() => {

    const track = ref.current;

    if (!track) return;

    const fill = track.querySelector('.fill');

    const items = [...track.parentElement.querySelectorAll('.tl-item')];

    const onScroll = () => {

      const rect = track.getBoundingClientRect();

      const vh = window.innerHeight;

      const start = vh * 0.5;

      const prog = Math.max(0, Math.min(1, (start - rect.top) / rect.height));

      fill.style.height = (prog * 100) + '%';

      items.forEach(it => {

        const r = it.querySelector('.tl-node').getBoundingClientRect();

        if (r.top < vh * 0.55) it.classList.add('in');

      });

    };

    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);

  }, []);

}

 

/* ---- cursor companion ---- */

function Cursor() {

  const ref = useRef(null);

  useEffect(() => {

    if (isTouch() || prefersReduced()) return;

    document.body.classList.add('has-cursor');

    const el = ref.current;

    let x = innerWidth/2, y = innerHeight/2, tx = x, ty = y;

    const move = (e) => { tx = e.clientX; ty = e.clientY; };

    let raf;

    const loop = () => {

      x += (tx - x) * 0.22; y += (ty - y) * 0.22;

      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;

      raf = requestAnimationFrame(loop);

    };

    loop();

    window.addEventListener('mousemove', move);

    const over = (e) => {

      const t = e.target.closest('[data-cursor]');

      if (t) { el.classList.add('ring'); const l = t.getAttribute('data-cursor'); if (l && l !== 'ring'){ el.classList.add('lab'); el.setAttribute('data-label', l);} }

      else { el.classList.remove('ring','lab'); el.removeAttribute('data-label'); }

    };

    window.addEventListener('mouseover', over);

    const leave = () => el.style.opacity = '0';

    const enter = () => el.style.opacity = '1';

    document.addEventListener('mouseleave', leave);

    document.addEventListener('mouseenter', enter);

    return () => { cancelAnimationFrame(raf); window.removeEventListener('mousemove', move); window.removeEventListener('mouseover', over); document.body.classList.remove('has-cursor'); };

  }, []);

  return <div className="cursor" ref={ref}></div>;

}

 

/* ---- magnetic effect ---- */

function useMagnetic(level) {

  useEffect(() => {

    if (isTouch() || prefersReduced() || level < 3) return;

    const els = [...document.querySelectorAll('[data-magnetic]')];

    const k = 0.3 * (level/9);

    const handlers = [];

    els.forEach(el => {

      const mm = (e) => {

        const r = el.getBoundingClientRect();

        const mx = e.clientX - (r.left + r.width/2);

        const my = e.clientY - (r.top + r.height/2);

        el.style.transform = `translate(${mx*k}px,${my*k}px)`;

      };

      const ml = () => { el.style.transform = ''; };

      el.addEventListener('mousemove', mm); el.addEventListener('mouseleave', ml);

      handlers.push([el, mm, ml]);

    });

    return () => handlers.forEach(([el,mm,ml]) => { el.removeEventListener('mousemove', mm); el.removeEventListener('mouseleave', ml); });

  }, [level]);

}

 

/* ---- project card glow + tilt ---- */

function useCardFx(level) {

  useEffect(() => {

    const cards = [...document.querySelectorAll('.proj')];

    const fns = [];

    cards.forEach(c => {

      const mm = (e) => {

        const r = c.getBoundingClientRect();

        const px = (e.clientX - r.left)/r.width, py = (e.clientY - r.top)/r.height;

        c.style.setProperty('--mx', (px*100)+'%');

        c.style.setProperty('--my', (py*100)+'%');

        if (!isTouch() && !prefersReduced() && level >= 5) {

          c.style.transform = `perspective(900px) rotateX(${(0.5-py)*4}deg) rotateY(${(px-0.5)*4}deg)`;

        }

      };

      const ml = () => { c.style.transform=''; };

      c.addEventListener('mousemove', mm); c.addEventListener('mouseleave', ml);

      fns.push([c,mm,ml]);

    });

    return () => fns.forEach(([c,mm,ml])=>{ c.removeEventListener('mousemove',mm); c.removeEventListener('mouseleave',ml); });

  }, [level]);

}

 

/* ============================================================

   CHAOS -> ORDER canvas. Nodes drift tangled, then settle to grid.

   ============================================================ */

function chaosOrder(canvas, opts) {

  const o = Object.assign({ level: 9, density: 60, settle: true, loop: true }, opts);

  const ctx = canvas.getContext('2d');

  let w, h, dpr, nodes = [], raf, t0 = performance.now(), mouse = {x:-999,y:-999};

  const css = getComputedStyle(document.documentElement);

  const accent = () => css.getPropertyValue('--accent').trim() || '#e0844b';

  const line = () => css.getPropertyValue('--line').trim() || '#26262a';

  const reduced = prefersReduced();

 

  function resize() {

    dpr = Math.min(window.devicePixelRatio || 1, 2);

    w = canvas.clientWidth; h = canvas.clientHeight;

    canvas.width = w*dpr; canvas.height = h*dpr;

    ctx.setTransform(dpr,0,0,dpr,0,0);

    build();

  }

  function build() {

    const cols = Math.max(6, Math.floor(w/130));

    const rows = Math.max(4, Math.floor(h/130));

    const gx = w/(cols+1), gy = h/(rows+1);

    nodes = [];

    for (let r=1;r<=rows;r++) for (let c=1;c<=cols;c++) {

      const tx = gx*c, ty = gy*r;

      nodes.push({

        tx, ty,

        x: reduced ? tx : Math.random()*w,

        y: reduced ? ty : Math.random()*h,

        vx: (Math.random()-0.5)*0.4, vy:(Math.random()-0.5)*0.4,

        r, c, cols, rows,

      });

    }

  }

  function draw(now) {

    const el = (now - t0)/1000;

    // settle progress 0..1 over ~2.2s

    let p = o.settle ? Math.min(1, el/2.2) : 0;

    p = 1 - Math.pow(1-p, 3); // ease out

    if (reduced) p = 1;

    ctx.clearRect(0,0,w,h);

 

    nodes.forEach(n => {

      if (!reduced) {

        // chaos drift blended toward target by p

        n.x += n.vx*(1-p); n.y += n.vy*(1-p);

        if (n.x<0||n.x>w) n.vx*=-1; if (n.y<0||n.y>h) n.vy*=-1;

        let px = n.x*(1-p) + n.tx*p;

        let py = n.y*(1-p) + n.ty*p;

        // gentle live breathing once settled

        if (p>=1 && o.loop) {

          const ph = (n.r+n.c)*0.5;

          px = n.tx + Math.sin(el*0.6+ph)*6;

          py = n.ty + Math.cos(el*0.5+ph)*6;

        }

        // mouse repel

        const dx = px-mouse.x, dy = py-mouse.y, d2 = dx*dx+dy*dy;

        if (d2 < 14000 && d2>0) { const f=(14000-d2)/14000*22/Math.sqrt(d2); px+=dx*f; py+=dy*f; }

        n.dx=px; n.dy=py;

      } else { n.dx=n.tx; n.dy=n.ty; }

    });

 

    // connections: tangled when chaotic (nearest few), grid when ordered

    ctx.lineWidth = 1;

    const lc = line();

    nodes.forEach((n,i) => {

      // grid neighbors (right + down)

      const right = nodes.find(m => m.r===n.r && m.c===n.c+1);

      const down = nodes.find(m => m.r===n.r+1 && m.c===n.c);

      [right,down].forEach(m => {

        if (!m) return;

        ctx.strokeStyle = lc;

        ctx.globalAlpha = 0.25 + 0.45*p;

        ctx.beginPath(); ctx.moveTo(n.dx,n.dy); ctx.lineTo(m.dx,m.dy); ctx.stroke();

      });

    });

    // chaotic crossing strands fading out

    if (p < 1 && !reduced) {

      ctx.globalAlpha = (1-p)*0.5;

      ctx.strokeStyle = accent();

      for (let i=0;i<nodes.length;i+=3){

        const a=nodes[i], b=nodes[(i*7+3)%nodes.length];

        ctx.beginPath(); ctx.moveTo(a.dx,a.dy); ctx.lineTo(b.dx,b.dy); ctx.stroke();

      }

    }

    // nodes

    ctx.globalAlpha = 1;

    nodes.forEach(n => {

      const near = Math.hypot(n.dx-mouse.x, n.dy-mouse.y) < 90;

      ctx.fillStyle = (near || p<1 && Math.random()<0.002) ? accent() : lc;

      ctx.beginPath(); ctx.arc(n.dx,n.dy, near?3.2:1.8, 0, 7); ctx.fill();

    });

    ctx.globalAlpha = 1;

    raf = requestAnimationFrame(draw);

  }

  const mm = (e) => { const r=canvas.getBoundingClientRect(); mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top; };

  const ml = () => { mouse.x=-999; mouse.y=-999; };

  window.addEventListener('resize', resize);

  canvas.addEventListener('mousemove', mm);

  canvas.addEventListener('mouseleave', ml);

  resize(); raf = requestAnimationFrame(draw);

  return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); canvas.removeEventListener('mousemove', mm); canvas.removeEventListener('mouseleave', ml); };

}

 

/* ---- intro loader ---- */

function Intro({ onDone }) {

  const [pct, setPct] = useState(0);

  const [gone, setGone] = useState(false);

  useEffect(() => {

    let done = false;

    const finish = () => { if (done) return; done = true; setPct(100); setGone(true); try{localStorage.setItem('hr_intro','1');}catch(e){} onDone && onDone(); };

    if (prefersReduced() || window.__SKIPINTRO || (()=>{try{return localStorage.getItem('hr_intro');}catch(e){return false;}})()) { finish(); return; }

    let v = 0;

    const id = setInterval(() => {

      v += Math.random()*22 + 12;

      if (v >= 100) { v = 100; clearInterval(id); setTimeout(finish, 220); }

      setPct(Math.floor(v));

    }, 85);

    const skip = () => { clearInterval(id); finish(); };

    window.addEventListener('skipIntro', skip);

    window.__skipIntro = skip;

    return () => { clearInterval(id); window.removeEventListener('skipIntro', skip); };

  }, []);

  return (

    <div className={"intro" + (gone ? " gone" : "")}>

      <div className="count">{String(pct).padStart(3,'0')}</div>

      <div className="word serif">himanshu</div>

      <div className="ldr"><i style={{width:pct+'%'}}></i></div>

      <div className="count" style={{color:'var(--faint)',letterSpacing:'.24em'}}>COMPILING PORTFOLIO</div>

    </div>

  );

}

 

Object.assign(window, { useReveal, useActiveSection, useTimelineFill, Cursor, useMagnetic, useCardFx, chaosOrder, Intro, prefersReduced, isTouch });