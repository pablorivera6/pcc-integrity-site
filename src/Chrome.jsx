/* global React */
function Nav({ current, onNav, lang, setLang }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const C = window.PCC_CONTENT[lang].nav;
  const items = [
    { id: 'home', label: C.home },
    { id: 'about', label: C.about },
    { id: 'services', label: C.services },
    { id: 'supply', label: C.supply },
    { id: 'experience', label: C.experience },
    { id: 'esg', label: C.esg },
    { id: 'contact', label: C.contact },
  ];

  // Los enlaces llevan href real (#seccion): funcionan con teclado, clic derecho y lectores de pantalla.
  const go = (id) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; // abrir en pestaña nueva
    e.preventDefault();
    onNav(id);
    setMenuOpen(false);
  };

  // Sombra bajo la barra cuando la página ya se desplazó
  React.useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; setScrolled(window.scrollY > 8); });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Menú móvil: bloquea el scroll del fondo, cierra con Escape y al agrandar la ventana
  React.useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 1180) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const tagline = lang === 'es' ? 'Protección Catódica · Est. 1978' : 'Cathodic Protection · Est. 1978';

  return (
    <>
      <nav className={'pcc-nav pcc-nav-enter' + (scrolled ? ' is-scrolled' : '')} aria-label={lang === 'es' ? 'Principal' : 'Main'}>
        <Container wide style={{ height: '100%', display:'flex', alignItems:'center', justifyContent:'space-between', gap: 24 }}>
          <a href="#home" onClick={go('home')} className="pcc-logo-link pcc-plain" aria-label="PCC Integrity" style={{ display:'flex', alignItems:'center', gap: 16, flexShrink: 0, minWidth: 0 }}>
            <img src="assets/logo-pcc-mark-sm.webp" alt="" width="41" height="56" className="pcc-brand-mark" style={{ height: 56, width: 'auto', display: 'block' }}/>
            <div className="pcc-brand-text" style={{ borderLeft: '1px solid var(--border)', paddingLeft: 16, minWidth: 0 }}>
              <div className="pcc-brand-name" style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, letterSpacing: '0.05em', color: 'var(--fg-1)', lineHeight: 1, whiteSpace:'nowrap' }}>PCC INTEGRITY</div>
              <div className="pcc-brand-tag" style={{ fontFamily:'var(--font-body)', fontSize: 9.5, color: 'var(--fg-3)', letterSpacing: '0.22em', textTransform:'uppercase', marginTop: 6, fontWeight: 600, whiteSpace:'nowrap' }}>{tagline}</div>
            </div>
          </a>
          <ul className="pcc-nav-links" style={{ listStyle:'none', display:'flex', gap: 26, margin:0, padding:0, flex: 1, justifyContent:'center' }}>
            {items.map(i => (
              <li key={i.id}>
                <a href={'#' + i.id} onClick={go(i.id)} className="pcc-nav-link" aria-current={current === i.id ? 'page' : undefined}>{i.label}</a>
              </li>
            ))}
          </ul>
          <div className="pcc-nav-right" style={{ display:'flex', alignItems:'center', gap: 16, flexShrink: 0 }}>
            <div role="group" aria-label={lang === 'es' ? 'Idioma' : 'Language'} style={{ display:'flex', alignItems:'center', fontSize: 12, fontFamily:'var(--font-mono)', letterSpacing:'0.08em' }}>
              <button className="pcc-lang-btn" onClick={() => setLang('es')} aria-pressed={lang === 'es'} aria-label="Español">ES</button>
              <span aria-hidden="true" style={{ color: 'var(--fg-4)' }}>/</span>
              <button className="pcc-lang-btn" onClick={() => setLang('en')} aria-pressed={lang === 'en'} aria-label="English">EN</button>
            </div>
            <a href="#contact" onClick={go('contact')} className="pcc-btn pcc-btn--primary pcc-cta-btn" style={{ height: 42, padding:'0 20px', fontSize: 12.5, letterSpacing:'0.04em' }}>
              <span>{C.cta}</span>
              <Icon name="arrow-right" size={14} className="pcc-btn-arrow"/>
            </a>
          </div>
          <button
            className="pcc-hamburger"
            onClick={() => setMenuOpen(o => !o)}
            aria-expanded={menuOpen}
            aria-controls="pcc-menu"
            aria-label={menuOpen ? (lang === 'es' ? 'Cerrar menú' : 'Close menu') : (lang === 'es' ? 'Abrir menú' : 'Open menu')}
          >
            <Icon name={menuOpen ? 'x' : 'menu'} size={26}/>
          </button>
        </Container>
      </nav>

      {menuOpen && (
        <div id="pcc-menu" className="pcc-menu">
          {items.map((i, k) => (
            <a key={i.id} href={'#' + i.id} onClick={go(i.id)} className="pcc-menu-link" style={{ '--i': k }}
               aria-current={current === i.id ? 'page' : undefined}>{i.label}</a>
          ))}
          <div role="group" aria-label={lang === 'es' ? 'Idioma' : 'Language'} style={{ '--i': items.length, marginTop: 20, display:'flex', alignItems:'center', gap: 8, fontFamily:'var(--font-mono)', fontSize: 15, letterSpacing:'0.1em' }}>
            <button onClick={() => setLang('es')} aria-pressed={lang === 'es'} style={{ background:'none', border:'none', cursor:'pointer', font:'inherit', letterSpacing:'inherit', padding:'10px 8px', color: lang === 'es' ? 'var(--accent)' : 'rgba(255,255,255,0.55)', fontWeight: lang === 'es' ? 700 : 400 }}>ES</button>
            <span aria-hidden="true" style={{ color:'rgba(255,255,255,0.3)' }}>/</span>
            <button onClick={() => setLang('en')} aria-pressed={lang === 'en'} style={{ background:'none', border:'none', cursor:'pointer', font:'inherit', letterSpacing:'inherit', padding:'10px 8px', color: lang === 'en' ? 'var(--accent)' : 'rgba(255,255,255,0.55)', fontWeight: lang === 'en' ? 700 : 400 }}>EN</button>
          </div>
          <a href="#contact" onClick={go('contact')} className="pcc-btn pcc-btn--primary" style={{ '--i': items.length + 1, marginTop: 16, padding:'14px 36px', fontSize: 14, letterSpacing:'0.06em' }}>
            <span>{C.cta}</span>
            <Icon name="arrow-right" size={16} className="pcc-btn-arrow"/>
          </a>
        </div>
      )}
    </>
  );
}

