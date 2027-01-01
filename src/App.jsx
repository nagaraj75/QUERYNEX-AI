import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Header from './Header.jsx';
// Secondary pages load on navigation only (code-split chunks), not in the initial bundle.
const Safety = lazy(() => import('./Safety.jsx'));
const AgentsPage = lazy(() => import('./Agents.jsx'));
const Demo = lazy(() => import('./Demo.jsx'));
const Problem = lazy(() => import('./Problem.jsx'));
const Engines = lazy(() => import('./Engines.jsx'));
const Contact = lazy(() => import('./Contact.jsx'));
const Roadmap = lazy(() => import('./Roadmap.jsx'));
const Metrics = lazy(() => import('./Metrics.jsx'));
const Loading = () => <div className="subhero"><p>Loading…</p></div>;

/* Page content — see component. */

const LOOP = [
  ['Observe', 'Collect telemetry', 'Low-overhead, read-only collection of query stats, plans, waits, locks, sessions and resources. Establishes the workload baseline.'],
  ['Detect', 'Find anomalies', 'Latency, throughput, plan, lock or resource anomalies are fingerprinted against historical baselines — p50/p95/p99, not a single execution.'],
  ['Diagnose', 'Prove root cause', 'Correlate plan changes, cardinality errors, waits, I/O, CPU and transaction behaviour. Supporting *and* contradicting evidence is kept.'],
  ['Design', 'Generate options', 'Multiple engine-aware candidates (SQL rewrite, index, statistics, config), each with estimated benefit, cost and trade-offs.'],
  ['Challenge', 'Test assumptions', 'An independent challenger seeks counter-explanations, hidden costs, write amplification and parameter-sensitive edge cases.'],
  ['Validate', 'Prove safety', 'Static, semantic, plan, workload-replay and concurrency checks. A faster query that changes semantics is rejected.'],
  ['Approve', 'Risk-based gate', 'Risk tier decides: autonomous in sandbox, policy-approved, or explicit human approval in a maintenance window (Tiers 0–5).'],
  ['Deploy', 'Canary / rollback', 'Staged, reversible rollout with scoped credentials, checkpoints and stop conditions. Guardrail breach → halt → rollback.'],
  ['Learn', 'Measure outcome', 'Before/after on comparable windows. Baselines and recommendation confidence updated from *measured* results, not predictions.'],
];

const PIPELINE = [
  ['Telemetry', 'Query stats, plans, waits, locks, resource metrics'],
  ['Normalization', 'Fingerprint SQL, redact literals, enrich context'],
  ['Intelligence', 'Baselines, anomaly detection, causal correlation'],
  ['Recommendation', 'SQL, index, statistics and config candidates'],
  ['Verification', 'Semantic equivalence, workload replay, regression'],
  ['Governance', 'Risk score, approval, maintenance window, audit'],
  ['Execution', 'Canary rollout, health checks, rollback trigger'],
  ['Learning', 'Before/after evidence, feedback, baseline update'],
];

const AGENTS = [
  ['Fleet Discovery', 'Discover', 'Databases, versions, topology, schemas, capabilities', 'Inventory + capability map'],
  ['Telemetry Intelligence', 'Discover', 'Collect & normalize query, plan, wait, lock, resource signals', 'Workload evidence'],
  ['Query Workload Analyst', 'Diagnose', 'Fingerprint SQL, rank costly queries, detect latency/plan shifts', 'Hot-query & regression candidates'],
  ['Execution Plan Intelligence', 'Diagnose', 'Compare plan trees, cardinality, joins, scans, spills, instability', 'Plan-diff explanation'],
  ['Index Strategy', 'Design', 'Index opportunities, redundancy, selectivity, write/storage trade-offs', 'Ranked index proposals'],
  ['Transaction & Lock', 'Diagnose', 'Blocking chains, deadlocks, long transactions, lock waits', 'Contention graph'],
  ['Resource & Capacity', 'Diagnose', 'CPU, memory, I/O, temp spills, cache, connections, saturation', 'Bottleneck assessment'],
  ['Root Cause Analysis', 'Diagnose', 'Correlate signals; separate primary cause from correlated symptoms', 'Causal hypothesis + evidence'],
  ['SQL Optimization', 'Design', 'Engine-aware rewrites with expected plan effects', 'Alternative SQL + rationale'],
  ['Configuration Tuning', 'Design', 'Safe configuration / statistics / maintenance options', 'Parameter recommendations'],
  ['Optimization Challenge', 'Challenge', 'Counter-explanations, hidden costs, adverse effects', 'Challenge report'],
  ['Correctness Verification', 'Validate', 'Semantic equivalence, results, transactions, constraints', 'Correctness evidence'],
  ['Workload Simulation', 'Validate', 'Replay representative workloads; shadow / canary comparison', 'Comparative test results'],
  ['Risk & Governance', 'Govern', 'Blast radius, permissions, SLO, criticality, change windows', 'Risk score + approval tier'],
  ['Change Execution', 'Govern', 'Prepare & execute authorized changes with checkpoints', 'Change record + rollback state'],
  ['Outcome & Learning', 'Learn', 'Measure before/after; update baselines & feedback', 'Outcome report'],
];

