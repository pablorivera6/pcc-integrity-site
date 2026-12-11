/* global React */
function HomePage({ lang, onNav, setIndustry }) {
  const C = window.PCC_CONTENT[lang].home;
  const D = window.PCC_DATA;
  const es = lang === 'es';
  const { useState, useEffect, useRef } = React;
  const go = (id, before) => navClick(onNav, id, before);

  return <>
    {/* PORTADA — la animación avanza al bajar la página */}
    <ScrollHero lang={lang} onNav={onNav}/>

    {/* NUEVO PRODUCTO — Isolating Spark Gap */}
    <section data-screen-label="Home/SparkGap" className="pcc-sg">
      <Container wide>
        <div className="pcc-sg-grid">
          <Reveal kind="scale" className="pcc-sg-visual">
            <img src="assets/spark-gap-pcc.webp" alt="PCC Integrity — Isolating Spark Gap SPD 690 001"
              width="900" height="1125" loading="lazy" decoding="async"/>
          </Reveal>
          <div>
            <Reveal kind="up-sm" className="pcc-sg-kicker">{es ? 'Nuevo producto' : 'New product'}</Reveal>
            <Reveal as="h2" className="pcc-sg-title" delay={60}>
              {es ? 'Aísla la DC.' : 'Isolate the DC.'} <span>{es ? 'Deriva la descarga.' : 'Divert the discharge.'}</span>
            </Reveal>
            <Reveal as="p" className="pcc-sg-lead" delay={120}>
              {es
                ? 'Isolating Spark Gap: protección catódica y protección contra sobretensiones en un solo dispositivo de estado sólido, sin mantenimiento.'
                : 'Isolating Spark Gap: cathodic protection and surge protection in a single solid-state, maintenance-free device.'}
            </Reveal>
            <Reveal className="pcc-sg-specs" delay={180}>
              {[<>I<sub>imp</sub> 100 kA</>, 'Electro GDT', 'CE', 'SPD No. 690 001'].map((b, i) => <span key={i}>{b}</span>)}
            </Reveal>
            <Reveal delay={240} style={{ display:'flex', gap: 12, flexWrap:'wrap' }}>
              <Button variant="primary" href="#contact" onClick={go('contact')} icon="arrow-right">{es ? 'Solicitar información' : 'Request information'}</Button>
              <Button variant="secondary" href="#supply" onClick={go('supply')}>{es ? 'Ver suministro' : 'See supply'}</Button>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>

    {/* BRAND STATEMENT — large logo as graphic + manifesto */}
    <section data-screen-label="Home/BrandStatement" style={{ background:'#fff', borderBottom:'1px solid var(--border)', position:'relative', overflow:'hidden' }}>
      <Container wide className="pcc-brand-container" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <div className="pcc-grid-2" style={{ display:'grid', gridTemplateColumns:'minmax(280px, 1fr) 2fr', gap: 72, alignItems:'center' }}>
          <Reveal kind="scale" className="pcc-brand-logo" style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'center', minHeight: 360 }}>
            <img src="assets/logo-pcc-mark.webp" alt="PCC Integrity" width="800" height="1101" loading="lazy" decoding="async" style={{ width: 240, height: 'auto' }}/>
          </Reveal>
          <Reveal kind="up" delay={120}>
            <div style={{ fontFamily:'var(--font-mono)', fontSize: 11, letterSpacing:'0.2em', color:'var(--accent)', fontWeight: 600, textTransform:'uppercase', marginBottom: 20 }}>
              {lang === 'es' ? 'Nuestra firma de ingeniería' : 'Our engineering signature'}
            </div>
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(36px, 4.4vw, 64px)', lineHeight: 1.05, letterSpacing:'-0.02em', margin:'0 0 28px', color:'var(--fg-1)', textWrap:'balance' }}>
              {lang === 'es'
                ? <>Ingeniería en <span style={{ color:'var(--accent)' }}>protección catódica</span> para activos críticos de las Américas.</>
                : <><span style={{ color:'var(--accent)' }}>Cathodic protection</span> engineering for critical assets across the Americas.</>}
            </h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color:'var(--fg-3)', maxWidth: 620, margin:'0 0 32px' }}>
              {lang === 'es'
                ? 'Una sola firma de ingeniería (diseño, suministro, instalación e inspección) al servicio de los operadores que mueven la energía, el agua y la industria de las Américas.'
                : 'A single engineering signature (design, supply, installation and inspection) in service of the operators that move the energy, water and industry of the Americas.'}
            </p>
            <div style={{ display:'flex', gap: 32, flexWrap:'wrap', borderTop:'1px solid var(--border)', paddingTop: 24 }}>
              {[
                { k: lang === 'es' ? 'Ingeniería' : 'Engineering', v: 'NACE CP-4' },
                { k: lang === 'es' ? 'Cobertura' : 'Coverage',     v: 'CO · PE · USA' },
                { k: lang === 'es' ? 'Trayectoria' : 'Track record', v: lang === 'es' ? '48 años' : '48 years' },
              ].map(x => (
                <div key={x.k}>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize: 10.5, letterSpacing:'0.16em', textTransform:'uppercase', color:'var(--fg-4)', marginBottom: 6, fontWeight: 600 }}>{x.k}</div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize: 18, fontWeight: 600, color:'var(--fg-1)', letterSpacing:'-0.005em' }}>{x.v}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>

    {/* STAT BAND */}
    <section style={{ background:'#fff', borderBottom:'1px solid var(--border)' }}>
      <Container wide>
        <Reveal as="div" kind="fade" stagger className="pcc-stat-band" style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)' }}>
          {[
            { num:'1978', es:'Año de fundación', en:'Founded', count: 1978, from: 1900 },
            { num:'+550', es:'Proyectos entregados', en:'Projects delivered', count: 550, prefix:'+' },
            { num:'3', es:'Países · CO · PE · USA', en:'Countries · CO · PE · USA', count: 3 },
            { num:'CP-4', es:'Certificación NACE Specialist', en:'NACE Specialist certification' },
          ].map((s, i) => (
            <Reveal as="div" kind="up" key={i} style={{ padding:'56px 40px', borderRight: i < 3 ? '1px solid var(--border)' : 'none', textAlign:'center' }}>
              <div style={{ fontFamily:'var(--font-display)', fontWeight: 700, fontSize: 'clamp(48px, 5vw, 72px)', lineHeight: 1, letterSpacing:'-0.03em', color:'var(--fg-1)' }}>
                {s.count
                  ? <>{s.prefix && <span style={{ color:'var(--accent)' }}>{s.prefix}</span>}<CountUp to={s.count} from={s.from || 0}/></>
                  : s.num}
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--fg-4)', marginTop: 16 }}>{lang === 'es' ? s.es : s.en}</div>
            </Reveal>
          ))}
        </Reveal>
      </Container>
    </section>

    {/* INDUSTRIES — full bleed cards */}
    <section className="pcc-sec-top" style={{ padding:'120px 0 0', background:'var(--bg-2)' }}>
      <Container wide style={{ marginBottom: 56 }}>
        <div className="pcc-grid-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 56, alignItems:'end' }}>
          <Reveal kind="up">
            <Eyebrow>{C.sectorEyebrow}</Eyebrow>
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(36px, 4vw, 56px)', lineHeight: 1.05, letterSpacing:'-0.02em', margin: 0, textWrap:'balance' }}>
              {C.sectorTitle}
            </h2>
          </Reveal>
          <Reveal as="p" kind="up" delay={120} style={{ fontSize: 17, lineHeight: 1.6, color:'var(--fg-3)', margin: 0 }}>{C.sectorSub}</Reveal>
        </div>
      </Container>
      <Container wide>
        <Reveal as="div" kind="fade" stagger className="pcc-industry-cards" style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap: 4, marginBottom: 0 }}>
          {D.industries.map((ind, n) => (
            <Reveal as="a" kind="up" key={ind.id} href="#services" className="pcc-ind-card"
              onClick={go('services', () => setIndustry(ind.id))}>
              <div className="ind-img">
                <img src={ind.photo} alt="" loading="lazy" decoding="async"/>
              </div>
              <div className="ind-shade"/>
              <div className="ind-body" style={{ position:'relative', height:'100%', minHeight: 420, padding: 40, display:'flex', flexDirection:'column', justifyContent:'space-between', color:'#fff' }}>
                <div className="ind-icon"><Icon name={ind.icon} size={24}/></div>
                <div>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize: 11, letterSpacing:'0.14em', textTransform:'uppercase', color:'rgba(255,255,255,0.6)', marginBottom: 12 }}>0{n + 1} / 0{D.industries.length}</div>
                  <h3 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize: 36, color:'#fff', margin:'0 0 12px', letterSpacing:'-0.015em' }}>{lang === 'es' ? ind.esName : ind.enName}</h3>
                  <p style={{ fontSize: 15, color:'rgba(255,255,255,0.78)', margin:'0 0 20px', maxWidth: 460 }}>{lang === 'es' ? ind.esSub : ind.enSub}</p>
                  <div className="ind-cta">
                    {lang === 'es' ? 'Ver alcance técnico' : 'See technical scope'}
                    <Icon name="arrow-right" size={14}/>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </Reveal>
      </Container>
    </section>

    {/* SERVICE LINES */}
    <section className="pcc-sec" style={{ padding:'120px 0', background:'var(--bg-2)' }}>
      <Container wide>
        <div className="pcc-grid-2" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 56, alignItems:'end', marginBottom: 56 }}>
          <Reveal kind="up">
            <Eyebrow>{C.lineEyebrow}</Eyebrow>
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(36px, 4vw, 56px)', lineHeight: 1.05, letterSpacing:'-0.02em', margin: 0, textWrap:'balance' }}>{C.lineTitle}</h2>
          </Reveal>
          <Reveal as="p" kind="up" delay={120} style={{ fontSize: 17, lineHeight: 1.6, color:'var(--fg-3)', margin: 0 }}>{C.lineSub}</Reveal>
        </div>
        <Reveal as="div" kind="fade" stagger className="pcc-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 4, background:'var(--border)' }}>
          {D.serviceLines.map((sl, i) => (
            <Reveal as="div" kind="up" key={sl.id} className="pcc-card-accent pcc-card-pad" style={{ background:'#fff', padding:'40px 32px 36px', minHeight: 280, position:'relative', display:'flex', flexDirection:'column' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 24 }}>
                <div style={{ width: 44, height: 44, background:'var(--bg-2)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--accent)', transition:'transform 300ms var(--ease), background 300ms var(--ease)' }}>
                  <Icon name={sl.icon} size={20}/>
                </div>
                <div style={{ fontFamily:'var(--font-mono)', fontSize: 11, color:'var(--fg-4)' }}>0{i+1}</div>
              </div>
              <h3 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize: 22, margin:'0 0 12px', color:'var(--fg-1)', letterSpacing:'-0.005em' }}>{lang === 'es' ? sl.esName : sl.enName}</h3>
              <p style={{ fontSize: 14, color:'var(--fg-3)', lineHeight: 1.55, margin: 0 }}>{lang === 'es' ? sl.esDesc : sl.enDesc}</p>
            </Reveal>
          ))}
        </Reveal>
      </Container>
    </section>

    {/* QUOTE / EDITORIAL — TRUSTED BY (impact redesign) */}
    <section className="pcc-sec-top" style={{ padding:'100px 0 0', background:'var(--pcc-ink)', color:'#fff', position:'relative', overflow:'hidden', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
      {/* faint diagonal grid */}
      <svg aria-hidden style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity: 0.06, pointerEvents:'none' }}>
        <defs>
          <pattern id="trustGrid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M0 56 L56 0" stroke="#fff" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#trustGrid)"/>
      </svg>

      <Container wide style={{ position:'relative' }}>
        {/* Header */}
        <div className="pcc-grid-2" style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap: 56, alignItems:'end', marginBottom: 56 }}>
          <Reveal kind="up">
            <div style={{ fontFamily:'var(--font-mono)', fontSize: 11, letterSpacing:'0.18em', textTransform:'uppercase', color:'var(--accent)', fontWeight: 600, marginBottom: 16 }}>{C.proofEyebrow}</div>
            <div style={{ fontFamily:'var(--font-mono)', fontSize: 12, color:'rgba(255,255,255,0.55)', letterSpacing:'0.08em' }}>{lang === 'es' ? '16 OPERADORES · 4 INDUSTRIAS · 3 PAÍSES' : '16 OPERATORS · 4 INDUSTRIES · 3 COUNTRIES'}</div>
          </Reveal>
          <Reveal as="h2" kind="up" delay={120} style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(30px, 3.2vw, 48px)', lineHeight: 1.08, letterSpacing:'-0.02em', margin: 0, textWrap:'balance', color:'#fff' }}>
            {lang === 'es'
              ? <>Los operadores de infraestructura crítica de las Américas <span style={{ color:'var(--accent)', fontStyle:'italic', fontWeight: 400 }}>confían en PCC.</span></>
              : <>The operators of critical infrastructure across the Americas <span style={{ color:'var(--accent)', fontStyle:'italic', fontWeight: 400 }}>rely on PCC.</span></>}
          </Reveal>
        </div>

        {/* KPI strip */}
        <Reveal as="div" kind="fade" stagger className="pcc-grid-4" style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 0, borderTop:'1px solid rgba(255,255,255,0.12)', borderBottom:'1px solid rgba(255,255,255,0.12)', marginBottom: 64 }}>
          {[
            { count: 48, suffix:'+', es:'Años con clientes activos', en:'Years with active clients' },
            { count: 16, es:'Operadores estratégicos', en:'Strategic operators' },
            { count: 95, suffix:'%', es:'Tasa de recontratación', en:'Repeat-business rate' },
            { count: 3, es:'Países · CO · PE · USA', en:'Countries · CO · PE · USA' },
          ].map((k, i) => (
            <Reveal as="div" kind="up" key={i} style={{ padding:'28px 24px', borderRight: i < 3 ? '1px solid rgba(255,255,255,0.12)' : 'none' }}>
              <div style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize: 40, lineHeight: 1, letterSpacing:'-0.025em', color:'#fff' }}>
                <CountUp to={k.count} suffix={k.suffix || ''}/>
              </div>
              <div style={{ fontFamily:'var(--font-mono)', fontSize: 10.5, letterSpacing:'0.14em', textTransform:'uppercase', color:'rgba(255,255,255,0.55)', marginTop: 12 }}>{lang === 'es' ? k.es : k.en}</div>
            </Reveal>
          ))}
        </Reveal>

        {/* Clientes: 4 columnas (2 en celular) */}
        <Reveal as="div" kind="fade" stagger className="pcc-wordmarks" style={{
          display:'grid',
          gridTemplateColumns:'repeat(4, 1fr)',
          borderTop:'1px solid rgba(255,255,255,0.12)',
          borderLeft:'1px solid rgba(255,255,255,0.12)',
        }}>
          {['ECOPETROL','EXXONMOBIL','CHEVRON','REPSOL','CEPSA','OXY','PETROPERÚ','ENEL','PROMIGAS','HOCOL','CENIT','OCENSA','ISA','CELSIA','TGI','FRONTERA'].map((name, idx) => (
            <Reveal as="div" kind="up-sm" key={name} className="pcc-wm-cell">
              <div className="wm-meta" aria-hidden="true">{String(idx + 1).padStart(2, '0')} / 16</div>
              <div className="wm">{name}</div>
            </Reveal>
          ))}
        </Reveal>

        {/* closing band: testimonial-style statement + CTA */}
        <div className="pcc-grid-2" style={{ padding:'56px 0 80px', display:'grid', gridTemplateColumns:'1.4fr 1fr', gap: 64, alignItems:'center' }}>
          <Reveal kind="up" style={{ fontFamily:'var(--font-display)', fontStyle:'italic', fontWeight: 400, fontSize:'clamp(18px, 1.5vw, 22px)', lineHeight: 1.4, color:'rgba(255,255,255,0.85)', textWrap:'balance' }}>
            {lang === 'es'
              ? <>“Cuatro décadas protegiendo los activos que mueven la energía y el agua de tres países,<span style={{ color:'var(--accent)', fontStyle:'normal', fontWeight: 600 }}> con la misma firma de ingeniería detrás de cada proyecto.</span>”</>
              : <>“Four decades protecting the assets that move energy and water across three countries,<span style={{ color:'var(--accent)', fontStyle:'normal', fontWeight: 600 }}> with the same engineering signature behind every project.</span>”</>}
          </Reveal>
          <Reveal kind="left" delay={150} className="pcc-trust-link" style={{ display:'flex', justifyContent:'flex-end' }}>
            <a href="#experience" onClick={go('experience')} className="pcc-link-accent" style={{ fontFamily:'var(--font-display)', fontWeight: 500, fontSize: 16 }}>
              {lang === 'es' ? 'Ver portafolio de proyectos' : 'See project portfolio'}
              <Icon name="arrow-up-right" size={16}/>
            </a>
          </Reveal>
        </div>
      </Container>
    </section>

    {/* PROJECTS / NEWS FEED — marquee */}
    <section className="pcc-sec" style={{ padding:'120px 0', background:'#fff' }}>
      <Container wide style={{ marginBottom: 48 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'end', flexWrap:'wrap', gap: 20 }}>
          <Reveal kind="up">
            <Eyebrow>{C.projEyebrow}</Eyebrow>
            <h2 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(36px, 4vw, 56px)', lineHeight: 1.05, letterSpacing:'-0.02em', margin: 0 }}>{C.projTitle}</h2>
          </Reveal>
          <Reveal kind="left" delay={120}>
            <Button variant="ghost" href="#experience" onClick={go('experience')} icon="arrow-right" style={{ marginLeft: -22 }}>{C.projAll}</Button>
          </Reveal>
        </div>
      </Container>
      <div className="pcc-marquee">
        <div className="pcc-marquee-track" style={{ gap: 32, padding:'0 16px' }}>
          {[...D.projects, ...D.projects].map((p, i) => (
            <article key={i} className="pcc-proj-card" aria-hidden={i >= D.projects.length ? true : undefined}>
              <div className="pcc-proj-img">
                <img src={p.cover} alt="" loading="lazy" decoding="async"/>
              </div>
              <h3 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize: 20, margin: 0, color:'var(--fg-1)', letterSpacing:'-0.01em', textWrap:'balance', lineHeight: 1.25, whiteSpace:'normal' }}>
                {lang === 'es' ? p.esTitle : p.enTitle}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* GEOGRAPHIC REACH — minimal marquee */}
    <section data-screen-label="Home/Reach" className="pcc-sec" style={{ background:'#fff', borderTop:'1px solid var(--border)', borderBottom:'1px solid var(--border)', padding:'80px 0' }}>
      <Container wide style={{ marginBottom: 40 }}>
        <div style={{ display:'flex', alignItems:'baseline', gap: 24, flexWrap:'wrap' }}>
          <Eyebrow>{lang === 'es' ? 'PRESENCIA' : 'PRESENCE'}</Eyebrow>
          <span style={{ fontFamily:'var(--font-display)', fontSize: 18, color:'var(--fg-3)', letterSpacing:'-0.005em' }}>
            {lang === 'es' ? 'Operamos a lo largo de las Américas y África Occidental.' : 'We operate across the Americas and West Africa.'}
          </span>
        </div>
      </Container>
      <div className="pcc-marquee">
        <div className="pcc-marquee-track pcc-reach-track" style={{ gap: 56, padding:'0 28px', alignItems:'center' }}>
          {[
            ...Array(2).fill([
              {code:'co', es:'Colombia',        en:'Colombia',       src:'assets/flags/co.webp'},
              {code:'pe', es:'Perú',            en:'Peru',           src:'assets/flags/pe.png'},
              {code:'us', es:'Estados Unidos',  en:'United States',  src:'assets/flags/us.svg'},
              {code:'ec', es:'Ecuador',         en:'Ecuador',        src:'assets/flags/ec.webp'},
              {code:'ve', es:'Venezuela',       en:'Venezuela',      src:'assets/flags/ve.webp'},
              {code:'ar', es:'Argentina',       en:'Argentina',      src:'assets/flags/ar.webp'},
              {code:'cl', es:'Chile',           en:'Chile',          src:'assets/flags/cl.webp'},
              {code:'gh', es:'Ghana',           en:'Ghana',          src:'assets/flags/gh.png'},
            ]).flat()
          ].map((f, i) => (
            <div key={i} className="pcc-reach-item" style={{ display:'inline-flex', alignItems:'center', gap: 18, flex:'0 0 auto' }}>
              <img src={f.src} alt="" width="44" height="30" loading="lazy" decoding="async"
                   style={{ display:'block', objectFit:'cover', width: 44, height: 30, border:'1px solid var(--pcc-gray-100)' }}/>
              <span style={{ fontFamily:'var(--font-display)', fontSize:'clamp(28px, 3vw, 44px)', fontWeight: 500, letterSpacing:'-0.025em', color:'var(--fg-1)', lineHeight: 1 }}>
                {lang==='es'?f.es:f.en}
              </span>
              <span style={{ width: 6, height: 6, borderRadius:'50%', background:'var(--accent)', marginLeft: 18, opacity: 0.5 }}></span>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CIERRE — video de fondo (ambiental, generado) + llamado a contacto */}
    <section style={{ background:'var(--pcc-ink)', color:'#fff', position:'relative', overflow:'hidden' }}>
      <BgVideo className="pcc-cta-bg" src="assets/video/cta-pipeline.mp4" poster="assets/video/cta-pipeline-poster.webp"/>
      <div aria-hidden="true" className="pcc-cta-shade"/>
      <Container wide className="pcc-cta-pad" style={{ position:'relative', paddingTop: 140, paddingBottom: 140 }}>
        <Reveal kind="up" style={{ maxWidth: 1100 }}>
          <Eyebrow dark>{lang === 'es' ? 'CONTACTO DIRECTO' : 'DIRECT LINE'}</Eyebrow>
          <h2 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(36px, 5vw, 76px)', lineHeight: 1.05, letterSpacing:'-0.025em', margin:'0 0 28px', color:'#fff', textWrap:'balance' }}>
            {C.ctaBig}
          </h2>
          <p style={{ fontSize: 18, lineHeight: 1.6, color:'rgba(255,255,255,0.78)', maxWidth: 680, marginBottom: 40 }}>{C.ctaBigSub}</p>
          <div style={{ display:'flex', gap: 12, flexWrap:'wrap' }}>
            <Button variant="primary" href="#contact" onClick={go('contact')} icon="arrow-right">{lang === 'es' ? 'Iniciar conversación' : 'Start conversation'}</Button>
            <Button variant="outlineDark" href="#experience" onClick={go('experience')}>{lang === 'es' ? 'Ver casos de estudio' : 'See case studies'}</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  </>;
}

window.HomePage = HomePage;
