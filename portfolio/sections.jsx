/* sections.jsx — all portfolio sections. Exports to window. */

const { useState: useS, useEffect: useE, useRef: useR } = React;

 

const SECTIONS = [

  { id:'hero', n:'00', label:'Intro' },

  { id:'about', n:'01', label:'About' },

  { id:'work', n:'02', label:'Work' },

  { id:'projects', n:'03', label:'Projects' },

  { id:'stack', n:'04', label:'Stack' },

  { id:'beyond', n:'05', label:'Beyond' },

  { id:'contact', n:'06', label:'Contact' },

];

 

/* ---------------- NAV + RAIL ---------------- */

function Nav() {

  return (

    <nav className="nav">

      <a className="mark" href="#hero"><span className="dot"></span>himanshu rai</a>

      <div className="navlinks">

        <a href="#work">work</a>

        <a href="#projects">projects</a>

        <a href="#beyond">beyond</a>

        <a href="#contact" data-cursor="say hi">contact</a>

      </div>

    </nav>

  );

}

 

function Rail() {

  useE(() => {

    const btns = [...document.querySelectorAll('.rail button')];

    const pick = () => {

      const mid = window.innerHeight * 0.4;

      let cur = 0;

      SECTIONS.forEach((s,i) => { const el = document.getElementById(s.id); if (el && el.getBoundingClientRect().top <= mid) cur = i; });

      btns.forEach((b,i) => b.classList.toggle('on', i===cur));

    };

    pick();

    window.addEventListener('scroll', pick, { passive:true });

    window.addEventListener('resize', pick);

    return () => { window.removeEventListener('scroll', pick); window.removeEventListener('resize', pick); };

  }, []);

  return (

    <div className="rail">

      {SECTIONS.map(s => (

        <button key={s.id} type="button"

          onClick={()=>document.getElementById(s.id).scrollIntoView({behavior:'smooth'})}>

          <span className="lab">{s.n} {s.label}</span><span className="d"></span>

        </button>

      ))}

    </div>

  );

}

 

/* ---------------- HERO ---------------- */

function Hero({ level, headline }) {

  const cv = useR(null);

  useE(() => {

    if (!cv.current) return;

    return chaosOrder(cv.current, { level });

  }, [level]);

  const lines = headline === 'literal'

    ? ['I turn tangled', 'legacy systems into', <em>clean architecture.</em>]

    : ['I rebuild', "software that's", <em>afraid to change.</em>];

  return (

    <header className="hero" id="hero">

      <canvas id="hero-canvas" ref={cv}></canvas>

      <div className="wrap">

        <div className="status reveal in">

          <span className="blink"></span>

          <span>currently → Lead SE at Persistent Systems · SaaS modernization</span>

        </div>

        <h1>

          {lines.map((l,i)=>(<span className="ln" key={i}><span>{l}</span></span>))}

        </h1>

        <p className="sub">lead software engineer<span className="sep">/</span>6+ years<span className="sep">/</span>vadodara, india</p>

        <div className="cta">

          <a className="btn primary" href="#projects" data-magnetic data-cursor="ring">See the work <span className="ar">→</span></a>

          <a className="btn ghost" href="#contact" data-magnetic data-cursor="ring">Get in touch</a>

        </div>

      </div>

      <div className="scroll-hint"><span>scroll</span><span className="line"></span></div>

    </header>

  );

}

 

/* ---------------- ABOUT ---------------- */