const COMPARE = [
  ['Detection', 'PagerDuty fires after users feel latency; DBA starts digging', 'Regression flagged vs baseline before it becomes the incident'],
  ['Diagnosis', 'Manual, fragmented: plans in one tool, waits in another, locks in a third', 'One evidence timeline correlating plans, waits, locks, I/O, CPU, deploys'],
  ['Root cause', 'Symptom chasing — “CPU is high” treated as the cause', 'Causal hypothesis with supporting *and* contradicting evidence, challenged independently'],
  ['Index decisions', 'Reactive / intuition-led; over-indexing, write amplification, storage waste', 'Read benefit weighed against write, storage, lock & maintenance cost — then validated'],
  ['Change safety', 'Change merged on confidence; regression discovered in production', 'Semantic + replay + concurrency gates; canary with stop conditions; tested rollback'],
  ['Knowledge', 'Siloed in individuals; same investigation repeated next quarter', 'Evidence repository, decision history and reusable patterns with full audit trail'],
  ['Autonomy', 'All-or-nothing manual work; repetitive triage consumes DBA time', 'Tiered: Tier 0–2 autonomous, Tier 3 policy-bound, Tier 4 human-approved, Tier 5 blocked'],
  ['Proof of value', '“It feels faster” — no comparable baseline, no measurement', 'Before/after p50/p95/p99, throughput, CPU, I/O on comparable windows'],
];

const TRAD_FLOW = ['Alert fires (5:02 pm)', 'DBA paged, opens 4 tools', 'Hunts for a recent plan change', 'Guesses an index, creates it', 'Hopes write cost is acceptable', 'Tue (maybe): latency re-checked'];
const AGENT_FLOW = ['Baseline drift detected (auto)', 'Evidence correlated in minutes', 'Root cause challenged & validated', 'Candidate replayed in sandbox', 'Risk-tiered approval obtained', 'Canary deployed, outcome measured'];

const TIERS = [
  ['Tier 0 — Observe', 'Collect telemetry, fingerprint queries, detect anomalies', 'Autonomous'],
  ['Tier 1 — Recommend', 'Explain plans; propose SQL / index / config changes', 'Autonomous analysis · no mutation'],
  ['Tier 2 — Validate', 'Tests, replay, candidate comparison in sandbox', 'Autonomous in isolated test env'],
  ['Tier 3 — Controlled change', 'Low-risk reversible actions, approved scope', 'Policy authorization; approval by environment'],
  ['Tier 4 — High-impact', 'Production schema / index / config on critical systems', 'Explicit human approval + change window'],
  ['Tier 5 — Prohibited', 'Destructive, unverified-semantic, unbounded-privilege actions', 'Blocked in autonomous workflow'],
];

const GATE_CHECKS = [
  ['Correctness proven', 'Semantic, transaction and application behaviour preserved'],
  ['Performance benefit demonstrated', 'Representative benchmark / replay, with noise & workload context'],
  ['Risk within policy', 'Blast radius and operational risk accepted; no hard-stop triggered'],
  ['Authorization valid', 'Exact target + change hash approved by an authorized owner'],
  ['Rollback ready', 'Tested reversal or approved compensating recovery available'],
];

