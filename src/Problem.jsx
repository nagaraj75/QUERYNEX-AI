import { useState } from 'react';
import Header from './Header.jsx';

/* Page content — see component. */

const CHALLENGES = [
  {
    name: 'Manual, fragmented triage', impact: 'Long MTTR; specialist dependency',
    response: 'Correlate query plans, waits, locks, resources and deployment context into one evidence timeline',
    signals: 'Plans · waits · locks · CPU/I-O · deploy markers', agents: 'Telemetry · Workload · Root Cause',
    scenario: 'slow', sceneLabel: '🐢 Slow-query regression',
  },
  {
    name: 'Reactive index decisions', impact: 'Over-indexing, write amplification, wasted storage',
    response: 'Estimate read benefit vs write/storage/lock cost for every candidate — then validate before building',
    signals: 'Query fingerprints · predicates/joins · existing indexes · selectivity', agents: 'Workload · Index Strategy · Challenge',
    scenario: 'slow', sceneLabel: '🐢 Slow-query regression',
  },
  {
    name: 'Unnoticed plan regressions', impact: 'Sudden latency and throughput degradation',
    response: 'Fingerprint every query shape and detect plan/latency shifts against its own historical baseline',
    signals: 'Plan history · p50/p95/p99 · cardinality estimates', agents: 'Workload · Plan Intelligence',
    scenario: 'slow', sceneLabel: '🐢 Slow-query regression',
  },
  {
    name: 'Unattributable lock contention', impact: 'Blocked sessions, deadlocks, queue buildup',
    response: 'Blocking chains with blocker, sessions, fingerprints, transaction age and wait duration — correlated to deploys and batch jobs',
    signals: 'Lock graph · transaction age · isolation level', agents: 'Transaction & Lock · Root Cause',
    scenario: 'lock', sceneLabel: '🔒 Lock contention',
  },
  {
    name: 'Unprovable tuning changes', impact: 'Regressions, correctness risk, outages',
    response: 'Replay, shadow/canary, semantic and policy gates — plus a rehearsed rollback — before production is touched',
    signals: 'Result equivalence · replay metrics · guardrail signals', agents: 'Correctness · Simulation · Risk & Governance',
    scenario: 'unsafe', sceneLabel: '⚠️ Unsafe rewrite',
  },
  {
    name: 'Siloed knowledge', impact: 'Repeated investigations; inconsistent practice',
    response: 'Evidence repository, decision history and reusable patterns — every diagnosis and outcome retained with provenance',
    signals: 'Past findings · outcomes · agent versions', agents: 'Outcome & Learning · all agents (envelope)',
    scenario: 'slow', sceneLabel: '🐢 Slow-query regression',
  },
];

const PERSONAS = [
  ['Database Administrator', 'Query tuning, indexes, locks, plans, safe changes — evidence, not just alerts', 'Query workbench · evidence view · tuning proposals · approvals'],
  ['Database Reliability Engineer', 'SLO protection, regression detection, incident response', 'Anomaly detection · causal diagnosis · change automation'],
  ['SRE / Operations', 'Operational health, controlled remediation, auditability, early warning of SLO-threatening regressions', 'Alert routing · runbooks · rollout controls · rollback'],
  ['Application Engineer', 'SQL quality with query-to-code context and actionable, workload-tied feedback', 'Query fingerprints · SQL advice · explain-plan comparison'],
  ['Data Platform Owner', 'Fleet-wide cost, capacity headroom, governance and measurable efficiency gains', 'Fleet dashboard · policy management · ROI & utilisation'],
  ['Security / Compliance Reviewer', 'Least privilege, data minimisation, full traceability of every automated action', 'RBAC · literal redaction · immutable audit logs · approval evidence'],
];

const MANUAL = ['User reports slowness (T+0)', 'DBA paged; context gathered by hand (T+0.5h)', 'Plans hunted across tools (T+2h)', 'Fix guessed & applied (T+6h)', 'Verified next business day (T+24h+)'];
const AGENTIC = ['Baseline drift detected (auto)', 'Evidence correlated across signals', 'Cause challenged & candidate validated', 'Risk-tiered approval', 'Canary deployed; outcome measured'];

function Slider({ label, help, min, max, val, set, fmt }) {
  return (
    <label className="risk-row"><span><b>{label}</b><small>{help}</small></span>
      <input type="range" min={min} max={max} value={val} aria-label={label} onChange={e => set(+e.target.value)} />
      <b className="risk-val">{fmt ? fmt(val) : val}</b></label>
  );
}