function About() {

  return (

    <section className="sec about" id="about">

      <div className="wrap">

        <div className="sec-head reveal"><p className="kicker"><span className="idx">01</span> About</p></div>

        <div className="about-grid">

          <p className="lede reveal">
            For six years I've done one thing: take enterprise software that can't keep up and
            reshape it into something<span className="hl"> scalable, cloud-native,</span> and
            <em> built to last.</em>
          </p>

          <div className="about-right">

            <p className="reveal d1 about-body">
              Currently leading platform modernization at Persistent Systems — turning legacy systems
              into multi-tenant SaaS with cloud-first architecture and hands-on technical mentorship.
              Before that, three years at MRI Software building DSLs with ANTLR, an NL-to-SQL AI engine
              on LangGraph, and secure three-tier .NET architectures. I use AI as a force multiplier:
              GitHub Copilot and <em className="about-body-em">Claude Code</em> in every workflow,
              agentic tooling that makes the whole team faster. Away from the keyboard: badminton,
              PS5, 90s Hindi music.
            </p>

            <div className="about-meta reveal d2">
              <div><span className="k">Experience</span><b>6+ years</b></div>
              <div><span className="k">Current</span><b>Lead SE</b></div>
              <div><span className="k">Based in</span><b>Vadodara</b></div>
              <div><span className="k">Focus</span><b>.NET · AI · Cloud</b></div>
            </div>

          </div>

        </div>

      </div>

    </section>

  );

}

 

/* ---------------- WORK ---------------- */

const ROLES = [

  { when:'May 2026 — Present', role:'Lead Software Engineer', co:'Persistent Systems · Vadodara',

    bullets:[

      <span><b>Leading legacy-to-SaaS modernization</b> — technical design and hands-on engineering for multi-tenant, cloud-first enterprise platforms.</span>,

      <span>Driving <b>AI-assisted development</b> with GitHub Copilot and Claude Code; embedding agentic workflows into the team's daily engineering loop.</span>,

      <span>Architecture reviews, code standards, and <b>technical mentorship</b> — building reliable, scalable solutions on Azure cloud-native infrastructure.</span>,

    ]},

  { when:'Feb 2026 — Apr 2026', role:'Software Engineer III', co:'MRI Software · Vadodara',

    bullets:[

      <span><b>Built and optimized REST APIs</b> used by enterprise property management applications on ASP.NET Core and C#.</span>,

      <span>Implemented <b>CI/CD pipelines with Azure DevOps</b> — automated build, test and deployment; improved delivery efficiency through Git workflows.</span>,

      <span>Adopted <b>GitHub MCP and GitHub Copilot</b> to accelerate development and drive AI-assisted engineering practices across the team.</span>,

    ]},

  { when:'Apr 2023 — Feb 2026', role:'Software Engineer II', co:'MRI Software · Vadodara',

    bullets:[

      <span><b>Built a DSL platform with ANTLR</b> — .NET libraries, APIs and an Angular UI that let business teams author logic themselves.</span>,

      <span>Shipped <b>AI solutions</b>: an NL-to-SQL engine (LangGraph/LangChain) and an intent-classifying chatbot over SQL + docs.</span>,

      <span>Held <b>90%+ unit test coverage</b> with Playwright &amp; ReqNroll automation wired into CI/CD; architected secure three-tier solutions.</span>,

    ]},

  { when:'Oct 2021 — Apr 2023', role:'Software Engineer', co:'Helios Solutions · Vadodara',

    bullets:[

      <span>Built enterprise apps in <b>.NET Core, MVC, Blazor &amp; AngularJS</b> across finance and e-commerce.</span>,

      <span>Deployed an e-commerce app to <b>Azure App Service</b> with Microsoft Identity, auth &amp; RBAC.</span>,

      <span>Led API development and <b>tuned the data layer</b> (EF + SQL) for faster response times.</span>,

    ]},

  { when:'Aug 2020 — Oct 2021', role:'.NET Developer', co:'Luxsh Technologies · Vadodara',

    bullets:[

      <span>Built full-stack <b>.NET Core / MVC</b> apps with a repository-pattern data layer.</span>,

      <span>Implemented <b>real-time SignalR</b> chat &amp; notifications; optimized complex reporting SQL.</span>,

    ]},

];

 