const PROBLEMS = [
  ['Slow query triage is manual & fragmented', 'Long MTTR; specialist dependency', 'Correlate plans, waits, locks, resources & deploy context'],
  ['Index decisions reactive / intuition-led', 'Over-indexing, write amplification, storage waste', 'Estimate read benefit vs write/storage cost; validate candidates'],
  ['Plan regressions go unnoticed', 'Sudden latency & throughput degradation', 'Fingerprint queries; detect plan/latency shifts vs baselines'],
  ['Lock contention hard to attribute', 'Blocked sessions, deadlocks, queue buildup', 'Blocking chains + transaction-age analysis'],
  ['Tuning changes hard to prove safe', 'Regressions, correctness risk, outages', 'Replay, shadow, canary, policy gates, rollback'],
  ['Knowledge siloed across teams', 'Repeated investigations, inconsistent practice', 'Evidence repository, decision history, reusable patterns'],
];

const METRICS = [
  ['Time to identify top bottleneck', '30–50% reduction*', 'Incident / investigation timestamps'],
  ['Time to a validated tuning proposal', '50% reduction*', 'Recommendation lifecycle telemetry'],
  ['High-confidence recommendation precision', '≥ 85%*', 'DBA-reviewed outcomes'],
  ['False-positive critical alerts', '< 5%*', 'Alert adjudication'],
  ['Change rollback readiness', '100% (automated changes)', 'Rollback artifact + drill evidence'],
  ['Production change success (eligible canaries)', '≥ 98%*', 'Change outcomes, excl. aborted tests'],
  ['Correctness regressions', 'Zero tolerated', 'Semantic / application validation'],
];

const ROADMAP = [
  ['Phase 0 — Foundation', 'Architecture, threat model, adapter contract, telemetry baseline, UX', 'Approved architecture & safety design'],
  ['Phase 1 — Observe & Explain', 'Read-only PostgreSQL adapter, fingerprints, plan history, ranking, anomalies', 'Pilot finds & explains top bottlenecks'],
  ['Phase 2 — Diagnose & Recommend', 'Root cause, index & lock intelligence, SQL candidates, challenger', 'DBA-reviewed evidence-backed recommendations'],
  ['Phase 3 — Validate', 'Sandbox, semantic tests, replay, plan comparison, risk scoring', 'Correctness gates pass in pilot'],
  ['Phase 4 — Governed Execution', 'Approvals, staged execution, canary, rollback', 'Low-risk changes executed safely, audited'],
  ['Phase 5 — Fleet Scale', 'MySQL / SQL Server adapters, fleet dashboards, policy packs', 'Multi-engine production readiness'],
];

function Section({ id, kicker, title, children }) {
  return (
    <section id={id} className="section">
      <p className="kicker">{kicker}</p><h2>{title}</h2>{children}
    </section>
  );
}

