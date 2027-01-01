import { useState } from 'react';
import Header from './Header.jsx';

/* Page 9 — Pilot success metrics & scorecard.
   Targets are pilot targets to validate (not guarantees). Scorecard inputs are
   user-entered: illustrative arithmetic only — no results are claimed for any real system. */

const METRICS = [
  { name: 'Time to identify top bottleneck', unit: '% reduction', target: '30–50% reduction', method: 'Incident / investigation timestamps', kind: 'reduce30', hint: 'e.g. 40 = 40% faster than your pre-pilot baseline' },
  { name: 'Time to a validated tuning proposal', unit: '% reduction', target: '50% reduction', method: 'Recommendation lifecycle telemetry', kind: 'reduce50', hint: 'e.g. 55 = 55% faster proposal cycle' },
  { name: 'High-confidence recommendation precision', unit: '%', target: '≥ 85%', method: 'DBA-reviewed outcomes', kind: 'min', limit: 85, hint: 'Share of high-confidence recommendations a DBA accepts as correct/useful' },
  { name: 'False-positive critical alerts', unit: '%', target: '< 5%', method: 'Alert adjudication', kind: 'max', limit: 5, hint: 'Critical alerts adjudicated as not real' },
  { name: 'Change rollback readiness', unit: '%', target: '100% (automated changes)', kind: 'min', limit: 100, hint: 'Automated changes with tested rollback artifact + drill evidence' },
  { name: 'Production change success (eligible canaries)', unit: '%', target: '≥ 98%', method: 'Change outcomes, excluding aborted tests', kind: 'min', limit: 98, hint: 'Eligible canaries that completed without rollback' },
  { name: 'Correctness regressions', unit: 'count', target: 'Zero tolerated', method: 'Semantic / application validation', kind: 'zero', hint: 'Any count above 0 fails the pilot gate outright' },
];

const SAMPLE = [42, 55, 88, 3, 100, 99, 0];

function status(m, v) {
  if (v === '' || v == null || isNaN(+v)) return ['—', ''];
  const x = +v;
  if (m.kind === 'zero') return x === 0 ? ['✓ Meets target', 'ok'] : ['✕ FAIL — zero tolerated', 'bad'];
  if (m.kind === 'min') return x >= m.limit ? ['✓ Meets target', 'ok'] : x >= m.limit * 0.9 ? ['◐ Watch', 'warn'] : ['✕ Below target', 'bad'];
  if (m.kind === 'max') return x < m.limit ? ['✓ Meets target', 'ok'] : x <= m.limit * 1.5 ? ['◐ Watch', 'warn'] : ['✕ Above target', 'bad'];
  const goal = m.kind === 'reduce50' ? 50 : 30; // reduce30..50 range / reduce50
  return x >= goal ? ['✓ Meets target', 'ok'] : x >= goal * 0.6 ? ['◐ Watch', 'warn'] : ['✕ Below target', 'bad'];
}

export default function Metrics() {
  const [vals, setVals] = useState(METRICS.map(() => ''));
  const rows = METRICS.map((m, i) => ({ m, v: vals[i], s: status(m, vals[i]) }));
  const filled = rows.filter(r => r.s[0] !== '—');
  const pass = filled.filter(r => r.s[1] === 'ok').length;
  const fail = filled.filter(r => r.s[1] === 'bad').length;

  return (
    <>
      <Header page="metrics" sub={[['#metrics-targets', 'Pilot Targets'], ['#metrics-scorecard', 'Scorecard'], ['#metrics-notes', 'Measurement Notes']]} />
      <div className="subhero">
        <p className="kicker">Page 9 · Pilot success metrics</p>
        <h1>Targets to prove in pilot — not promises on a slide.</h1>
        <p>Every number below is a pilot target with a named measurement method. Enter your own pilot
          readings in the scorecard to see how a go/no-go review would read them.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <section id="metrics-targets" className="section">
          <p className="kicker">01 · Pilot targets</p><h2>The seven numbers a pilot is judged on</h2>
          <div className="table-scroll"><table>
            <thead><tr><th>Metric</th><th>Pilot target*</th><th>Measured by</th></tr></thead>
            <tbody>{METRICS.map(m => <tr key={m.name}><td>{m.name}</td><td><b>{m.target}</b></td><td>{m.method || 'Rollback artifact + drill evidence'}</td></tr>)}</tbody>
          </table></div>
          <p className="src">*Targets to validate in pilot. Performance improvement itself is workload-specific:
            establish a baseline first, then prove p50/p95/p99, throughput, CPU and I/O on comparable windows.</p>
        </section>

        <section id="metrics-scorecard" className="section">
          <p className="kicker">02 · Scorecard (illustrative)</p><h2>Enter pilot readings — the verdict updates live</h2>
          <div className="factory-controls">
            <button className="btn" onClick={() => setVals(SAMPLE)}>Load illustrative pilot data</button>
            <button className="btn ghost" onClick={() => setVals(METRICS.map(() => ''))}>Clear</button>
            <span className="src">Sample data is invented to demonstrate scoring — it is not any customer’s result.</span>
          </div>
          <div className="table-scroll"><table>
            <thead><tr><th>Metric</th><th>Target</th><th>Your actual</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map(({ m, s }, i) => (
                <tr key={m.name}>
                  <td><b>{m.name}</b><br /><small className="src">{m.hint}</small></td>
                  <td>{m.target}</td>
                  <td><label className="metric-input">
                    <input type="number" min="0" step="any" value={vals[i]} placeholder="—" aria-label={`${m.name} actual (${m.unit})`}
                      onChange={e => setVals(v => v.map((x, j) => j === i ? e.target.value : x))} />
                    <span className="src">{m.unit}</span></label></td>
                  <td><span className={`chip chip-${s[1] || 'none'}`}>{s[0]}</span></td>
                </tr>
              ))}
            </tbody>
          </table></div>
          <div className={`gate-verdict ${fail > 0 ? 'block' : pass === filled.length && filled.length ? 'pass' : 'block'}`} role="status" style={{ position: 'static', maxWidth: '34rem' }}>
            <b>PILOT SCORECARD</b>
            <span>{filled.length === 0 ? '○ NO DATA' : fail > 0 ? '✕ NOT YET — review required' : '✓ MEETS ALL ENTERED TARGETS'}</span>
            <small>{pass} passing · {filled.length - pass - fail} on watch · {fail} failing · {filled.length}/{METRICS.length} entered.
              A single correctness regression fails the gate outright, regardless of the other six.</small>
          </div>
        </section>

        <section id="metrics-notes" className="section">
          <p className="kicker">03 · Measurement notes</p><h2>How the numbers stay honest</h2>
          <ul className="plain">
            <li><b>Comparable windows:</b> workload volume, query mix, parameter distribution and cache state recorded alongside every before/after.</li>
            <li><b>No single-execution wins:</b> p50/p95/p99 + throughput + errors + CPU/I/O, with noise bands for workload variability.</li>
            <li><b>Precision is adjudicated by DBAs</b>, not by the agent that made the recommendation (separation of duties).</li>
            <li><b>Rollback readiness is binary evidence</b> — artifact + drill — not a confidence score.</li>
          </ul>
          <p><a className="btn btn-link" href="#/contact">Request a Pilot →</a>{' '}
            <a className="btn btn-link" href="#/roadmap">Roadmap →</a></p>
        </section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>Correctness first. Evidence always. Controlled autonomy.</p>
      </footer>
    </>
  );
}
