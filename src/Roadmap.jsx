import { useState } from 'react';
import Header from './Header.jsx';

/* Page 8 — Roadmap. Content: PRD §17 (phases, MVP) mapped to Safety Framework §14 (M1–M6). */

const PHASES = [
  {
    name: 'Phase 0 — Foundation', label: 'P0',
    scope: ['Architecture & threat model', 'Engine adapter contract', 'Telemetry baseline', 'Product UX foundations'],
    exit: 'Approved architecture, data-handling and safety design',
    gate: 'Design gate: Understand → Decompose → Plan approved before build expands',
    mvp: 'Pre-M1 · trust & safety design',
  },
  {
    name: 'Phase 1 — Observe & Explain', label: 'P1',
    scope: ['Read-only PostgreSQL adapter', 'Query fingerprinting & workload ranking', 'Plan history', 'Anomaly detection'],
    exit: 'Pilot users can identify and explain the top query bottlenecks',
    gate: 'Read-only identity proven: mutation technically impossible at this stage',
    mvp: 'M1 — read-only trust layer',
  },
  {
    name: 'Phase 2 — Diagnose & Recommend', label: 'P2',
    scope: ['Root-cause analysis', 'Index intelligence', 'Lock analysis', 'SQL candidates', 'Challenge agent'],
    exit: 'Evidence-backed recommendations reviewed by DBAs',
    gate: 'Challenge gate: proposer ≠ verifier; counter-hypotheses recorded',
    mvp: 'M2 — recommendation integrity',
  },
  {
    name: 'Phase 3 — Validate', label: 'P3',
    scope: ['Sandbox & semantic tests', 'Workload replay', 'Plan comparison', 'Risk scoring'],
    exit: 'Candidate validation and correctness gates pass in pilot',
    gate: 'Verify gate: correctness + performance evidence on comparable windows',
    mvp: 'M3 — verification harness',
  },
  {
    name: 'Phase 4 — Governed Execution', label: 'P4',
    scope: ['Approval workflow', 'Staged execution via gateway', 'Canary monitoring', 'Rollback ledger'],
    exit: 'Approved low-risk changes safely executed with full audit',
    gate: 'Final Gate per change: proven, authorised, reversible — or it does not ship',
    mvp: 'M4 governance → M5 controlled execution',
  },
  {
    name: 'Phase 5 — Fleet Scale & Multi-Engine', label: 'P5',
    scope: ['MySQL / SQL Server adapters', 'Fleet dashboards', 'Integrations (ITSM, observability, SSO)', 'Policy packs by environment'],
    exit: 'Multi-engine production readiness and operational acceptance',
    gate: 'Limited production autonomy: narrow allowlist of reversible, low-risk operations only',
    mvp: 'M6 — limited production autonomy',
  },
];

export default function Roadmap() {
  const [idx, setIdx] = useState(1); // Phase 1 — the MVP phase
  const p = PHASES[idx];
  return (
    <>
      <Header page="roadmap" sub={[['#roadmap-phases', 'Phases'], ['#roadmap-mvp', 'MVP Sequence'], ['#roadmap-gates', 'Gates']]} />
      <div className="subhero">
        <p className="kicker">Page 8 · Roadmap</p>
        <h1>Trust first. Autonomy is earned, phase by phase.</h1>
        <p>Read-only observability proves value and safety before a single production change is automated.
          Each phase has an exit gate — evidence, not enthusiasm, decides when autonomy expands.</p>
        <p className="invariant">MVP recommendation: PostgreSQL-first, read-only — workload discovery, fingerprinting,
          plan-regression and lock diagnosis before any production mutation.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <section id="roadmap-phases" className="section">
          <p className="kicker">01 · Delivery phases</p><h2>Click a phase — scope, exit gate, safety mapping</h2>
          <div className="loop-row">
            {PHASES.map((x, i) => (
              <button key={x.name} className={`loop-step ${i === idx ? 'on' : ''} ${i < idx ? 'done' : ''}`} onClick={() => setIdx(i)}>
                <b>{x.label}</b><span>{x.name.replace(/^Phase \d — /, '')}</span>{i < PHASES.length - 1 && <i>→</i>}
              </button>
            ))}
          </div>
          <div className="detail" key={idx} aria-live="polite">
            <h3>{p.name}</h3>
            <div className="two-col">
              <div><p><b>Scope</b></p><ul className="plain">{p.scope.map(s => <li key={s}>✓ {s}</li>)}</ul></div>
              <div>
                <p><b>Exit criteria</b><br />{p.exit}</p>
                <p><b>Gate</b><br />{p.gate}</p>
                <p><b>Maps to (safety milestones)</b><br />{p.mvp}</p>
              </div>
            </div>
          </div>
          <p className="states">FOUNDATION → OBSERVE &amp; EXPLAIN → DIAGNOSE &amp; RECOMMEND → VALIDATE → GOVERNED EXECUTION → FLEET SCALE</p>
        </section>

        <section id="roadmap-mvp" className="section">
          <p className="kicker">02 · MVP sequence</p><h2>Build order inside the phases (M1–M6)</h2>
          <div className="table-scroll"><table>
            <thead><tr><th>Milestone</th><th>Build scope</th><th>Exit evidence</th></tr></thead>
            <tbody>
              {[
                ['M1 — Read-only trust layer', 'Collector identity, telemetry, fingerprinting, plan history, evidence store', 'Overhead, permissions & literal redaction validated'],
                ['M2 — Recommendation integrity', 'SQL/index candidates, engine-aware rules, challenger, evidence contract', 'DBA-reviewed recommendation precision baseline'],
                ['M3 — Verification harness', 'Semantic tests, plan comparison, replay, concurrency checks', 'Repeatable validation reports + known limitations'],
                ['M4 — Governance', 'Risk scoring, policy service, approvals, exact-change binding', 'Authorisation-bypass tests pass'],
                ['M5 — Controlled execution', 'Execution gateway, canary, monitoring, rollback ledger', 'Non-production changes executed & recovered safely'],
                ['M6 — Limited production autonomy', 'Narrow allowlist of reversible, low-risk operations', 'Customer-approved pilot with measured success'],
              ].map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}
            </tbody>
          </table></div>
        </section>

        <section id="roadmap-gates" className="section">
          <p className="kicker">03 · Release gates</p><h2>Definitions of done that block release</h2>
          <ul className="plain">
            <li>Every recommendation traceable to source evidence + target engine/version</li>
            <li>Production mutation technically impossible through read-only identities</li>
            <li>Failed correctness, policy or evidence gates block promotion — confidence cannot override</li>
            <li>Rollback rehearsed; kill switch tested; complete audit trail recommendation→outcome</li>
            <li>Pilot demonstrates measurable value with zero correctness/availability regressions</li>
          </ul>
          <p><a className="btn btn-link" href="#/metrics">Pilot Metrics →</a>{' '}
            <a className="btn btn-link" href="#/contact">Request Pilot →</a></p>
        </section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>Correctness first. Evidence always. Controlled autonomy.</p>
      </footer>
    </>
  );
}
