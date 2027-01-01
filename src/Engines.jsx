import { useState } from 'react';
import Header from './Header.jsx';

/* Page content — see component. */

const ENGINES = [
  {
    name: 'PostgreSQL', ver: '15+', phase: 'Phase 1 — MVP first',
    scope: 'Query stats, EXPLAIN plans, locks, indexes, settings, wait events',
    sources: ['pg_stat_statements (extension)', 'EXPLAIN plans', 'pg_locks / pg_stat_activity', 'Index & settings metadata', 'Wait events'],
    note: 'Validate extension availability and collector permissions during onboarding (read-only identity).',
  },
  {
    name: 'MySQL / InnoDB', ver: '8.x', phase: 'Phase 5 — fleet scale',
    scope: 'Performance Schema, EXPLAIN, index metadata, transactions and locks',
    sources: ['Performance Schema', 'EXPLAIN (incl. format=json where available)', 'Index metadata', 'Transaction/lock views'],
    note: 'Distinguish optimizer behaviour from InnoDB engine-specific behaviour — no cross-engine assumptions.',
  },
  {
    name: 'Microsoft SQL Server', ver: '2019+', phase: 'Phase 5 — fleet scale',
    scope: 'Query Store, execution plans, waits, indexes, blocking and DMVs',
    sources: ['Query Store (plan history & regressions)', 'Execution plans', 'DMVs (waits, blocking, indexes)'],
    note: 'Respect edition and permission differences; Query Store availability is checked at discovery.',
  },
  {
    name: 'Oracle Database', ver: 'Licensed features only', phase: 'Later / demand-led',
    scope: 'SQL monitoring / AWR where licensed, plans, waits, locks, segments',
    sources: ['SQL monitoring', 'AWR (where licensed)', 'Plan / wait / lock views', 'Segment metadata'],
    note: 'Licensing-aware adapter: never assume optional diagnostic packs are present. Unsupported = marked unsupported.',
  },
  {
    name: 'Cloud-managed databases', ver: 'AWS · Azure · GCP', phase: 'Phased by customer demand',
    scope: 'Provider metrics, supported SQL telemetry and managed-service APIs',
    sources: ['Provider metrics APIs', 'Managed-service SQL telemetry', 'Supported plan/stats endpoints'],
    note: 'Capability-aware fallback: missing telemetry degrades confidence and is shown as a gap, never invented.',
  },
];

const MATRIX = [
  ['Query stats & fingerprinting', [true, true, true, true, true]],
  ['Execution-plan capture', [true, true, true, true, false]],
  ['Plan history / diff', [true, false, true, true, false]],
  ['Lock & blocking analysis', [true, true, true, true, false]],
  ['Wait-event correlation', [true, false, true, true, false]],
  ['Index metadata & candidates', [true, true, true, true, false]],
];

const INTEGRATIONS = [
  ['Database engines', 'PostgreSQL · MySQL · SQL Server · Oracle · managed services'],
  ['Observability', 'Prometheus · Grafana · OpenTelemetry · Datadog · New Relic (or equivalent)'],
  ['Cloud platforms', 'AWS · Azure · Google Cloud metrics & managed DB APIs'],
  ['ITSM / incident', 'ServiceNow · Jira · PagerDuty · Opsgenie (or equivalent)'],
  ['Identity', 'SAML/OIDC SSO · SCIM · enterprise directory · secrets vault'],
  ['CI/CD', 'GitHub Actions · GitLab CI · Jenkins pipeline events'],
  ['Notifications', 'Email · Slack · Microsoft Teams · webhooks'],
];

export default function Engines() {
  const [idx, setIdx] = useState(0);
  const e = ENGINES[idx];
  return (
    <>
      <Header page="engines" sub={[['#engines-adapters','Adapters'],['#engines-matrix','Matrix'],['#engines-integrations','Integrations']]} />

      <div className="subhero">
        <p className="kicker">Page 6 · Engines & adapters</p>
        <h1>One intelligence layer. Engine-specific truth underneath.</h1>
        <p>Adapter-based architecture: plan semantics, statistics, lock models and index capabilities are never
          assumed identical across engines. Every recommendation is generated and validated for the target
          engine, version, configuration and workload — unsupported actions are clearly marked.</p>
        <p className="invariant">MVP recommendation: PostgreSQL-first, read-only. Earn trust on one
          engine before expanding autonomy or fleet scope.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <section id="engines-adapters" className="section">
          <p className="kicker">01 · Adapters</p><h2>Click an engine — scope, sources, caveats</h2>
          <div className="seg wrap-seg" role="group" aria-label="Engines">
            {ENGINES.map((x, i) => <button key={x.name} className={idx === i ? 'on' : ''} onClick={() => setIdx(i)}>{x.name}</button>)}
          </div>
          <div className="detail" key={idx} aria-live="polite">
            <h3>{e.name} <small>· {e.ver} · {e.phase}</small></h3>
            <p><b>Initial adapter scope:</b> {e.scope}</p>
            <p><b>Telemetry sources:</b> {e.sources.join(' · ')}</p>
            <p><b>Validation note:</b> {e.note}</p>
          </div>
          <blockquote className="note">Compatibility principle: no generic tuning rule bypasses engine-specific
            validation. If a capability is unavailable (extension, licence, permissions, managed-service limits),
            the finding shows reduced confidence / unsupported status — it never fabricates evidence.</blockquote>
        </section>

        <section id="engines-matrix" className="section">
          <p className="kicker">02 · Capability scope matrix</p><h2>What’s in scope, per engine</h2>
          <div className="table-scroll"><table>
            <thead><tr><th>Capability</th>{ENGINES.map(x => <th key={x.name}>{x.name}</th>)}</tr></thead>
            <tbody>
              {MATRIX.map(([cap, row]) => (
                <tr key={cap}><th>{cap}</th>{row.map((v, i) => <td key={ENGINES[i].name}>{v ? '● listed' : '○ not listed'}</td>)}</tr>
              ))}
            </tbody>
          </table></div>
          <p className="src">● = named in the initial adapter scope for that engine; ○ = not named there (may exist via
            cloud APIs or later phases — confirm at discovery). This matrix is a planning scope statement, not a shipped-feature claim.</p>
        </section>

        <section id="engines-integrations" className="section">
          <p className="kicker">03 · Integrations</p><h2>Connects to the stack you already run</h2>
          <div className="cards">
            {INTEGRATIONS.map(([t, d]) => (
              <article className="card" key={t}><p className="card-no">Integration</p><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
          <p className="lead"><b>Delivery order:</b> Phase 0 Foundation → 1 Observe &amp; Explain (PostgreSQL PK) →
            2 Diagnose &amp; Recommend → 3 Validate → 4 Governed Execution → 5 Fleet &amp; multi-engine.</p>
          <p><a className="btn btn-link" href="#/contact">Request a pilot →</a>{' '}
            <a className="btn btn-link" href="#/demo">▶ Live Demo</a></p>
        </section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>QUERYNEX AI · Engines & Adapters · Compatibility principle: engine-aware, evidence-first.</p>
      </footer>
    </>
  );
}
