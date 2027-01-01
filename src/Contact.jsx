import { useState } from 'react';
import Header from './Header.jsx';

/* Page 7 — Contact / Request pilot CTA.
   Front-end only by design: validates, stores a copy in localStorage, and hands off to the
   visitor's own mail app via mailto:. Nothing is transmitted to any server from this page. */

const ENGINES = ['PostgreSQL', 'MySQL', 'SQL Server', 'Oracle', 'Cloud-managed (AWS/Azure/GCP)', 'Not sure yet'];
const NEXT = [
  ['1 · Discovery call', 'Engine/version, topology, current pain (slow queries, locks, regressions) and SLOs.'],
  ['2 · Read-only pilot', 'Collector identity with read-only permissions; overhead budget agreed and measured (target <2% avg CPU, to validate).'],
  ['3 · Baseline', 'Query fingerprints, plan history and pilot success metrics baselined (pilot targets, measured against your workload).'],
  ['4 · Go / no-go gate', 'Correctness, rollback readiness, kill switch and evidence quality reviewed before any autonomy expands.'],
];

export default function Contact() {
  const [f, setF] = useState({ name: '', email: '', company: '', role: '', engines: [], message: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);

  const set = (k, v) => { setF(s => ({ ...s, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };
  const toggleEngine = n => set('engines', f.engines.includes(n) ? f.engines.filter(x => x !== n) : [...f.engines, n]);

  const summary = d =>
    `QUERYNEX AI pilot request (${d.ref})\nName: ${d.name}\nWork email: ${d.email}\nCompany: ${d.company || '—'}\nRole: ${d.role}\nEngines: ${d.engines.join(', ') || '—'}\nMessage: ${d.message || '—'}`;

  const submit = ev => {
    ev.preventDefault();
    const errs = {};
    if (!f.name.trim()) errs.name = 'Name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errs.email = 'Enter a valid work email';
    if (!f.role) errs.role = 'Select your role';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const d = { ...f, ref: 'QN-' + Date.now().toString(36).toUpperCase(), at: new Date().toISOString() };
    try {
      const saved = JSON.parse(localStorage.getItem('querynex-pilot-requests') || '[]');
      localStorage.setItem('querynex-pilot-requests', JSON.stringify([...saved, d]));
    } catch { /* private mode — mailto handoff still works */ }
    setDone(d);
  };

  const mailto = done
    ? `mailto:pilot@querynex.ai?subject=${encodeURIComponent('Pilot request ' + done.ref)}&body=${encodeURIComponent(summary(done))}`
    : '';

  const copy = async () => {
    try { await navigator.clipboard.writeText(summary(done)); setCopied(true); }
    catch { setCopied(false); }
  };

  return (
    <>
      <Header page="contact" sub={[['#contact-form','Pilot Request'],['#contact-next','What Happens Next']]} />

      <div className="subhero">
        <p className="kicker">Page 7 · Request a pilot</p>
        <h1>Start read-only. Earn autonomy with evidence.</h1>
        <p>Tell us your engine and your worst query problem. Pilots begin in Observe &amp; Recommend mode —
          no production change without validation, approval and a rehearsed rollback.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <section id="contact-form" className="section">
          <p className="kicker">01 · Pilot request</p><h2>Tell us about your database pain</h2>
          {!done ? (
            <form className="pilot-form" onSubmit={submit} noValidate>
              <div className="form-grid">
                <label className="field">Full name *
                  <input value={f.name} onChange={e => set('name', e.target.value)} autoComplete="name" />
                  {errors.name && <small className="err">{errors.name}</small>}</label>
                <label className="field">Work email *
                  <input type="email" value={f.email} onChange={e => set('email', e.target.value)} autoComplete="email" placeholder="you@company.com" />
                  {errors.email && <small className="err">{errors.email}</small>}</label>
                <label className="field">Company<input value={f.company} onChange={e => set('company', e.target.value)} autoComplete="organization" /></label>
                <label className="field">Your role *
                  <select value={f.role} onChange={e => set('role', e.target.value)}>
                    <option value="">Select…</option>
                    <option>DBA / Database Engineer</option><option>DBRE / SRE</option>
                    <option>Application Engineer</option><option>Data Platform Owner</option>
                    <option>Security / Compliance</option><option>Other</option>
                  </select>{errors.role && <small className="err">{errors.role}</small>}</label>
              </div>
              <fieldset className="field"><legend>Database engine(s)</legend>
                <div className="seg wrap-seg" style={{ marginTop: '.4rem' }}>
                  {ENGINES.map(n => <button type="button" key={n} className={f.engines.includes(n) ? 'on' : ''} onClick={() => toggleEngine(n)} aria-pressed={f.engines.includes(n)}>{n}</button>)}
                </div></fieldset>
              <label className="field">What hurts most? (slow queries, locks, regressions, costs…)
                <textarea rows="4" value={f.message} onChange={e => set('message', e.target.value)}
                  placeholder="e.g. p95 on checkout queries jumped after a deploy; locks during nightly batch…" /></label>
              <button className="btn" type="submit">Submit pilot request</button>
              <p className="src">Front-end demo form: your browser validates and saves a copy locally, then hands the
                summary to your own mail app — nothing is sent to a server from this page.</p>
            </form>
          ) : (
            <div className="detail" role="status">
              <h3>✅ Request prepared — ref {done.ref}</h3>
              <p>Your summary is saved in this browser. Finish sending it either way:</p>
              <p className="factory-controls">
                <a className="btn btn-link" href={mailto}>✉️ Send via my mail app</a>
                <button className="btn ghost" onClick={copy}>{copied ? '✓ Copied' : 'Copy summary'}</button>
                <button className="btn ghost" onClick={() => { setDone(null); setF({ name: '', email: '', company: '', role: '', engines: [], message: '' }); }}>New request</button>
              </p>
              <pre className="console" style={{ maxHeight: 'none' }}>{summary(done)}</pre>
            </div>
          )}
        </section>

        <section id="contact-next" className="section">
          <p className="kicker">02 · What happens next</p><h2>From first call to go-live gate</h2>
          <div className="cards">
            {NEXT.map(([t, d]) => <article className="card" key={t}><h3>{t}</h3><p>{d}</p></article>)}
          </div>
          <p className="lead">Pilot prerequisites: authorised telemetry access · a representative test
            environment for higher-risk validation · your SLOs, criticality labels, change windows and approval policies.</p>
          <p><a className="btn btn-link" href="#/demo">▶ Try the Live Demo first</a>{' '}
            <a className="btn btn-link" href="#top">← Introduction</a></p>
        </section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>QUERYNEX AI · Request a Pilot · Correctness first. Evidence always. Controlled autonomy.</p>
      </footer>
    </>
  );
}
