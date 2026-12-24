/* app.jsx — root component, tweaks wiring, mount. */

const { useState: uS, useEffect: uE } = React;

 

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{

  "direction": "noir",

  "animation": 9,

  "headline": "bold",

  "cursor": true,

  "grain": true

}/*EDITMODE-END*/;

 

const DIRECTIONS = [

  { v:'noir', label:'Editorial Noir' },

  { v:'terminal', label:'Terminal' },

  { v:'paper', label:'Warm Paper' },

  { v:'neon', label:'Neon Architect' },

];

 

const LIGHT_DIRECTION = 'paper';   // the only light theme; the rest are dark

// First visit (no saved theme): follow the OS light/dark preference.
// Must agree with the no-flash script in index.html.
function initialTweaks() {

  try {

    const saved = JSON.parse(localStorage.getItem('hr_tweaks') || '{}');

    if (!saved.direction && matchMedia('(prefers-color-scheme: light)').matches) return { ...TWEAK_DEFAULTS, direction: LIGHT_DIRECTION };

  } catch (e) {}

  return TWEAK_DEFAULTS;

}



function App() {

  const [t, setTweak] = useTweaks(initialTweaks());

  const [panelOpen, setPanelOpen] = uS(false);

  const [modal, setModal] = uS(null);   // null | 'playground' | 'games'

  // ` toggles the JS playground (not while typing in a field)
  uE(() => {
    const onKey = (e) => {
      if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      e.preventDefault();
      setModal((m) => (m === 'playground' ? null : 'playground'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isLight = t.direction === LIGHT_DIRECTION;

  // Light -> paper; dark -> the dark theme the visitor last used (default noir).
  const toggleMode = () => isLight
    ? setTweak('direction', t.darkDirection || TWEAK_DEFAULTS.direction)
    : setTweak({ darkDirection: t.direction, direction: LIGHT_DIRECTION });

  const resetTheme = () => {
    setTweak({ ...TWEAK_DEFAULTS, darkDirection: TWEAK_DEFAULTS.direction });
    try { localStorage.removeItem('hr_tweaks'); } catch (e) {}
  };

  // Escape closes the theme panel
  uE(() => {
    if (!panelOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setPanelOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen]);

  const [introDone, setIntroDone] = uS(false);

 

  // apply theme

  uE(() => {
    document.documentElement.setAttribute('data-theme', t.direction);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  }, [t.direction]);

  // grain toggle

  uE(() => { document.documentElement.style.setProperty('--grain', t.grain ? '' : '0'); }, [t.grain]);

  // lock scroll during intro

  uE(() => { document.body.style.overflow = introDone ? '' : 'hidden'; }, [introDone]);

 

  useReveal();

  useMagnetic(t.animation);

 

  const lvl = t.animation;

  return (

    <React.Fragment>

      {t.grain && <div className="grain"></div>}

      <Intro onDone={()=>setIntroDone(true)} />

      {t.cursor && <Cursor />}

      <Nav light={isLight} onToggleMode={toggleMode}
        panelOpen={panelOpen} onTogglePanel={() => setPanelOpen((o) => !o)}
        onOpenPlayground={() => setModal('playground')} onOpenGames={() => setModal('games')} />

      {modal === 'playground' && <Playground onClose={() => setModal(null)} />}

      {modal === 'games' && <Games onClose={() => setModal(null)} />}

      <Rail />

      <main className="shell">

        <Hero level={lvl} headline={t.headline} />

        <About />

        <Work />

        <Projects level={lvl} />

        <Stack />

        <Beyond />

        <Contact level={lvl} />

      </main>

 

      <TweaksPanel title="Theme" open={panelOpen} onClose={() => setPanelOpen(false)}>

        <TweakSection label="Visual direction" />

        <TweakSelect label="Theme" value={t.direction}

          options={DIRECTIONS.map(d=>({value:d.v,label:d.label}))}

          onChange={(v)=>setTweak('direction', v)} />

        <TweakRadio label="Mode" value={isLight ? 'light' : 'dark'}

          options={['dark','light']}

          onChange={(v)=>{ if ((v === 'light') !== isLight) toggleMode(); }} />

 

        <TweakSection label="Motion" />

        <TweakSlider label="Animation intensity" value={t.animation} min={0} max={10}

          onChange={(v)=>setTweak('animation', v)} />

        <TweakToggle label="Cursor companion" value={t.cursor} onChange={(v)=>setTweak('cursor', v)} />

        <TweakToggle label="Film grain" value={t.grain} onChange={(v)=>setTweak('grain', v)} />

 

        <TweakSection label="Copy" />

        <TweakRadio label="Hero headline" value={t.headline}

          options={['bold','literal']}

          onChange={(v)=>setTweak('headline', v)} />

        <TweakButton label="Reset to defaults" secondary onClick={resetTheme} />

      </TweaksPanel>

    </React.Fragment>

  );

}

 

/* the TweakSelect in the starter takes options as label strings and returns the label.

   We map labels<->values above. If valueLabel prop isn't supported it's ignored. */

 

ReactDOM.createRoot(document.getElementById('root')).render(<App />);