/* global React */
/* PCC Integrity — Animation primitives
   - <Reveal>      scroll-reveal vía IntersectionObserver (con escalonado real entre hermanos)
   - <SplitWords>  titular que entra palabra por palabra (máscara)
   - <CountUp>     número que cuenta hasta su valor
   - <Marquee>     carrusel horizontal infinito
   - useInView()   ¿el elemento está en pantalla? (para pausar video)
   - visibleLoop() bucle rAF que se pausa fuera de pantalla (canvas)
   - prefersReducedMotion()
*/

const { useEffect, useRef, useState } = React;

const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Un solo observer compartido para todos los <Reveal>
let _io = null;
function _getIO() {
  if (_io) return _io;
  if (typeof IntersectionObserver === 'undefined') return null;
  _io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        _io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  return _io;
}

function Reveal({ as = 'div', kind = 'up', delay = 0, stagger = false, style, className = '', children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = _getIO();
    if (!io) { el.classList.add('is-in'); return; }
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  const Tag = as;
  // Solo fijamos --reveal-delay en línea cuando se pide un retraso explícito.
  // Si siempre se fijara (aunque fuera 0ms) anularía el escalonado de .pcc-stagger.
  const delayStyle = delay ? { '--reveal-delay': delay + 'ms' } : null;
  return (
    <Tag
      ref={ref}
      data-reveal={kind}
      style={{ ...delayStyle, ...style }}
      className={((stagger ? 'pcc-stagger ' : '') + className).trim()}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Tras un cambio de página: observa lo nuevo y muestra de inmediato lo que ya está en pantalla.
function useAutoReveal(deps = []) {
  useEffect(() => {
    const io = _getIO();
    if (!io) return;
    const els = document.querySelectorAll('[data-reveal]:not(.is-in)');
    els.forEach(el => io.observe(el));
    const id = requestAnimationFrame(() => {
      els.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
      });
    });
    return () => cancelAnimationFrame(id);
  }, deps);
}

// ¿Está el elemento visible en el viewport? Respeta recortes de ancestros (overflow hidden),
// así que también detecta la diapositiva inactiva de un carrusel.
function useInView(ref, { margin = '0px', threshold = 0.01 } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return inView;
}

// Bucle de animación (requestAnimationFrame) que SOLO corre mientras el elemento está en
// pantalla y la pestaña está activa. Con "reducir movimiento" dibuja un único cuadro fijo.
// Devuelve { stop, redraw }.
function visibleLoop(el, frame, { still } = {}) {
  const drawStill = () => frame(still != null ? still : performance.now());
  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    drawStill();
    return { stop() {}, redraw: drawStill };
  }
  let raf = 0, visible = false, running = false;
  const tick = (t) => { frame(t); raf = requestAnimationFrame(tick); };
  const update = () => {
    const should = visible && !document.hidden;
    if (should && !running) { running = true; raf = requestAnimationFrame(tick); }
    else if (!should && running) { running = false; cancelAnimationFrame(raf); }
  };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }, { threshold: 0.01 });
  io.observe(el);
  document.addEventListener('visibilitychange', update);
  return {
    stop() { io.disconnect(); document.removeEventListener('visibilitychange', update); cancelAnimationFrame(raf); running = false; },
    redraw() {},
  };
}

// Titular palabra por palabra. `parts` = [{ text, accent }]; cada palabra sube desde una máscara.
// `play` reinicia la animación cada vez que pasa de false → true (p. ej. al activar una diapositiva).
function SplitWords({ parts, play = true, baseDelay = 0, step = 45 }) {
  let n = 0;
  return (
    <span className={'pcc-split' + (play ? ' is-playing' : '')}>
      {parts.map((p, pi) => p.text.split(' ').filter(Boolean).map((w, wi) => {
        const i = n++;
        return (
          <React.Fragment key={pi + '-' + wi}>
            <span className="pcc-word">
              <span style={{ '--d': (baseDelay + i * step) + 'ms', color: p.accent ? 'var(--accent)' : undefined }}>{w}</span>
            </span>{' '}
          </React.Fragment>
        );
      }))}
    </span>
  );
}

function CountUp({ to, from = 0, duration = 1600, prefix = '', suffix = '', format, style, className }) {
  const ref = useRef(null);
  const [val, setVal] = useState(from);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || started.current) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') { setVal(to); return; }
    let raf;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const animate = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 4); // ease-out-quart
            setVal(from + (to - from) * eased);
            if (t < 1) raf = requestAnimationFrame(animate);
            else setVal(to);
          };
          raf = requestAnimationFrame(animate);
          io.disconnect();
        }
      });
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, from, duration]);

  const display = format ? format(val) : Math.round(val).toString();
  return <span ref={ref} style={{ fontVariantNumeric: 'tabular-nums', ...style }} className={className}>{prefix}{display}{suffix}</span>;
}

// Video de fondo, decorativo: mudo, en bucle, solo se descarga y reproduce cuando está cerca
// de la pantalla. Con "reducir movimiento" o "ahorro de datos" se queda en la imagen fija (poster).
//   active      false = en pausa (p. ej. la diapositiva que no se está mostrando)
//   eager       la imagen fija se carga de inmediato (portada, arriba del todo)
//   prefetchMs  descarga el video pasado ese tiempo aunque aún no esté activo
function BgVideo({ src, poster, className = '', style, active = true, eager = false, prefetchMs = 0 }) {
  const wrap = useRef(null);
  const vid = useRef(null);
  const near = useInView(wrap, { margin: '300px 0px' });
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const reduce = prefersReducedMotion() || !!(navigator.connection && navigator.connection.saveData);
  const on = near && active;
  useEffect(() => { if (on) setLoad(true); }, [on]);
  useEffect(() => {
    if (!prefetchMs) return;
    const id = setTimeout(() => setLoad(true), prefetchMs);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    const v = vid.current;
    if (!v || !load) return;
    if (on) { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else v.pause();
  }, [on, load]);
  return (
    <div ref={wrap} className={('pcc-bgvideo ' + className).trim()} style={style} aria-hidden="true">
      <img src={poster} alt="" loading={eager ? 'eager' : 'lazy'} fetchpriority={eager ? 'high' : undefined} decoding="async"/>
      {!reduce && load && (
        <video ref={vid} src={src} muted loop playsInline preload="auto" tabIndex={-1}
          onPlaying={() => setReady(true)} className={ready ? 'is-ready' : ''}/>
      )}
    </div>
  );
}

function Marquee({ children, speed = 60, style, className = '' }) {
  return (
    <div className={'pcc-marquee ' + className} style={style}>
      <div className="pcc-marquee-track" style={{ animationDuration: speed + 's' }}>
        <div style={{ display:'inline-flex' }}>{children}</div>
        <div style={{ display:'inline-flex' }} aria-hidden>{children}</div>
      </div>
    </div>
  );
}

Object.assign(window, { Reveal, SplitWords, CountUp, Marquee, BgVideo, useAutoReveal, useInView, prefersReducedMotion, visibleLoop });
