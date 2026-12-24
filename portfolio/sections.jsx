/* sections.jsx: all portfolio sections. Exports to window. */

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

/* HR ligature monogram: same geometry as portfolio/favicon.svg and logo.svg */
function Monogram() {

  return (

    <svg className="monogram" viewBox="8 12 50 40" aria-hidden="true">

      <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" transform="translate(3.4 0) skewX(-6)">

        <path d="M15 17v30M15 32h17M32 17v30M32 17h8a7.5 7.5 0 0 1 0 15h-8M37.5 32 46 47" />

      </g>

      <circle cx="52" cy="45" r="3.6" fill="var(--accent)" />

    </svg>

  );

}



function Nav({ light, onToggleMode, panelOpen, onTogglePanel, onOpenPlayground, onOpenGames }) {

  return (

    <nav className="nav">

      <a className="mark" href="#hero" aria-label="Himanshu Rai, back to top"><Monogram /><span className="mark-name">himanshu rai</span></a>

      <div className="navright">

      <div className="navlinks">

        <a href="#work">work</a>

        <a href="#projects">projects</a>

        <a href="#beyond">beyond</a>

        <a href="#contact" data-cursor="say hi">contact</a>

      </div>

      <div className="navtools">

        <button type="button" className="navbtn" onClick={onOpenPlayground} aria-haspopup="dialog" title="JS playground ( ` )">js</button>

        <button type="button" className="navbtn" onClick={onOpenGames} aria-haspopup="dialog">games</button>

        <button type="button" className="navbtn icon" onClick={onToggleMode}
          aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} aria-pressed={light}>

          {light
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>}

        </button>

        <button type="button" className="navbtn" onClick={onTogglePanel}
          aria-expanded={panelOpen}>theme</button>

      </div>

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

          <span>currently → Lead SE at Persistent Systems · agentic SDLC + loyalty platform</span>

        </div>

        <h1>

          {lines.map((l,i)=>(<span className="ln" key={i}><span>{l}</span></span>))}

        </h1>

        <p className="sub">forward deployed software engineer<span className="sep">/</span>7+ years<span className="sep">/</span>vadodara, india</p>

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
            For seven years I've done one thing: start where the customer's problem lives and
            ship something<span className="hl"> scalable, cloud-native,</span> and
            <em> running in production.</em>
          </p>

          <div className="about-right">

            <p className="reveal d1 about-body">
              I work as a forward deployed engineer at Persistent Systems: close to client stakeholders,
              turning their requirements into architecture and production code. On a client's loyalty
              platform (Node.js, GraphQL, Vue.js, Neo4j, GCP) I built AI agents that take Azure DevOps
              work items all the way to release-ready code, with model routing and reusable skill files.
              Feature planning went from 2-3 weeks of walkthrough calls to a single day, and the team
              adopted it. I'm also moving legacy platforms to multi-tenant SaaS on Azure. Before that,
              three years at MRI Software (promoted to SE III) building DSLs with ANTLR, an NL-to-SQL
              engine on LangGraph, and secure three-tier .NET systems. <em className="about-body-em">Claude</em>,
              MCP and GitHub Copilot sit in every workflow. Away from the keyboard: badminton, PS5,
              90s Hindi music.
            </p>

            <div className="about-meta reveal d2">
              <div><span className="k">Experience</span><b>7+ years</b></div>
              <div><span className="k">Role</span><b>Forward Deployed SE</b></div>
              <div><span className="k">Based in</span><b>Vadodara</b></div>
              <div><span className="k">Focus</span><b>Agentic AI · .NET · Node</b></div>
            </div>

          </div>

        </div>

      </div>

    </section>

  );

}

 

/* ---------------- WORK ---------------- */

