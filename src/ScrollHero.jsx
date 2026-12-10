/* global React */
// Portada con animación ligada al scroll ("scrollytelling").
// La sección es alta; dentro, un escenario queda fijo en pantalla mientras se baja. El avance
// del scroll (0 → 1) mueve la historia:
//   1. Tubería de acero limpia + titular
//   2. La corrosión avanza sobre el acero
//   3. La corriente de protección catódica recorre la tubería y detiene la corrosión
//   4. Estructura protegida (criterio -0,850 V vs Cu/CuSO4)
// Todo se dibuja en un canvas (sin imágenes ni video): nítido en cualquier pantalla y muy liviano.
// Con "reducir movimiento" no hay escenario fijo: portada estática con la tubería protegida.

const SH_WIN = [               // [entra desde, entra hasta, sale desde, sale hasta] en avance 0..1
  [-1, -1, 0.15, 0.21],
  [0.24, 0.30, 0.44, 0.50],
  [0.53, 0.59, 0.75, 0.81],
  [0.84, 0.90, 2, 2],
];
const SH_NATIVE = 0.58, SH_PROT = 0.95, SH_CRIT = 0.85;   // potenciales (V, valor absoluto)

const shClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shSmooth = (a, b, v) => { const x = shClamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Ruido de valor en varias octavas, repetible en horizontal (para poder enlosar la textura).
function shNoise(w, h, cells, seed) {
  const out = new Float32Array(w * h);
  const rnd = (ix, iy, o) => { const v = Math.sin(ix * 127.1 + iy * 311.7 + o * 74.7 + seed * 19.19) * 43758.5453; return v - Math.floor(v); };
  let amp = 1, total = 0;
  for (let o = 0; o < 5; o++) {
    const cx = cells * Math.pow(2, o);
    const cy = Math.max(1, Math.round(cx * h / w));
    for (let y = 0; y < h; y++) {
      const fy = y / h * cy, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const fx = x / w * cx, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
        const x1 = (ix + 1) % cx;
        const a = rnd(ix, iy, o), b = rnd(x1, iy, o), c = rnd(ix, iy + 1, o), d = rnd(x1, iy + 1, o);
        out[y * w + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
      }
    }
    total += amp; amp *= 0.5;
  }
  let mn = Infinity, mx = -Infinity;
  for (let i = 0; i < out.length; i++) { out[i] /= total; if (out[i] < mn) mn = out[i]; if (out[i] > mx) mx = out[i]; }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - mn) / (mx - mn);
  return out;
}

