/* global React, ReactDOM */
// Aplicación: navegación por secciones (#inicio, #contacto…), idioma y estructura general.

const VIEWS = ['home', 'about', 'services', 'supply', 'experience', 'esg', 'contact'];

const readView = () => {
  const h = window.location.hash.replace('#', '');
  return VIEWS.includes(h) ? h : 'home';
};
const readLang = () => {
  try {
    const l = window.localStorage.getItem('pcc-lang');
    if (l === 'es' || l === 'en') return l;
  } catch (e) { /* almacenamiento bloqueado: se usa español */ }
  return 'es';
};

function App() {
  const { useState, useEffect } = React;
  const [view, setView] = useState(readView);
  const [lang, setLangState] = useState(readLang);
  const [industryFocus, setIndustryFocus] = useState(null);

  // El idioma elegido se recuerda en la próxima visita
  const setLang = (l) => {
    setLangState(l);
    try { window.localStorage.setItem('pcc-lang', l); } catch (e) { /* sin almacenamiento */ }
  };

  const onNav = (id) => {
    if (!VIEWS.includes(id)) return;
    setView(id);
    if (window.location.hash !== '#' + id) window.location.hash = id;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Botones atrás/adelante del navegador y enlaces directos (#contacto, etc.)
  useEffect(() => {
    const onHash = () => setView(readView());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Idioma del documento y título de la pestaña
  useEffect(() => {
    document.documentElement.lang = lang;
    const nav = window.PCC_CONTENT[lang].nav;
    const brand = lang === 'es'
      ? 'PCC Integrity · Ingeniería en protección catódica'
      : 'PCC Integrity · Cathodic protection engineering';
    document.title = view === 'home' ? brand : `${nav[view]} · PCC Integrity`;
  }, [view, lang]);

  // Activa las animaciones de entrada de la página recién mostrada
  useAutoReveal([view, lang]);

  const skip = (e) => {
    e.preventDefault();
    const main = document.getElementById('contenido');
    if (main) main.focus();
  };

  return (
    <div data-screen-label={`PCC Site / ${view}`}>
      <a href="#contenido" onClick={skip} className="pcc-skip">{lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
      <Nav current={view} onNav={onNav} lang={lang} setLang={setLang}/>
      {/* key={view}: cada página entra con una transición suave */}
      <main id="contenido" key={view} className="pcc-view" tabIndex={-1} style={{ outline: 'none' }}>
        {view === 'home'       && <HomePage lang={lang} onNav={onNav} setIndustry={setIndustryFocus}/>}
        {view === 'about'      && <AboutPage lang={lang} onNav={onNav}/>}
        {view === 'services'   && <ServicesPage lang={lang} onNav={onNav} initial={industryFocus}/>}
        {view === 'supply'     && <SupplyPage lang={lang} onNav={onNav}/>}
        {view === 'experience' && <ExperiencePage lang={lang} onNav={onNav}/>}
        {view === 'esg'        && <ESGPage lang={lang} onNav={onNav}/>}
        {view === 'contact'    && <ContactPage lang={lang}/>}
      </main>
      <Footer lang={lang} onNav={onNav}/>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
