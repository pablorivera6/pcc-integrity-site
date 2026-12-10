/* global React */
function ContactPage({ lang }) {
  const C = window.PCC_CONTENT[lang].contact;
  const D = window.PCC_DATA;
  const { useState } = React;
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [form, setForm] = useState({ first:'', last:'', email:'', company:'', subject:'', message:'', website:'' });
  const F = C.form;

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setFailed(false);
    try {
      const res = await fetch('contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok) throw new Error('send_failed');
      setSent(true);
    } catch (err) {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  // Campo con su etiqueta enlazada (clic en la etiqueta enfoca el campo; la leen los lectores de pantalla)
  const field = (k, label, props = {}) => (
    <div>
      <label className="pcc-label" htmlFor={'cf-' + k}>{label}{props.required && <span aria-hidden="true" style={{ color:'var(--accent)' }}> *</span>}</label>
      {props.multiline
        ? <textarea id={'cf-' + k} name={k} className="pcc-input" style={{ minHeight: 160, resize:'vertical' }} value={form[k]} onChange={set(k)} required={props.required} maxLength={5000}/>
        : <input id={'cf-' + k} name={k} type={props.type || 'text'} autoComplete={props.autoComplete} className="pcc-input" value={form[k]} onChange={set(k)} required={props.required} maxLength={200}/>}
    </div>
  );

  return <>
    <section style={{ background:'#fff', borderBottom:'1px solid var(--border)' }}>
      <Container wide className="pcc-page-header-wrap" style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div className="pcc-page-header" style={{ display:'grid', gridTemplateColumns:'1fr 1.6fr', gap: 80, alignItems:'start' }}>
          <Reveal kind="right">
            <Eyebrow>{C.eyebrow}</Eyebrow>
            <div style={{ fontFamily:'var(--font-mono)', fontSize: 12, color:'var(--fg-4)', letterSpacing:'0.08em', marginTop: 32 }}>{lang === 'es' ? 'RESPUESTA EN 48 H HÁBILES' : '48 BUSINESS HOURS REPLY'}</div>
          </Reveal>
          <Reveal kind="up" delay={120}>
            <h1 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize:'clamp(40px, 5vw, 76px)', lineHeight: 1.04, letterSpacing:'-0.025em', margin:'0 0 32px', textWrap:'balance' }}>{C.title}</h1>
            <p style={{ fontSize: 18, lineHeight: 1.6, color:'var(--fg-3)', maxWidth: 720, margin: 0 }}>{C.sub}</p>
          </Reveal>
        </div>
      </Container>
    </section>

    {/* form + info */}
    <section style={{ background:'#fff' }}>
      <div className="pcc-contact-grid" style={{ display:'grid', gridTemplateColumns:'1.2fr 1fr' }}>
        <Reveal as="div" kind="right" style={{ padding:'80px 64px', borderRight:'1px solid var(--border)' }}>
          {sent ? (
            <div className="pcc-page-fade" role="status" style={{ padding:'80px 0', textAlign:'center' }}>
              <Icon name="check-circle-2" size={48} style={{ color:'var(--accent)' }}/>
              <h3 style={{ fontFamily:'var(--font-display)', fontSize: 28, marginTop: 24 }}>{F.sent}</h3>
            </div>
          ) : (
            <form onSubmit={submit}>
              {/* honeypot anti-spam — oculto para personas, los bots lo rellenan */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
                value={form.website} onChange={e => setForm({...form, website:e.target.value})}
                style={{ position:'absolute', left:'-9999px', width:1, height:1, opacity:0 }}/>
              <div className="pcc-form-row" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 24, marginBottom: 24 }}>
                {field('first', F.first, { required: true, autoComplete: 'given-name' })}
                {field('last', F.last, { required: true, autoComplete: 'family-name' })}
              </div>
              <div className="pcc-form-row" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 24, marginBottom: 24 }}>
                {field('email', F.email, { required: true, type: 'email', autoComplete: 'email' })}
                {field('company', F.company, { autoComplete: 'organization' })}
              </div>
              <div style={{ marginBottom: 24 }}>{field('subject', F.subject)}</div>
              <div style={{ marginBottom: 32 }}>{field('message', F.message, { required: true, multiline: true })}</div>
              {failed && (
                <div role="alert" style={{ display:'flex', alignItems:'flex-start', gap: 10, background:'var(--accent-soft)', border:'1px solid var(--accent)', padding:'14px 16px', marginBottom: 20, fontSize: 13.5, lineHeight: 1.5, color:'var(--accent-deep)' }}>
                  <Icon name="alert-triangle" size={16} style={{ flexShrink: 0, marginTop: 2 }}/>
                  <span>{F.error}</span>
                </div>
              )}
              <Button variant="primary" type="submit" icon="arrow-right" disabled={sending}>
                {sending ? F.sending : F.send}
              </Button>
            </form>
          )}
        </Reveal>
        <Reveal as="div" kind="left" delay={150} style={{ padding:'80px 64px', background:'var(--bg-2)' }}>
          <Eyebrow>{C.officesTitle}</Eyebrow>
          <Reveal as="div" kind="fade" stagger style={{ display:'flex', flexDirection:'column', gap: 32, marginTop: 32 }}>
            {D.offices.map(o => (
              <Reveal as="div" kind="up" key={o.country} style={{ paddingBottom: 32, borderBottom:'1px solid var(--border)' }}>
                <div style={{ display:'flex', alignItems:'center', gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 24, lineHeight: 1 }}>{o.flag}</span>
                  <h3 style={{ fontFamily:'var(--font-display)', fontWeight: 600, fontSize: 22, margin: 0, color:'var(--fg-1)' }}>{o.country}</h3>
                </div>
                <div style={{ fontSize: 14, color:'var(--fg-3)', lineHeight: 1.6, marginBottom: 12 }}>{o.addr}</div>
                <a href={`mailto:${o.email}`} style={{ fontSize: 14, display:'block', marginBottom: 4 }}>{o.email}</a>
                <div style={{ fontFamily:'var(--font-mono)', fontSize: 13, color:'var(--fg-2)' }}>{o.phone}</div>
                {o.mobile && <div style={{ fontFamily:'var(--font-mono)', fontSize: 13, color:'var(--fg-2)' }}>{o.mobile}</div>}
              </Reveal>
            ))}
          </Reveal>
          <Reveal kind="up" delay={300} style={{ marginTop: 32 }}>
            <div style={{ fontFamily:'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing:'0.14em', textTransform:'uppercase', color:'var(--fg-4)', marginBottom: 8 }}>{C.careersTitle}</div>
            <p style={{ fontSize: 14, color:'var(--fg-3)', lineHeight: 1.55, margin:'0 0 8px' }}>{C.careersBody}</p>
            <a href="mailto:careers@pccintegrity.com" style={{ fontSize: 14 }}>careers@pccintegrity.com</a>
          </Reveal>
        </Reveal>
      </div>
    </section>
  </>;
}

window.ContactPage = ContactPage;