function ScrollHero({ lang, onNav }) {
  const { useEffect, useRef, useState } = React;
  const C = window.PCC_CONTENT[lang].home;
  const es = lang === 'es';
  const go = (id) => navClick(onNav, id);
  const wrapRef = useRef(null), stageRef = useRef(null), canvasRef = useRef(null), readRef = useRef(null);
  const [active, setActive] = useState(0);
  const [phase, setPhase] = useState(0);            // 0 natural · 1 polarizando · 2 protegido
  const reduce = prefersReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current, stage = stageRef.current, canvas = canvasRef.current;
    if (!wrap || !stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const chEls = Array.from(wrap.querySelectorAll('.pcc-scrolly-ch'));
    let W = 0, H = 0, navH = 0;

    // ── Textura de óxido (enlosable): el ruido decide dónde aparece primero la corrosión
    const TW = 1536, TH = 192;
    const grow = shNoise(TW, TH, 9, 3), tone = shNoise(TW, TH, 22, 11);
    const rust = document.createElement('canvas'); rust.width = TW; rust.height = TH;
    const rctx = rust.getContext('2d');
    const img = rctx.createImageData(TW, TH);
    for (let i = 0; i < TW * TH; i++) {
      const n = grow[i], k = tone[i];
      const old = shSmooth(0.55, 0.95, n);                       // lo que se oxida primero se ve más oscuro
      const grain = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 14;
      img.data[i * 4]     = shClamp((106 + 74 * k) * (1 - 0.48 * old) + grain, 0, 255);
      img.data[i * 4 + 1] = shClamp((50 + 42 * k) * (1 - 0.52 * old) + grain * 0.6, 0, 255);
      img.data[i * 4 + 2] = shClamp((22 + 14 * k) * (1 - 0.5 * old) + grain * 0.3, 0, 255);
    }
    let rustLevel = -1;
    const setRust = (c) => {
      const q = Math.round(c * 400) / 400;
      if (q === rustLevel) return;
      rustLevel = q;
      const thr = 1.04 - q * 0.68;
      for (let i = 0; i < TW * TH; i++) {
        const y = (i / TW) | 0;
        const n = grow[i] + 0.07 * (y / TH - 0.4);               // algo más de óxido hacia la parte baja
        const a = shClamp((n - (thr - 0.04)) / 0.1, 0, 1);
        img.data[i * 4 + 3] = a * a * (3 - 2 * a) * 247;
      }
      rctx.putImageData(img, 0, 0);
    };

    // ── Textura de acero cepillado
    const steel = document.createElement('canvas'); steel.width = 512; steel.height = 96;
    const sctx = steel.getContext('2d');
    for (let i = 0; i < 150; i++) {
      const r = (Math.sin(i * 91.7) * 43758.5453) % 1, r2 = (Math.sin(i * 17.3) * 9631.11) % 1;
      sctx.fillStyle = (i % 2 ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + (0.03 + Math.abs(r2) * 0.07) + ')';
      sctx.fillRect(0, Math.abs(r) * 96, 512, 1);
    }

    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');

    const resize = () => {
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      navH = parseFloat(getComputedStyle(stage).top) || 0;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(stage);

    const progress = () => {
      if (reduce) return 1;
      const total = wrap.offsetHeight - stage.offsetHeight;
      return total > 0 ? shClamp((navH - wrap.getBoundingClientRect().top) / total, 0, 1) : 0;
    };

    let lastP = -1, lastActive = -1, lastPhase = -1;
    const syncDom = (p, s) => {
      if (p === lastP) return;
      lastP = p;
      let best = 0, bestO = -1;
      chEls.forEach((el, i) => {
        if (reduce) return;
        const w = SH_WIN[i];
        const a = w[0] < 0 ? 1 : shSmooth(w[0], w[1], p), b = shSmooth(w[2], w[3], p);
        const o = Math.min(a, 1 - b);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - a) * 28 - b * 28).toFixed(1)}px, 0)`;
        el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
        if (o > bestO) { bestO = o; best = i; }
      });
      if (best !== lastActive) { lastActive = best; setActive(best); }
      const v = SH_NATIVE + (SH_PROT - SH_NATIVE) * s;
      if (readRef.current) readRef.current.textContent = '−' + v.toFixed(3).replace('.', es ? ',' : '.') + ' V';
      const ph = s <= 0 ? 0 : (v >= SH_CRIT ? 2 : 1);
      if (ph !== lastPhase) { lastPhase = ph; setPhase(ph); }
    };

    const draw = (t) => {
      const p = progress();
      const c = shSmooth(0.17, 0.5, p);                 // corrosión
      const s = shSmooth(0.54, 0.82, p);                // barrido de protección
      const aAn = shSmooth(0.47, 0.56, p);              // lecho de ánodos
      const aCur = shSmooth(0.54, 0.62, p);             // corriente
      syncDom(p, s);

      const mobile = W < 860;
      const pipeH = shClamp(H * (mobile ? 0.13 : 0.17), mobile ? 64 : 96, mobile ? 110 : 176);
      const cy = H * (mobile ? 0.66 : 0.6);
      const top = cy - pipeH / 2, bot = cy + pipeH / 2;
      const travel = p * W * (mobile ? 1.5 : 0.9);      // la cámara recorre la tubería al bajar
      const sx = -0.06 * W + s * 1.12 * W;              // posición de la línea de protección

      ctx.clearRect(0, 0, W, H);

      // Luz ambiente detrás de la tubería
      const amb = ctx.createRadialGradient(W * 0.6, cy, 0, W * 0.6, cy, Math.max(W, H) * 0.6);
      amb.addColorStop(0, 'rgba(255,255,255,0.05)'); amb.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = amb; ctx.fillRect(0, 0, W, H);

      // Sombra bajo la tubería
      const sh = ctx.createLinearGradient(0, bot, 0, bot + pipeH * 0.55);
      sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sh; ctx.fillRect(0, bot, W, pipeH * 0.55);

      // Cuerpo de acero (cilindro)
      const body = ctx.createLinearGradient(0, top, 0, bot);
      body.addColorStop(0, '#1b1f24'); body.addColorStop(0.06, '#3b424a'); body.addColorStop(0.24, '#c4cad1');
      body.addColorStop(0.42, '#858d96'); body.addColorStop(0.62, '#4d545c'); body.addColorStop(0.84, '#262b31');
      body.addColorStop(0.94, '#343a41'); body.addColorStop(1, '#121518');
      ctx.fillStyle = body; ctx.fillRect(0, top, W, pipeH);

      // Cepillado del acero
      ctx.globalAlpha = 0.32;
      for (let x = -(travel % 512); x < W; x += 512) ctx.drawImage(steel, x, top, 512, pipeH);
      ctx.globalAlpha = 1;

      // Destello que recorre el brillo del acero
      if (!reduce) {
        const gx = ((t * 0.00011) % 1.7 - 0.35) * W;
        const gl = ctx.createLinearGradient(gx - 220, 0, gx + 220, 0);
        gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.16)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gl; ctx.fillRect(gx - 220, top + pipeH * 0.14, 440, pipeH * 0.2);
      }

      // Cordones de soldadura
      const gap = shClamp(W * 0.46, 380, 760);
      for (let k = Math.floor(travel / gap) - 1; k * gap - travel < W + 20; k++) {
        const x = k * gap + gap * 0.32 - travel;
        if (x < -20) continue;
        ctx.fillStyle = body; ctx.fillRect(x - 5, top - 1.5, 10, pipeH + 3);
        ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x - 5, top - 1.5, 10, pipeH + 3);
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 6.5, top, 1.5, pipeH); ctx.fillRect(x + 5, top, 1.5, pipeH);
      }

      // Óxido: crece con el scroll y se retira detrás de la línea de protección
      if (c > 0.002 && s < 0.999) {
        setRust(c);
        const td = Math.min(dpr, 1.5);
        const tw = Math.max(1, Math.round(W * td)), th = Math.max(1, Math.round(pipeH * td));
        if (tmp.width !== tw || tmp.height !== th) { tmp.width = tw; tmp.height = th; }
        tctx.setTransform(td, 0, 0, td, 0, 0);
        tctx.globalCompositeOperation = 'source-over';
        tctx.clearRect(0, 0, W, pipeH);
        const tileW = TW * (pipeH / TH);
        for (let x = -(travel % tileW); x < W; x += tileW) tctx.drawImage(rust, x, 0, tileW, pipeH);
        // volumen: el óxido también se oscurece hacia los bordes del cilindro
        tctx.globalCompositeOperation = 'source-atop';
        const vol = tctx.createLinearGradient(0, 0, 0, pipeH);
        vol.addColorStop(0, 'rgba(0,0,0,0.62)'); vol.addColorStop(0.2, 'rgba(0,0,0,0)'); vol.addColorStop(0.3, 'rgba(255,214,170,0.1)');
        vol.addColorStop(0.5, 'rgba(0,0,0,0.05)'); vol.addColorStop(1, 'rgba(0,0,0,0.7)');
        tctx.fillStyle = vol; tctx.fillRect(0, 0, W, pipeH);
        if (s > 0) {
          tctx.globalCompositeOperation = 'destination-out';
          const er = tctx.createLinearGradient(sx - 110, 0, sx, 0);
          er.addColorStop(0, 'rgba(0,0,0,1)'); er.addColorStop(1, 'rgba(0,0,0,0)');
          tctx.fillStyle = er; tctx.fillRect(0, 0, Math.max(0, sx), pipeH);
        }
        ctx.drawImage(tmp, 0, 0, tw, th, 0, top, W, pipeH);
      }

      // Filos de la tubería
      ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, top, W, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, bot - 1, W, 1);

      // Lecho de ánodos + corriente hacia la estructura
      if (aAn > 0.01) {
        const n = 3, ag = shClamp(W * 0.085, 64, 130);
        const room = H - bot - (mobile ? 96 : 78);
        const ah = shClamp(room * 0.42, 26, 62), aw = 9;
        const ay = bot + room * 0.5 - ah * 0.1;
        const bx = W * (mobile ? 0.5 : 0.68) - (p - 0.66) * W * 0.14 - ag;
        ctx.save();
        if (aCur > 0.01) {
          ctx.lineWidth = 1.2; ctx.setLineDash([3, 7]);
          if (!reduce) ctx.lineDashOffset = t * 0.018;
          ctx.strokeStyle = `rgba(226,36,80,${0.78 * aCur})`;
          for (let i = 0; i < n; i++) {
            const ax = bx + i * ag;
            [-0.62, 0, 0.62].forEach((d) => {
              const ex = ax + d * ag;
              ctx.beginPath(); ctx.moveTo(ax, ay - 3);
              ctx.quadraticCurveTo(ax + d * ag * 0.15, (ay + bot) / 2, ex, bot + 5);
              ctx.stroke();
            });
          }
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = aAn;
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1;
        ctx.beginPath();                                              // cable colector hacia el rectificador
        for (let i = 0; i < n; i++) { const ax = bx + i * ag; ctx.moveTo(ax, ay + ah); ctx.lineTo(ax, ay + ah + 11); }
        ctx.moveTo(bx, ay + ah + 11); ctx.lineTo(W, ay + ah + 11);
        ctx.stroke();
        for (let i = 0; i < n; i++) {
          const ax = bx + i * ag;
          const g = ctx.createLinearGradient(ax - aw / 2, 0, ax + aw / 2, 0);
          g.addColorStop(0, '#23272d'); g.addColorStop(0.45, '#5a616a'); g.addColorStop(1, '#1c2025');
          ctx.fillStyle = g;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(ax - aw / 2, ay, aw, ah, aw / 2); else ctx.rect(ax - aw / 2, ay, aw, ah);
          ctx.fill(); ctx.stroke();
        }
        ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText(es ? 'LECHO DE ÁNODOS' : 'ANODE GROUNDBED', bx - aw / 2, ay + ah + 30);
        ctx.restore();
      }

      // Zona ya protegida: filo rojo y corriente recorriendo la superficie
      if (s > 0) {
        const px = Math.min(W, Math.max(0, sx));
        const pulse = reduce ? 0.6 : 0.52 + 0.1 * Math.sin(t * 0.002);
        ctx.save();
        ctx.shadowColor = '#d50032'; ctx.shadowBlur = 12;
        ctx.strokeStyle = `rgba(226,36,80,${pulse})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, top - 3.5); ctx.lineTo(px, top - 3.5); ctx.moveTo(0, bot + 3.5); ctx.lineTo(px, bot + 3.5); ctx.stroke();
        ctx.restore();
        if (!reduce) {
          ctx.fillStyle = 'rgba(255,186,198,0.85)';
          for (let i = 0; i < 12; i++) {
            const ph = (Math.abs(Math.sin(i * 53.3)) + t * 0.00004 * (0.6 + (i % 5) * 0.2)) % 1;
            ctx.fillRect(ph * px - 5, (i % 2 ? top - 4.5 : bot + 2.5), 10, 2);
          }
        }
      }

      // Línea de protección en movimiento
      if (s > 0 && s < 1) {
        const trW = Math.min(260, W * 0.3);
        const tr = ctx.createLinearGradient(sx - trW, 0, sx, 0);
        tr.addColorStop(0, 'rgba(213,0,50,0)'); tr.addColorStop(1, 'rgba(255,84,116,0.34)');
        ctx.fillStyle = tr; ctx.fillRect(sx - trW, top - 6, trW, pipeH + 12);
        ctx.save();
        ctx.shadowColor = '#d50032'; ctx.shadowBlur = 26;
        ctx.fillStyle = 'rgba(255,232,238,0.96)'; ctx.fillRect(sx - 1, top - 12, 2, pipeH + 24);
        ctx.restore();
      }
    };

    // Solo dibuja mientras el escenario está en pantalla
    const loop = visibleLoop(canvas, draw);
    const redraw = () => draw(performance.now());
    if (reduce) { window.addEventListener('resize', redraw); if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw); }
    return () => { loop.stop(); ro.disconnect(); window.removeEventListener('resize', redraw); };
  }, [es, reduce]);

  const chProps = (i) => ({
    className: 'pcc-scrolly-ch',
    'data-ch': i,
    'aria-hidden': !reduce && active !== i ? true : undefined,
    inert: !reduce && active !== i ? '' : undefined,          // lo que no se ve no recibe foco ni clics
  });
  const steps = es
    ? [
        { k: '01 · El problema', t: ['El acero expuesto', 'vuelve a ser óxido.'], p: 'Enterrado o sumergido, el acero pierde metal todos los días. Sin control, la corrosión termina en fugas, paradas no programadas y reemplazos anticipados.' },
        { k: '02 · La solución', t: ['Una corriente controlada', 'detiene la corrosión.'], p: 'Ánodos y rectificadores entregan corriente continua a la estructura y la convierten en cátodo: el acero deja de perder metal.' },
        { k: '03 · El resultado', t: ['Estructura protegida,', 'verificada en campo.'], p: 'Medimos el potencial en campo hasta cumplir el criterio de protección: −0,850 V frente a Cu/CuSO₄, según NACE SP0169.' },
      ]
    : [
        { k: '01 · The problem', t: ['Exposed steel', 'turns back into rust.'], p: 'Buried or submerged, steel loses metal every day. Left alone, corrosion ends in leaks, unplanned shutdowns and early replacement.' },
        { k: '02 · The solution', t: ['A controlled current', 'stops corrosion.'], p: 'Anodes and rectifiers feed direct current to the structure and turn it into a cathode: the steel stops losing metal.' },
        { k: '03 · The result', t: ['A protected structure,', 'verified in the field.'], p: 'We measure potentials in the field until the protection criterion is met: −0.850 V vs. Cu/CuSO₄, per NACE SP0169.' },
      ];
  const phaseLabel = es ? ['Potencial natural', 'Polarizando', 'Protegido'] : ['Native potential', 'Polarizing', 'Protected'];

  return (
    <section ref={wrapRef} data-screen-label="Home/ScrollHero" className={'pcc-scrolly' + (reduce ? ' is-static' : '')}>
      <div ref={stageRef} className="pcc-scrolly-stage">
        <canvas ref={canvasRef} className="pcc-scrolly-canvas" aria-hidden="true"/>

        <Container wide className="pcc-scrolly-text">
          <div className="pcc-scrolly-chs">
            <div {...chProps(0)}>
              <div>
                <div className="pcc-hero-in" style={{ '--d': '0ms' }}><Eyebrow dark>{C.eyebrow}</Eyebrow></div>
                <h1 className="pcc-hero-title pcc-scrolly-title">
                  <SplitWords baseDelay={80} step={38} parts={[
                    { text: C.hTitleA }, { text: C.hTitleB, accent: true }, { text: C.hTitleC || '' },
                  ]}/>
                </h1>
              </div>
              <div className="pcc-scrolly-side">
                <p className="pcc-hero-in pcc-hero-lead pcc-scrolly-lead--long" style={{ '--d': '480ms' }}>{C.hSub}</p>
                <div className="pcc-hero-in pcc-scrolly-cta" style={{ '--d': '580ms' }}>
                  <Button variant="primary" href="#contact" onClick={go('contact')} icon="arrow-right">{C.ctaPrimary}</Button>
                  <Button variant="outlineDark" href="#services" onClick={go('services')}>{C.ctaSecondary}</Button>
                </div>
              </div>
            </div>

            {steps.map((st, i) => (
              <div key={i} {...chProps(i + 1)}>
                <div>
                  <div className="pcc-hero-kicker">{st.k}</div>
                  <h2 className="pcc-hero-title pcc-scrolly-title">{st.t[0]} <span style={{ color: 'var(--accent)' }}>{st.t[1]}</span></h2>
                </div>
                <div className="pcc-scrolly-side">
                  <p className="pcc-hero-lead">{st.p}</p>
                  {i === 2 && (
                    <div className="pcc-scrolly-cta">
                      <Button variant="primary" href="#contact" onClick={go('contact')} icon="arrow-right">{C.ctaPrimary}</Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Container>

        <Container wide className="pcc-scrolly-foot">
          <div className="pcc-scrolly-steps" aria-hidden="true">
            {[0, 1, 2, 3].map(i => <i key={i} className={i <= active ? 'is-on' : ''}/>)}
            <span className={'pcc-scrolly-hint' + (active === 0 ? ' is-on' : '')}>{es ? 'Baje para ver cómo funciona' : 'Scroll to see how it works'}</span>
          </div>
          <div className="pcc-scrolly-read" aria-hidden="true">
            <span className={'pcc-scrolly-phase' + (phase === 2 ? ' is-ok' : '')}>{phaseLabel[phase]}</span>
            <b ref={readRef}>{'−'}{es ? '0,580' : '0.580'} V</b>
            <span>Cu/CuSO{'₄'}</span>
          </div>
        </Container>
      </div>
    </section>
  );
}

window.ScrollHero = ScrollHero;