const ROLES = [

  { when:'May 2026 – Present', role:'Lead Software Engineer', co:'Persistent Systems · Vadodara · forward deployed',

    bullets:[

      <span><b>Built AI agents that take Azure DevOps work items to production-ready code</b> across the full SDLC, using model routing and reusable agent skill files.</span>,

      <span>Cut feature planning from <b>2-3 weeks of walkthrough calls to a single day</b>; the client's product team adopted the approach.</span>,

      <span>Developing microservices for a client's <b>loyalty program platform</b> on Node.js, GraphQL, Vue.js, MySQL and Neo4j, deployed on GCP.</span>,

      <span>Leading the move of legacy platforms to <b>multi-tenant SaaS on Azure</b> (15 tenants); running technical discovery with client stakeholders and mentoring 5 engineers.</span>,

    ]},

  { when:'Jan 2026 – Apr 2026', role:'Software Engineer III', co:'MRI Software · Vadodara · promoted',

    bullets:[

      <span><b>Built and optimized REST APIs</b> used by enterprise property management applications on ASP.NET Core and C#.</span>,

      <span>Implemented <b>CI/CD pipelines with Azure DevOps</b>: automated build, test and deployment, and faster delivery through Git workflows.</span>,

      <span>Integrated <b>GitHub MCP and GitHub Copilot</b> into the team's development workflow to drive AI-assisted engineering.</span>,

    ]},

  { when:'Apr 2023 – Dec 2025', role:'Software Engineer II', co:'MRI Software · Vadodara',

    bullets:[

      <span><b>Built a DSL platform with ANTLR</b>: .NET libraries, APIs and an Angular UI that let business teams author logic themselves.</span>,

      <span>Shipped <b>AI solutions</b>: an NL-to-SQL engine (LangGraph/LangChain) and an intent-classifying chatbot over SQL + docs.</span>,

      <span>Held <b>90%+ unit test coverage</b> with Playwright &amp; ReqNroll automation wired into CI/CD; architected secure three-tier solutions.</span>,

    ]},

  { when:'Oct 2021 – Apr 2023', role:'Software Engineer', co:'Helios Solutions · Vadodara',

    bullets:[

      <span>Built enterprise apps in <b>.NET Core, MVC, Blazor &amp; AngularJS</b> across finance and e-commerce.</span>,

      <span>Deployed an e-commerce app to <b>Azure App Service</b> with Microsoft Identity, auth &amp; RBAC.</span>,

      <span>Led API development and <b>tuned the data layer</b> (EF + SQL) for faster response times.</span>,

    ]},

  { when:'Aug 2020 – Oct 2021', role:'.NET Developer', co:'Luxsh Technologies · Vadodara',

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

          <h2>From writing features to <em>deploying with the customer.</em></h2>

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

  { idx:'01', featured:true, flag:'Lead project · Agentic AI',

    title:'AI SDLC Agents: Azure DevOps to Production',

    what:'work item in, release-ready code out',

    why:<span>A set of <b>AI agents</b> that pick up Azure DevOps work items and carry them through the full SDLC to <b>production-quality code</b>. <b>Model routing</b> sends each step to the right model, and reusable <b>agent skill files</b> give every feature the same product context. Feature planning dropped from <b>2-3 weeks of walkthrough calls to a single day</b>, and the client's product team adopted it as their way of working.</span>,

    chips:[['Claude',1],['MCP',1],['Model routing',1],['Agent skill files',1],['Azure DevOps',0],['Node.js',0]] },

  { idx:'02', flag:'Client product · Microservices',

    title:'Loyalty Program Platform',

    what:'a client loyalty product, built as microservices',

    why:<span>Microservices for a client's <b>loyalty program</b> product: <b>Node.js and GraphQL</b> services, a <b>Vue.js</b> front end, <b>MySQL</b> for transactions and <b>Neo4j</b> for relationship data, all running on <b>Google Cloud Platform</b>.</span>,

    chips:[['Node.js',0],['GraphQL',0],['Vue.js',0],['MySQL',0],['Neo4j',0],['GCP',0]] },

  { idx:'03', flag:'AI',

    title:'NL-to-SQL Engine & Agentic Chatbot',

    what:'plain English → SQL, no query knowledge required',

    why:<span>An <b>agent-based system</b> that classifies a user's intent, then either generates SQL against the database or retrieves answers from documentation. Built on <b>LangGraph</b> for orchestration and <b>LangChain</b> for the retrieval and tool layer, turning a database into something you can just talk to.</span>,

    chips:[['LangGraph',1],['LangChain',1],['RAG',1],['Python',0],['.NET',0],['SQL',0]] },

  { idx:'04', flag:'Platform · DSL',

    title:'Domain-Specific Language Platform',

    what:'a language so business users can author logic',

    why:<span>Designed and implemented a <b>proprietary DSL with ANTLR</b>, then delivered the whole toolchain around it: .NET libraries, RESTful APIs and an Angular authoring UI, with high test coverage and Azure DevOps CI/CD. Complex business rules became something non-engineers could write and own.</span>,

    chips:[['ANTLR',0],['.NET Core',0],['Angular',0],['Azure DevOps',0],['REST',0]] },

  { idx:'05', flag:'Modernization',

    title:'Property Management Modernization',

    what:'legacy monolith → clean three-tier architecture',

    why:<span>The thesis, literally. Migrated a legacy property-management system to a <b>three-tier .NET Core architecture</b> with an Angular front end, improving security posture, scalability and the day-to-day experience for the people who live in it.</span>,

    chips:[['.NET Core',0],['Angular',0],['MSSQL',0],['Three-tier',0]] },

  { idx:'06', flag:'Interactive',

    title:'3D Canvas Customizer',

    what:'a visual product customizer in the browser',

    why:<span>A domain-independent customizer built with <b>FabricJS &amp; ThreeJS</b>, letting users design and personalize products on an interactive 2D/3D canvas. The playful, visual counterpart to the backend-heavy work.</span>,

    chips:[['ThreeJS',0],['FabricJS',0],['KnockoutJS',0],['MVC',0]] },

];

 

const OSS = [

  { nm:'WebApi-6-JWT-CoreApplication', ds:'.NET 6 API for user management, auth & registration using JWT.', lg:'C#' },

  { nm:'SignalR Realtime Chat', ds:'Real-time chat & notifications in ASP.NET Core with SignalR.', lg:'C#' },

  { nm:'Remotely: Systems Mgmt', ds:'.NET Core WebAPI + EF repository pattern, charts & calendars.', lg:'C#' },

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

  { title:'Microsoft Certified: Azure AI Fundamentals (AI-901)', by:'Microsoft', date:'Sep 2026' },

  { title:'Claude Certified Developer: Foundations', by:'Anthropic', date:'Aug 2026' },

  { title:'.NET Backend with AI Competency (Level 2)', by:'Persistent Systems', date:'Aug 2026' },

  { title:'GenAI Foundation', by:'Persistent Systems', date:'Aug 2026' },

  { title:'Cloud Computing Fundamentals', by:'Udemy', date:'Aug 2026' },

  { title:'GitHub Copilot (GH-300)', by:'Microsoft', date:'Jul 2026' },

  { title:'Claude 101 · Claude Code 101 · Intro to Claude Cowork · AI Fluency', by:'Anthropic', date:'May 2026' },

  { title:'Claude Code in Action', by:'Anthropic', date:'Mar 2026' },

  { title:'Fundamentals of DevOps using Azure DevOps', by:'Udemy', date:'Mar 2026' },

  { title:'GitHub Copilot: Beginner to Pro', by:'Udemy', date:'Mar 2026' },

  { title:'Harnessing Generative AI & Agentic AI in ServiceNow', by:'Udemy', date:'Mar 2026' },

  { title:'Minimal API with .NET Core (.NET 7)', by:'Udemy', date:'Nov 2023' },

  { title:'Blazor: The Complete Guide [.NET 9]', by:'Udemy', date:'Jan 2023' },

  { title:'REST API Design, Development & Management', by:'Udemy', date:'Jan 2023' },

];

const AWARDS = [

  { title:'First Runner Up, Databricks Hackathon', by:'Databricks', date:'2026' },

  { title:'Winner, AI Impactathon', by:'Persistent Systems', date:'2026' },

  { title:'Bravo Individual Award (Kinetic AI project)', by:'Persistent Systems', date:'2026' },

  { title:'3rd Prize, GitHub Copilot Hackathon', by:'Microsoft', date:'2026' },

];



const STACK = [

  { h:'Backend', items:['.NET Core','C#','ASP.NET','Web API','Node.js','GraphQL','Blazor','EF Core','SignalR','ANTLR','Microservices'] },

  { h:'Frontend', items:['Angular','Vue.js','TypeScript','React','SCSS','Bootstrap','Knockout.js'] },

  { h:'Cloud & DevOps', items:['Azure','GCP','App Services','Functions','Key Vault','Azure DevOps','CI/CD','GitHub Actions','Docker'] },

  { h:'Data & Security', items:['MSSQL','MySQL','Neo4j','Oracle','BigQuery','Databricks','OAuth 2.0','JWT'] },

];

 

function Stack() {

  return (

    <section className="sec" id="stack">

      <div className="wrap">

        <div className="sec-head reveal">

          <p className="kicker"><span className="idx">04</span> The toolkit</p>

          <h2>.NET roots, Node.js reach, <em>pointed at AI.</em></h2>

        </div>

        <div className="stack-grid">

          <div className="stack-card ai reveal">

            <h4><span>◆ AI &amp; Tooling: where I'm investing now</span><span>focus</span></h4>

            <div className="items">

              {['Claude API','Claude Code','MCP','SDLC agents','Model routing','Agent skill files','LangGraph','LangChain','RAG','Agentic workflows','GitHub Copilot','NL-to-SQL','Playwright','ReqNroll'].map((x,i)=>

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

        <div className="certs-strip reveal">

          <p className="kicker"><span className="idx">↳</span> Recognition</p>

          <div className="cert-grid">

            {AWARDS.map((c,i)=>(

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

              <div className="fd">Right now it's everything AI: LangGraph, LangChain, RAG, agents. Next month it'll be something else. The curiosity is the constant.</div>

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

              <div className="fd">PS5, PC and mobile: campaigns, multiplayer, the lot.</div>

              <div className="reveal-line mono">// 3 platforms, 0 regrets</div>

            </div>

          </div>

          <div className="facet reveal d1" data-cursor="ring">

            <span className="tag">on repeat</span>

            <div className="ico serif">♪</div>

            <div>

              <div className="ft serif">90s Hindi music</div>

              <div className="fd">From the golden-era classics to devotional tracks, that's the soundtrack to the deep work.</div>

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

          I'm always up for a conversation about forward deployed engineering, agentic AI in the SDLC, or modernizing a platform that needs to move faster.

        </p>

        <div className="links reveal d3">

          <a className="btn primary" href="mailto:himanshurai899@gmail.com" data-magnetic data-cursor="ring">himanshurai899@gmail.com <span className="ar">→</span></a>

          <a className="btn ghost" href="https://www.linkedin.com/in/himanshurai899" target="_blank" rel="noopener" data-magnetic data-cursor="ring">LinkedIn</a>

          <a className="btn ghost" href="https://github.com/himanshurai899" target="_blank" rel="noopener" data-magnetic data-cursor="ring">GitHub</a>

          <a className="btn ghost" href="uploads/Himanshu_Rai_CV_21_12_2026.pdf" target="_blank" data-magnetic data-cursor="ring">Résumé ↓</a>

        </div>

        <div className="foot">

          <span>© 2026 Himanshu Rai. Built, not generated.</span>

          <span>Vadodara, Gujarat, India · +91 94081 01002</span>

        </div>

      </div>

    </section>

  );

}

 

Object.assign(window, { Nav, Rail, Hero, About, Work, Projects, Stack, Beyond, Contact });