const routeFor = (hash, current) => {
  if (hash === '#main-content') return current || 'intro'; // skip-link: stay on current page
  if (hash.startsWith('#/safety') || /^#safety-/.test(hash)) return 'safety';
  if (hash.startsWith('#/agents') || /^#agents-/.test(hash)) return 'agents';
  if (hash.startsWith('#/demo') || /^#demo-/.test(hash)) return 'demo';
  if (hash.startsWith('#/problem') || /^#problem-/.test(hash)) return 'problem';
  if (hash.startsWith('#/engines') || /^#engines-/.test(hash)) return 'engines';
  if (hash.startsWith('#/contact') || /^#contact-/.test(hash)) return 'contact';
  if (hash.startsWith('#/roadmap') || /^#roadmap-/.test(hash)) return 'roadmap';
  if (hash.startsWith('#/metrics') || /^#metrics-/.test(hash)) return 'metrics';
  if (current === 'safety' && /^#safety-/.test(hash)) return 'safety';
  if (current === 'agents' && /^#agents-/.test(hash)) return 'agents';
  if (current === 'demo' && /^#demo-/.test(hash)) return 'demo';
  if (current === 'problem' && /^#problem-/.test(hash)) return 'problem';
  if (current === 'engines' && /^#engines-/.test(hash)) return 'engines';
  if (current === 'contact' && /^#contact-/.test(hash)) return 'contact';
  if (current === 'roadmap' && /^#roadmap-/.test(hash)) return 'roadmap';
  if (current === 'metrics' && /^#metrics-/.test(hash)) return 'metrics';
  return 'intro';
};

export default function App() {
  // Hash routing without a router dep: '#/safety…' / '#/agents…' → those pages,
  // in-page anchors ('#safety-*', '#agents-*') stay put, anything else → Introduction.
  const [view, setView] = useState(() => routeFor(location.hash, 'intro'));
  const viewRef = useRef(view);
  useEffect(() => {
    const onHash = () => {
      const next = routeFor(location.hash, viewRef.current);
      if (next !== viewRef.current) { viewRef.current = next; setView(next); window.scrollTo(0, 0); }
      // same view: let the browser do normal anchor scrolling
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const pages = { safety: <Safety />, agents: <AgentsPage />, demo: <Demo />, problem: <Problem />, engines: <Engines />, contact: <Contact />, roadmap: <Roadmap />, metrics: <Metrics /> };
  if (pages[view]) return <Suspense fallback={<Loading />}>{pages[view]}</Suspense>;

  return <Introduction />;
}

function Introduction() {
  const [mode, setMode] = useState('agentic'); // traditional | agentic
  const [step, setStep] = useState(0); // start at Observe — beginning of the loop
  const [playing, setPlaying] = useState(false);
  const [filter, setFilter] = useState('All');
  const [tier, setTier] = useState(0); // start at Tier 0 — Observe
  const [gates, setGates] = useState([true, true, false, false, true]);
  const gatePass = gates.every(Boolean);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setStep(s => (s + 1) % LOOP.length), 1400);
    return () => clearInterval(t);
  }, [playing]);

  const groups = ['All', ...new Set(AGENTS.map(a => a[1]))];
  const flow = mode === 'traditional' ? TRAD_FLOW : AGENT_FLOW;

  return (
    <>
      <Header page="intro" sub={[['#problem','Problem'],['#compare','Comparison'],['#loop','Control Loop'],['#pipeline','Pipeline'],['#architecture','Architecture'],['#agents','Agents'],['#safety','Safety & Final Gate'],['#roadmap','Roadmap']]} />

      {/* HERO — logo image is the hero art: its #102B45 background IS the hero
          background (sampled from the PNG), so there is no box, border or patch. */}
      <div className="hero" id="top">
        <img src="/logo.png" alt="" className="hero-logo" />
        <p className="hero-sub">From Query Bottlenecks to Autonomous Database Excellence</p>
        <p className="hero-line">
          QUERYNEX AI continuously observes database workloads, diagnoses bottlenecks, develops
          optimization candidates, <strong>challenges its own recommendations</strong>, validates
          safety and performance — and only then coordinates controlled, reversible execution.
        </p>
        <div className="hero-chips">
          <span>✓ Read-only by default</span><span>✓ Evidence-first</span>
          <span>✓ Correctness before speed</span><span>✓ Rollback-ready</span>
          <span>✓ Human approval for high-risk change</span>
        </div>
        <blockquote className="invariant">“A faster query is not an acceptable optimization if it changes result
          semantics, transaction behaviour, authorization boundaries or business outcomes.”</blockquote>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <Section id="problem" kicker="01 · Problem" title="Why database performance work is stuck">
          <p className="lead">Not a monitoring gap — a <em>decision</em> gap. Signals exist (plans, waits, locks, resources);
            nobody has the time or the correlated view to turn them into a proven, safe change.</p>
          <div className="table-scroll"><table>
            <thead><tr><th>Current challenge</th><th>Operational impact</th><th>QUERYNEX AI response</th></tr></thead>
            <tbody>{PROBLEMS.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody>
          </table></div>
          <p className="src">Jobs-to-be-done: DBA (evidence, not alerts) · SRE (early SLO warning) ·
            App engineer (SQL guidance tied to code) · Platform owner (auditable automation) · Data leader (measured gains).</p>
        </Section>

        <Section id="compare" kicker="02 · Comparison" title="Traditional DBA workflow vs the Agentic approach">
          <div className="seg" role="tablist" aria-label="Compare modes">
            {[['traditional', '🧑‍💻 Traditional workflow'], ['agentic', '🤖 QUERYNEX Agentic']].map(([v, l]) => (
              <button key={v} role="tab" aria-selected={mode === v} className={mode === v ? 'on' : ''}
                onClick={() => setMode(v)}>{l}</button>
            ))}
          </div>
          <ol className="flow" key={mode}>
            {flow.map((f, i) => <li key={f}><span>{i + 1}</span>{f}{i < flow.length - 1 && <em>→</em>}</li>)}
          </ol>
          <p className="flow-note">{mode === 'traditional'
            ? 'Human-paced, tool-hopping, proof optional — mean time to resolution measured in hours to days, and knowledge leaves with the person.'
            : 'Machine-paced correlation, evidence-first, proof mandatory — the DBA reviews a validated candidate instead of starting from a raw alert.'}</p>
          <div className="table-scroll"><table className="compare-table">
            <thead><tr><th>Dimension</th><th>Traditional</th><th className="qn">QUERYNEX AI (Agentic)</th></tr></thead>
            <tbody>{COMPARE.map(r => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
          </table></div>
          <p className="src">Positioning guardrail: QUERYNEX AI does not replace the engine optimizer, a monitoring
            dashboard, or experienced DBAs — it is the evidence-driven decision &amp; execution layer above them.</p>
        </Section>

        <Section id="loop" kicker="03 · Flow" title="The autonomous optimization control loop">
          <div className="loop-row">
            {LOOP.map(([name], i) => (
              <button key={name} className={`loop-step ${i === step ? 'on' : ''} ${i < step ? 'done' : ''}`}
                onClick={() => { setStep(i); setPlaying(false); }}>
                <b>{i + 1}</b><span>{name}</span>{i < LOOP.length - 1 && <i>→</i>}
              </button>
            ))}
          </div>
          <div className="detail" key={step}>
            <h3>Step {step + 1} — {LOOP[step][0]}: <small>{LOOP[step][1]}</small></h3>
            <p>{LOOP[step][2]}</p>
            <button className="btn" onClick={() => setPlaying(p => !p)}>{playing ? '⏸ Pause tour' : '▶ Play the loop'}</button>
          </div>
          <p className="src">Any failed gate → stop promotion → preserve evidence → remediate or rollback.</p>
        </Section>

        <Section id="pipeline" kicker="04 · Pipeline" title="End-to-end data & decision pipeline">
          <div className="pipeline">
            {PIPELINE.map(([n, d], i) => (
              <div className={`pipe-row tone-${i < 4 ? 'a' : i < 6 ? 'b' : 'c'}`} key={n} style={{ width: `${100 - i * 4}%` }}>
                <b>{n}</b><span>{d}</span>{i < PIPELINE.length - 1 && <em>↓</em>}
              </div>
            ))}
          </div>
        </Section>

        <Section id="architecture" kicker="05 · Architecture" title="Reference architecture (rebuilt for legibility)">
          <div className="arch">
            <div className="arch-band">
              {[['Data Sources', 'DB engines · APM · Logs · Cloud metrics'], ['Telemetry & Collectors', 'Low-overhead · Read-only · Secure'],
                ['Evidence Lake', 'Metrics · Plans · Workload history'], ['Context & Knowledge', 'Baselines · Schemas · Policies']]
                .map(([t, d], i, a) => <span key={t} className="arch-box"><b>{t}</b><small>{d}</small>{i < a.length - 1 && <i>→</i>}</span>)}
            </div>
            <p className="arch-arrow">↓ &nbsp; ↓ &nbsp; ↓ &nbsp; ↓ &nbsp; ↓</p>
            <div className="arch-band">
              {[['Workload Analyst', 'Fingerprinting · Anomalies'], ['Root-Cause Agent', 'Waits · Locks · I/O · CPU · Plans'],
                ['Optimization Agent', 'SQL rewrites · Index candidates'], ['Challenge Agent', 'Counter-hypotheses · Risk'],
                ['Validation Agent', 'Correctness · Regression · SLO']]
                .map(([t, d]) => <span key={t} className="arch-box"><b>{t}</b><small>{d}</small></span>)}
            </div>
            <p className="arch-arrow">↓ challenged &amp; validated ↓</p>
            <div className="arch-band gold">
              {[['Policy & Human Gate', 'Risk-tiered authorization'], ['Execution Sandbox', 'Shadow · Replay · Canary · Compare'],
                ['Change Orchestrator', 'Plan · Approval · Rollback · Audit']]
                .map(([t, d], i, a) => <span key={t} className="arch-box"><b>{t}</b><small>{d}</small>{i < a.length - 1 && <i>←</i>}</span>)}
            </div>
            <p className="arch-arrow">↓</p>
            <div className="arch-band green">
              {[['Target Database', 'Controlled change execution'], ['Outcome & Learning', 'Measure · Compare · Update baseline — continuous feedback ↺']]
                .map(([t, d], i, a) => <span key={t} className="arch-box"><b>{t}</b><small>{d}</small>{i < a.length - 1 && <i>→</i>}</span>)}
            </div>
          </div>
          <p className="src">Logical components: connectors · normalization · evidence store · orchestration ·
            knowledge &amp; policy · workbench · validation sandbox · execution gateway · observability &amp; audit.
           </p>
        </Section>

        <Section id="agents" kicker="06 · Multi-agent model" title="16 specialist agents, one orchestrated chain of evidence">
          <div className="seg wrap-seg">
            {groups.map(g => <button key={g} className={filter === g ? 'on' : ''} onClick={() => setFilter(g)}>{g}</button>)}
          </div>
          <div className="cards">
            {AGENTS.filter(a => filter === 'All' || a[1] === filter).map(([name, group, resp, out], i) => (
              <article className="card" key={name}>
                <p className="card-no">{group} · Agent {AGENTS.findIndex(a => a[0] === name) + 1}/16</p>
                <h3>{name}</h3><p>{resp}</p><p className="card-out">→ {out}</p>
              </article>
            ))}
          </div>
          <p className="src">Every agent returns a structured envelope: observations (facts) · hypotheses (confidence +
            assumptions) · recommendations · risks &amp; counterarguments · validation requirements · limitations ·
            provenance — no unsupported assertion advances.</p>
        </Section>

        <Section id="safety" kicker="07 · Safety" title="Controlled autonomy: lifecycle, tiers & the Final Gate">
          <h3 className="sub">Lifecycle state machine</h3>
          <p className="states">OBSERVED → DIAGNOSED → DESIGNED → CHALLENGED → VALIDATING → READY_FOR_AUTHORIZATION →
            APPROVED → EXECUTING → MONITORING → COMPLETED <span>(or ROLLED_BACK)</span></p>
          <p>Every transition is an explicit, timestamped event with actor, evidence references and policy version.
            Stale baselines, changed SQL or expired approvals invalidate READY. Agents cannot self-approve high-risk change.</p>

          <h3 className="sub">Autonomy tiers — click a tier</h3>
          <div className="seg wrap-seg">
            {TIERS.map(([n], i) => <button key={n} className={tier === i ? 'on' : ''} onClick={() => setTier(i)}>{n.split(' —')[0]}</button>)}
          </div>
          <div className="detail"><h3>{TIERS[tier][0]}</h3><p><b>Actions:</b> {TIERS[tier][1]}</p><p><b>Policy:</b> {TIERS[tier][2]}</p></div>

          <h3 className="sub">The Final Gate — five non-negotiables (try it)</h3>
          <div className="gate-grid">
            <div>
              {GATE_CHECKS.map(([n, d], i) => (
                <label key={n} className={`gate-check ${gates[i] ? 'ok' : ''}`}>
                  <input type="checkbox" checked={gates[i]} onChange={() =>
                    setGates(g => g.map((v, j) => j === i ? !v : v))} />
                  <span><b>{n}</b><small>{d}</small></span>
                </label>
              ))}
            </div>
            <div className={`gate-verdict ${gatePass ? 'pass' : 'block'}`} role="status">
              <b>FINAL GATE</b><span>{gatePass ? '✓ PASS — Permit' : '✕ BLOCKED'}</span>
              <small>{gatePass ? 'All mandatory checks passed for the exact approved change, within scope & window.'
                : `${gates.filter(Boolean).length}/5 checks passed — one failure blocks promotion. Confidence cannot override a failed gate.`}</small>
            </div>
          </div>
          <p className="src">Decisions: PASS · PASS_WITH_CONDITIONS · REJECT · DEFER · ROLLBACK.
            Hard stops also include: no demonstrable rollback, stale/incomplete telemetry, degraded DB health,
            expired approval, or policy/audit service unavailable — fail closed.</p>
        </Section>

        <Section id="engines" kicker="08 · Scope" title="Engines, users & pilot targets">
          <div className="two-col">
            <div>
              <h3 className="sub">Adapter-based compatibility</h3>
              <ul className="plain">
                <li><b>PostgreSQL 15+</b> — MVP first: query stats, EXPLAIN plans, locks, indexes, wait events</li>
                <li><b>MySQL 8.x / InnoDB</b> — Performance Schema, EXPLAIN, transactions &amp; locks</li>
                <li><b>SQL Server 2019+</b> — Query Store, DMVs, waits, blocking</li>
                <li><b>Oracle</b> — licensing-aware; no assumption of diagnostic packs</li>
                <li><b>Cloud-managed</b> (AWS/Azure/GCP) — phased by demand</li>
              </ul>
              <p className="src">Every recommendation is generated &amp; validated for the target engine, version, config and workload. Unsupported = clearly marked.</p>
            </div>
            <div>
              <h3 className="sub">Who it serves</h3>
              <ul className="plain">
                <li><b>DBA / DBRE</b> — tuning, plans, locks, safe changes</li>
                <li><b>SRE / Operations</b> — SLO protection, controlled remediation, audit</li>
                <li><b>Application engineers</b> — query-level guidance tied to code paths</li>
                <li><b>Platform / data owners</b> — fleet cost, capacity, governance, ROI</li>
                <li><b>Security / compliance</b> — RBAC, redaction, traceability</li>
              </ul>
            </div>
          </div>
          <div className="table-scroll"><table>
            <thead><tr><th>Success metric (pilot target*)</th><th>Target</th><th>Measured by</th></tr></thead>
            <tbody>{METRICS.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody>
          </table></div>
          <p className="src">*Pilot targets to validate — not guarantees. Performance improvement is workload-specific:
            establish a baseline, then prove p50/p95/p99, throughput, CPU &amp; I/O on comparable windows.</p>
        </Section>

        <Section id="roadmap" kicker="09 · Roadmap" title="Delivery roadmap — trust first, autonomy earned">
          <div className="table-scroll"><table>
            <thead><tr><th>Phase</th><th>Scope</th><th>Exit criteria</th></tr></thead>
            <tbody>{ROADMAP.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody>
          </table></div>
          <p className="lead"><b>MVP recommendation:</b> PostgreSQL-first, read-only. Earn trust with workload
            discovery, fingerprinting, plan-regression and lock diagnosis — before enabling any production mutation.</p>
        </Section>

        <Section id="principles" kicker="10 · Principles" title="Non-negotiables">
          <div className="principles">
            {['Evidence before explanation', 'Correctness before speed', 'Recommend before acting',
              'Bounded autonomy', 'Reversible execution', 'Engine-aware intelligence',
              'Learn from measured outcomes', 'Independent challenge — proposer ≠ verifier'].map(p => <span key={p}>✓ {p}</span>)}
          </div>
          <blockquote className="motto">Correctness first. Evidence always. Controlled autonomy.</blockquote>
          <p className="src">This Introduction page is page 1 of the site — continue to the
            <a href="#/demo"> Live Demo</a>, <a href="#/safety">Safety Framework</a> and <a href="#/agents">Agent Factory</a>.</p>
        </Section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p><a href="#top">Introduction</a> · <a href="#/demo">Live Demo</a> · <a href="#/safety">Safety</a> · <a href="#/agents">Agents</a> · <a href="#/problem">Problem</a> · <a href="#/engines">Engines</a> · <a href="#/contact">Request Pilot</a></p>
      </footer>
    </>
  );
}