function Work() {

  const track = useR(null);

  useTimelineFill(track);

  return (

    <section className="sec" id="work">

      <div className="wrap">

        <div className="sec-head reveal">

          <p className="kicker"><span className="idx">02</span> The climb</p>

          <h2>From writing features to <em>leading the platform.</em></h2>

        </div>

        <div className="tl">

          <div className="tl-track" ref={track}><div className="fill"></div></div>

          {ROLES.map((r,i)=>(

            <div className="tl-item" key={i}>

              <div className="tl-node"><span className="core"></span></div>

              <div className="tl-when">{r.when}</div>

              <h3 className="tl-role serif">{r.role}</h3>

              <div className="tl-co">{r.co}</div>

              <ul className="tl-bullets">{r.bullets.map((b,j)=><li key={j}>{b}</li>)}</ul>

            </div>

          ))}

        </div>

      </div>

    </section>

  );

}

 

/* ---------------- PROJECTS ---------------- */

const PROJECTS = [

  { idx:'01', featured:true, flag:'Lead project · AI',

    title:'NL-to-SQL Engine & Agentic Chatbot',

    what:'plain English → SQL, no query knowledge required',

    why:<span>An <b>agent-based system</b> that classifies a user's intent, then either generates SQL against the database or retrieves answers from documentation. Built on <b>LangGraph</b> for orchestration and <b>LangChain</b> for the retrieval and tool layer — turning a database into something you can just talk to.</span>,

    chips:[['LangGraph',1],['LangChain',1],['RAG',1],['Python',0],['.NET',0],['SQL',0]] },

  { idx:'02', flag:'Platform · DSL',

    title:'Domain-Specific Language Platform',

    what:'a language so business users can author logic',

    why:<span>Designed and implemented a <b>proprietary DSL with ANTLR</b>, then delivered the whole toolchain around it: .NET libraries, RESTful APIs and an Angular authoring UI — with high test coverage and Azure DevOps CI/CD. Complex business rules became something non-engineers could write and own.</span>,

    chips:[['ANTLR',0],['.NET Core',0],['Angular',0],['Azure DevOps',0],['REST',0]] },

  { idx:'03', flag:'Modernization',

    title:'Property Management Modernization',

    what:'legacy monolith → clean three-tier architecture',

    why:<span>The thesis, literally. Migrated a legacy property-management system to a <b>three-tier .NET Core architecture</b> with an Angular front end — improving security posture, scalability and the day-to-day experience for the people who live in it.</span>,

    chips:[['.NET Core',0],['Angular',0],['MSSQL',0],['Three-tier',0]] },

  { idx:'04', flag:'Interactive',

    title:'3D Canvas Customizer',

    what:'a visual product customizer in the browser',

    why:<span>A domain-independent customizer built with <b>FabricJS &amp; ThreeJS</b> — letting users design and personalize products on an interactive 2D/3D canvas. The playful, visual counterpart to the backend-heavy work.</span>,

    chips:[['ThreeJS',0],['FabricJS',0],['KnockoutJS',0],['MVC',0]] },

];

 

const OSS = [

  { nm:'WebApi-6-JWT-CoreApplication', ds:'.NET 6 API for user management, auth & registration using JWT.', lg:'C#' },

  { nm:'SignalR Realtime Chat', ds:'Real-time chat & notifications in ASP.NET Core with SignalR.', lg:'C#' },

  { nm:'Remotely — Systems Mgmt', ds:'.NET Core WebAPI + EF repository pattern, charts & calendars.', lg:'C#' },

];

 

