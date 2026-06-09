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

 

function App() {

  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const [introDone, setIntroDone] = uS(false);

 

  // apply theme

  uE(() => { document.documentElement.setAttribute('data-theme', t.direction); }, [t.direction]);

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

      <Nav />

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

 

      <TweaksPanel>

        <TweakSection label="Visual direction" />

        <TweakSelect label="Theme" value={t.direction}

          options={DIRECTIONS.map(d=>({value:d.v,label:d.label}))}

          onChange={(v)=>setTweak('direction', v)} />

 

        <TweakSection label="Motion" />

        <TweakSlider label="Animation intensity" value={t.animation} min={0} max={10}

          onChange={(v)=>setTweak('animation', v)} />

        <TweakToggle label="Cursor companion" value={t.cursor} onChange={(v)=>setTweak('cursor', v)} />

        <TweakToggle label="Film grain" value={t.grain} onChange={(v)=>setTweak('grain', v)} />

 

        <TweakSection label="Copy" />

        <TweakRadio label="Hero headline" value={t.headline}

          options={['bold','literal']}

          onChange={(v)=>setTweak('headline', v)} />

      </TweaksPanel>

    </React.Fragment>

  );

}

 

/* the TweakSelect in the starter takes options as label strings and returns the label.

   We map labels<->values above. If valueLabel prop isn't supported it's ignored. */

 

ReactDOM.createRoot(document.getElementById('root')).render(<App />);