export default function Problem() {
  const [ch, setCh] = useState(3); // Lock contention — the most visual pain
  const [persona, setPersona] = useState(0);
  const [incidents, setIncidents] = useState(8);
  const [mttr, setMttr] = useState(14);
  const [people, setPeople] = useState(2);
  const [rate, setRate] = useState(75);

  const c = CHALLENGES[ch];
  const hours = incidents * 12 * mttr * people;
  const cost = hours * rate;
  const fmt$ = n => '$' + Math.round(n).toLocaleString('en-US');

  return (
    <>
      <Header page="problem" sub={[['#problem-challenges','Challenges'],['#problem-personas','Personas'],['#problem-cost','Cost of Delay']]} />

      <div className="subhero">
        <p className="kicker">Page 5 · Problem deep-dive</p>
        <h1>Slow queries are rarely the real problem. Unprovable fixes are.</h1>
        <p>Signals exist everywhere — plans, waits, locks, resources. What’s missing is the correlated,
          evidence-backed, safe path from symptom to proven change. Explore each pain point: its impact,
          the signals that expose it, and which agents attack it.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <section id="problem-challenges" className="section">
          <p className="kicker">01 · Six challenges</p><h2>Click a pain point — see its anatomy</h2>
          <div className="seg wrap-seg" role="group" aria-label="Challenges">
            {CHALLENGES.map((x, i) => <button key={x.name} className={ch === i ? 'on' : ''} onClick={() => setCh(i)}>{x.name}</button>)}
          </div>
          <div className="detail" key={ch} aria-live="polite">
            <h3>{c.name}</h3>
            <div className="two-col">
              <p><b>Operational impact</b><br />{c.impact}</p>
              <p><b>QUERYNEX AI response</b><br />{c.response}</p>
              <p><b>Signals used</b><br />{c.signals}</p>
              <p><b>Agents involved</b><br />{c.agents}</p>
            </div>
            <p><a className="btn btn-link" href={`#/demo?scenario=${c.scenario}`}>▶ See it in the Live Demo: {c.sceneLabel}</a></p>
          </div>

          <h3 className="sub">The same incident, two timelines <span className="src">(illustrative pattern, not measured data)</span></h3>
          <p><b>Manual triage</b></p>
          <ol className="flow">{MANUAL.map((s, i) => <li key={s}><span>{i + 1}</span>{s}{i < MANUAL.length - 1 && <em>→</em>}</li>)}</ol>
          <p><b>With QUERYNEX AI</b></p>
          <ol className="flow">{AGENTIC.map((s, i) => <li key={s}><span>{i + 1}</span>{s}{i < AGENTIC.length - 1 && <em>→</em>}</li>)}</ol>
          <p className="src">Pilot targets (to validate, not guarantees): 30–50% faster bottleneck identification,
            50% faster validated proposals. The demo above shows <em>how</em> those gains would be produced — measured proof comes from pilots.</p>
        </section>

        <section id="problem-personas" className="section">
          <p className="kicker">02 · Who feels it</p><h2>Jobs-to-be-done, by persona</h2>
          <div className="seg wrap-seg" role="group" aria-label="Personas">
            {PERSONAS.map(([n], i) => <button key={n} className={persona === i ? 'on' : ''} onClick={() => setPersona(i)}>{n}</button>)}
          </div>
          <div className="detail" key={persona} aria-live="polite">
            <h3>{PERSONAS[persona][0]}</h3>
            <p><b>Primary needs</b><br />{PERSONAS[persona][1]}</p>
            <p><b>Key capabilities</b><br />{PERSONAS[persona][2]}</p>
          </div>
          <p className="src">Jobs-to-be-done: DBA needs evidence not alerts · SRE needs early
            SLO warning + safe mitigation · app engineer needs code-tied guidance · platform owner needs auditable
            automation · data leader needs measured gains and reduced toil.</p>
        </section>

        <section id="problem-cost" className="section">
          <p className="kicker">03 · Cost of delay calculator</p><h2>What does manual triage cost <em>you</em>?</h2>
          <p className="lead">Drag the sliders — these are <b>your</b> assumptions, not QUERYNEX claims. The formula is shown so you can audit it.</p>
          <div className="risk-grid">
            <div>
              <Slider label="Performance incidents / month" help="Slowness, lock or regression investigations" min={1} max={50} val={incidents} set={setIncidents} />
              <Slider label="Avg. hours to resolve (MTTR)" help="Detection → verified fix, elapsed engineer time" min={1} max={48} val={mttr} set={setMttr} />
              <Slider label="People per investigation" help="DBA + app + SRE etc. pulled in" min={1} max={10} val={people} set={setPeople} />
              <Slider label="Loaded cost / hour" help="Blended rate, your currency units" min={25} max={250} val={rate} set={setRate} fmt={v => '$' + v} />
              <p className="src">Annual engineer-hours = incidents × 12 × MTTR × people. Annual cost = hours × rate.
                Excludes user-facing SLA/business impact — add your own SLO penalty exposure separately.</p>
            </div>
            <div className="gate-verdict block" role="status" style={{ position: 'static' }}>
              <b>ESTIMATED ANNUAL COST OF DELAY</b><span>{fmt$(cost)}</span>
              <small>{hours.toLocaleString('en-US')} engineer-hours / year<br />({incidents}/mo × {mttr}h × {people} people × 12)</small>
              <small>At Pilot targets (30–50% faster identification): ~{fmt$(cost * 0.3)}–{fmt$(cost * 0.5)} /yr of that effort is addressable <b>if</b> targets validate in your pilot.</small>
            </div>
          </div>
          <p><a className="btn btn-link" href="#/demo">▶ Run the Demo</a>{' '}
            <a className="btn btn-link" href="#top">← Introduction</a></p>
        </section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>QUERYNEX AI · Problem Deep-Dive · Calculator: illustrative, user-supplied assumptions.</p>
      </footer>
    </>
  );
}