function Projects({ level }) {

  useCardFx(level);

  return (

    <section className="sec" id="projects">

      <div className="wrap">

        <div className="sec-head reveal">

          <p className="kicker"><span className="idx">03</span> Proof of work</p>

          <h2>Things I've <em>actually shipped.</em></h2>

        </div>

        <div className="proj-list">

          {PROJECTS.map((p,i)=>(

            <article className={"proj reveal" + (p.featured?' featured':'')} key={i} data-cursor="ring">

              <div className="proj-top">

                <span className="proj-idx">{p.idx} / 0{PROJECTS.length}</span>

                <span className="proj-flag">{p.flag}</span>

              </div>

              <h3>{p.title}</h3>

              <div className="what mono">// {p.what}</div>

              <p className="why">{p.why}</p>

              <div className="chips">{p.chips.map(([c,ai],j)=><span key={j} className={"chip"+(ai?' ai':'')}>{c}</span>)}</div>

            </article>

          ))}

        </div>

 

        <div className="os-strip reveal">

          <p className="kicker"><span className="idx">↳</span> Open source &amp; experiments</p>

          <div className="os-grid">

            {OSS.map((o,i)=>(

              <a className="os" key={i} href="https://github.com/himanshurai899" target="_blank" rel="noopener" data-cursor="github ↗">

                <div className="nm">{o.nm}</div>

                <div className="ds">{o.ds}</div>

                <div className="lg"><span className="sw"></span>{o.lg}</div>

              </a>

            ))}

          </div>

        </div>

      </div>

    </section>

  );

}

 

/* ---------------- STACK ---------------- */

const CERTS = [

  { title:'Claude Code in Action', by:'Anthropic', date:'Mar 2026' },

  { title:'Fundamentals of DevOps using Azure DevOps', by:'Udemy', date:'Mar 2026' },

  { title:'GitHub Copilot — Beginner to Pro', by:'Udemy', date:'Mar 2026' },

  { title:'Harnessing Generative AI & Agentic AI in ServiceNow', by:'Udemy', date:'Mar 2026' },

  { title:'Minimal API with .NET Core (.NET 7)', by:'Udemy', date:'Nov 2023' },

  { title:'Blazor — The Complete Guide [.NET 9]', by:'Udemy', date:'Jan 2023' },

  { title:'REST API Design, Development & Management', by:'Udemy', date:'Jan 2023' },

];



const STACK = [

  { h:'Backend', items:['.NET Core','C#','ASP.NET','Web API','Blazor','EF Core','SignalR','ANTLR','Microservices'] },

  { h:'Frontend', items:['Angular','TypeScript','React','SCSS','Bootstrap','Knockout.js'] },

  { h:'Cloud & DevOps', items:['Azure','App Services','Functions','Key Vault','Azure DevOps','CI/CD','GitHub Actions'] },

  { h:'Data & Security', items:['MSSQL','MySQL','Oracle','BigQuery','OAuth 2.0','JWT'] },

];

 

function Stack() {

  return (

    <section className="sec" id="stack">

      <div className="wrap">

        <div className="sec-head reveal">

          <p className="kicker"><span className="idx">04</span> The toolkit</p>

          <h2>Deep in the Microsoft stack — <em>pointed at AI.</em></h2>

        </div>

        <div className="stack-grid">

          <div className="stack-card ai reveal">

            <h4><span>◆ AI &amp; Tooling — where I'm investing now</span><span>focus</span></h4>

            <div className="items">

              {['LangGraph','LangChain','RAG','Agentic workflows','GitHub Copilot','Claude Code','NL-to-SQL','Playwright','ReqNroll'].map((x,i)=>

                <span key={i} className="chip ai">{x}</span>)}

            </div>

          </div>

          {STACK.map((s,i)=>(

            <div className={"stack-card reveal d"+((i%3)+1)} key={i}>

              <h4><span>{s.h}</span></h4>

              <div className="items">{s.items.map((x,j)=><span key={j} className="chip">{x}</span>)}</div>

            </div>

          ))}

        </div>

        <div className="certs-strip reveal">

          <p className="kicker"><span className="idx">↳</span> Certifications</p>

          <div className="cert-grid">

            {CERTS.map((c,i)=>(

              <div className="cert" key={i}>

                <div className="cert-title">{c.title}</div>

                <div className="cert-meta"><span className="cert-by">{c.by}</span><span className="cert-date">{c.date}</span></div>

              </div>

            ))}

          </div>

        </div>

      </div>

    </section>

  );

}



/* ---------------- BEYOND ---------------- */