function Footer({ lang, onNav }) {
  const C = window.PCC_CONTENT[lang];
  const D = window.PCC_DATA;
  const go = (id) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    onNav(id);
  };
  // Solo se muestran las redes que tienen una dirección real en content.js
  const social = (D.social || []).filter(s => s.url);
  const head = { fontSize: 11, letterSpacing:'0.18em', textTransform:'uppercase', color:'#fff', fontWeight: 600, marginBottom: 18 };
  const list = { listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap: 10 };
  return (
    <footer style={{ background:'var(--pcc-ink)', color:'rgba(255,255,255,0.72)', paddingTop: 80 }}>
      <Container wide>
        <Reveal as="div" kind="fade" stagger className="pcc-footer-grid" style={{ display:'grid', gridTemplateColumns:'1.4fr repeat(3, 1fr)', gap: 56, paddingBottom: 56 }}>
          <Reveal as="div" kind="up">
            <div style={{ display:'flex', alignItems:'center', gap: 16, marginBottom: 24 }}>
              <LogoMark size={64} variant="white"/>
              <div style={{ borderLeft: '1px solid rgba(255,255,255,0.18)', paddingLeft: 16 }}>
                <div style={{ fontFamily:'var(--font-display)', fontSize: 26, fontWeight: 700, color:'#fff', letterSpacing:'0.05em', lineHeight: 1 }}>PCC INTEGRITY</div>
                <div style={{ fontSize: 11, letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(255,255,255,0.6)', marginTop: 7, fontWeight: 600 }}>{lang === 'es' ? 'Protección Catódica · Est. 1978' : 'Cathodic Protection · Est. 1978'}</div>
              </div>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.65, maxWidth: 360, margin: '0 0 24px', color:'rgba(255,255,255,0.68)' }}>
              {C.footer.tagline} {lang === 'es' ? 'Más de 48 años protegiendo infraestructura crítica en Colombia, Perú y Estados Unidos.' : 'Over 48 years protecting critical infrastructure in Colombia, Peru and the United States.'}
            </p>
            {social.length > 0 && (
              <div style={{ display:'flex', gap: 12 }}>
                {social.map(s => (
                  <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="pcc-social" aria-label={s.label}>
                    <Icon name={s.id} size={15}/>
                  </a>
                ))}
              </div>
            )}
          </Reveal>
          <Reveal as="div" kind="up">
            <div style={head}>{C.footer.services}</div>
            <ul style={list}>
              {D.industries.map(it => <li key={it.id}><a href="#services" onClick={go('services')} className="pcc-foot-link">{lang === 'es' ? it.esName : it.enName}</a></li>)}
            </ul>
          </Reveal>
          <Reveal as="div" kind="up">
            <div style={head}>{C.footer.products}</div>
            <ul style={list}>
              {D.products.map(it => <li key={it.sku}><a href="#supply" onClick={go('supply')} className="pcc-foot-link">{lang === 'es' ? it.esName : it.enName}</a></li>)}
            </ul>
          </Reveal>
          <Reveal as="div" kind="up">
            <div style={head}>{C.footer.company}</div>
            <ul style={list}>
              <li><a href="#about" onClick={go('about')} className="pcc-foot-link">{C.nav.about}</a></li>
              <li><a href="#experience" onClick={go('experience')} className="pcc-foot-link">{C.nav.experience}</a></li>
              <li><a href="#esg" onClick={go('esg')} className="pcc-foot-link">{C.nav.esg}</a></li>
              <li><a href="#esg" onClick={go('esg')} className="pcc-foot-link">HSEQ</a></li>
              <li><a href="#contact" onClick={go('contact')} className="pcc-foot-link">{lang === 'es' ? 'Trabaja con nosotros' : 'Careers'}</a></li>
            </ul>
          </Reveal>
        </Reveal>
        <div className="pcc-footer-bottom" style={{ paddingTop: 24, paddingBottom: 28, borderTop:'1px solid rgba(255,255,255,0.1)', display:'flex', justifyContent:'space-between', alignItems:'center', fontSize: 12, color:'rgba(255,255,255,0.55)', flexWrap:'wrap', gap: 16 }}>
          <span>© 1978–{new Date().getFullYear()} Protección Catódica de Colombia S.A.S. · {C.footer.rights}</span>
          <span style={{ fontFamily:'var(--font-mono)', letterSpacing:'0.06em' }}>NACE INTERNATIONAL · CP-4 · ISO 9001 · ISO 14001 · ISO 45001</span>
        </div>
      </Container>
    </footer>
  );
}

window.Nav = Nav;
window.Footer = Footer;