function Beyond() {

  return (

    <section className="sec" id="beyond">

      <div className="wrap">

        <div className="sec-head reveal">

          <p className="kicker"><span className="idx">05</span> Off the clock</p>

          <h2>The parts that <em>aren't on the résumé.</em></h2>

        </div>

        <div className="beyond-grid">

          <div className="facet reveal wide" data-cursor="ring">

            <span className="tag">always on</span>

            <div className="ico serif">↺</div>

            <div>

              <div className="ft serif">Learning, on loop</div>

              <div className="fd">Right now it's everything AI — LangGraph, LangChain, RAG, agents. Next month it'll be something else. The curiosity is the constant.</div>

              <div className="reveal-line mono">$ git pull origin curiosity --rebase</div>

            </div>

          </div>

          <div className="facet reveal d1" data-cursor="ring">

            <span className="tag">on the court</span>

            <div className="ico serif">⚡</div>

            <div>

              <div className="ft serif">Outdoor sports</div>

              <div className="fd">Badminton, football, volleyball, cricket. If it's outside and competitive, I'm in.</div>

              <div className="reveal-line mono">// faster feedback loop than CI</div>

            </div>

          </div>

          <div className="facet reveal d2" data-cursor="ring">

            <span className="tag">controller in hand</span>

            <div className="ico serif">◉</div>

            <div>

              <div className="ft serif">Gaming</div>

              <div className="fd">PS5, PC and mobile — campaigns, multiplayer, the lot.</div>

              <div className="reveal-line mono">// 3 platforms, 0 regrets</div>

            </div>

          </div>

          <div className="facet reveal d1" data-cursor="ring">

            <span className="tag">on repeat</span>

            <div className="ico serif">♪</div>

            <div>

              <div className="ft serif">90s Hindi music</div>

              <div className="fd">From the golden-era classics to devotional tracks — that's the soundtrack to the deep work.</div>

              <div className="np"><div className="bars"><span></span><span></span><span></span><span></span><span></span></div><span className="np-label mono">now playing · 90s mix</span></div>

            </div>

          </div>

          <div className="facet reveal d2" data-cursor="ring">

            <span className="tag">on the move</span>

            <div className="ico serif">✈</div>

            <div>

              <div className="ft serif">Travel</div>

              <div className="fd">New places, new people, new ways of seeing things. The best kind of refactor for the brain.</div>

              <div className="reveal-line mono">// deploy self to new region</div>

            </div>

          </div>

        </div>

      </div>

    </section>

  );

}

 

/* ---------------- CONTACT ---------------- */

function Contact({ level }) {

  const cv = useR(null);

  useE(() => { if (cv.current) return chaosOrder(cv.current, { level, settle:true }); }, [level]);

  return (

    <section className="contact" id="contact">

      <canvas id="contact-canvas" ref={cv}></canvas>

      <div className="wrap">

        <p className="kicker reveal"><span className="idx">06</span> Let's talk</p>

        <h2 className="reveal d1">Got a system that needs <em>untangling?</em></h2>

        <p className="reveal d2 contact-sub">

          I'm always up for a conversation about clean architecture, modernization, or building something with AI.

        </p>

        <div className="links reveal d3">

          <a className="btn primary" href="mailto:himanshurai899@gmail.com" data-magnetic data-cursor="ring">himanshurai899@gmail.com <span className="ar">→</span></a>

          <a className="btn ghost" href="https://www.linkedin.com/in/himanshurai899" target="_blank" rel="noopener" data-magnetic data-cursor="ring">LinkedIn</a>

          <a className="btn ghost" href="https://github.com/himanshurai899" target="_blank" rel="noopener" data-magnetic data-cursor="ring">GitHub</a>

          <a className="btn ghost" href="uploads/Himanshu_Rai_CV.pdf" target="_blank" data-magnetic data-cursor="ring">Résumé ↓</a>

        </div>

        <div className="foot">

          <span>© 2026 Himanshu Rai — built, not generated.</span>

          <span>Vadodara, Gujarat, India · +91 94081 01002</span>

        </div>

      </div>

    </section>

  );

}

 

Object.assign(window, { Nav, Rail, Hero, About, Work, Projects, Stack, Beyond, Contact });