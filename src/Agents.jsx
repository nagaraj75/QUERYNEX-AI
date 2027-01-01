import { useEffect, useMemo, useRef, useState } from 'react';
import Header from './Header.jsx';

/* Page content — see component. */

const AGENTS = [
  ['Fleet Discovery Agent', 'Discover', 'Discover databases, versions, topology, schemas, workload sources and capabilities', 'Inventory, capability map, collection plan'],
  ['Telemetry Intelligence Agent', 'Discover', 'Collect and normalize query, plan, wait, lock and resource signals', 'Time-series and workload evidence'],
  ['Query Workload Analyst', 'Diagnose', 'Fingerprint SQL, rank costly queries, detect latency/volume/plan changes', 'Hot-query and regression candidates'],
  ['Execution Plan Intelligence Agent', 'Diagnose', 'Compare plan trees, cardinality estimates, join paths, scans, spills and plan instability', 'Plan-diff explanation and evidence'],
  ['Index Strategy Agent', 'Design', 'Evaluate index opportunities, redundancy, selectivity and write/storage trade-offs', 'Ranked index proposals'],
  ['Transaction & Lock Agent', 'Diagnose', 'Analyze blocking chains, deadlocks, long transactions and lock waits', 'Contention graph and transaction findings'],
  ['Resource & Capacity Agent', 'Diagnose', 'Correlate CPU, memory, I/O, temp, cache, connections and saturation', 'Resource bottleneck assessment'],
  ['Root Cause Analysis Agent', 'Diagnose', 'Correlate signals and distinguish primary causes from correlated symptoms', 'Causal hypothesis with supporting/contradicting evidence'],
  ['SQL Optimization Agent', 'Design', 'Generate engine-aware query rewrites and explain expected plan effects', 'Alternative SQL and rationale'],
  ['Configuration Tuning Agent', 'Design', 'Evaluate safe configuration/statistics/maintenance options', 'Parameter or maintenance recommendations'],
  ['Optimization Challenge Agent', 'Challenge', 'Seek counter-explanations, hidden costs, edge cases and adverse effects', 'Challenge report and rejected assumptions'],
  ['Correctness Verification Agent', 'Validate', 'Check semantic equivalence, result behaviour, transaction and constraint implications', 'Correctness evidence and validation status'],
  ['Workload Simulation Agent', 'Validate', 'Replay representative workloads or use shadow/canary validation', 'Comparative test results'],
  ['Risk & Governance Agent', 'Govern', 'Assess blast radius, permissions, SLO, business criticality and change windows', 'Risk score and required approval tier'],
  ['Change Execution Agent', 'Govern', 'Prepare and execute authorized changes with checkpoints', 'Change record, execution log and rollback state'],
  ['Outcome & Learning Agent', 'Learn', 'Measure before/after outcomes and update baselines and recommendation feedback', 'Outcome report and learned effectiveness'],
];

/* Page content — see component. */
const SCENARIOS = {
  slow: {
    label: '🐢 Slow-query regression',
    job: 'Fingerprint #4821 · SELECT … WHERE customer_id = ? · p95 1.8s vs 240ms baseline',
    note: 'Plan flipped to seq-scan after stats went stale. Happy path: every gate passes.',
    outcome: ['✓ PASS — canary deployed', 'Candidate validated, approved (Tier 3), canaried. Illustrative outcome: p95 1.8s → ~260ms on the canary cohort, guardrails green, rollback armed but unused.'],
    overrides: {
      'Query Workload Analyst': ['done', 'Regression confirmed: fingerprint #4821, +650% p95 vs baseline'],
      'Execution Plan Intelligence Agent': ['done', 'Plan diff: index-scan → seq-scan; row estimate off by 40×'],
      'Root Cause Analysis Agent': ['done', 'Stale statistics after bulk load — cause, not symptom (CPU)'],
      'Index Strategy Agent': ['done', 'No new index needed; existing index fine once stats are fresh'],
      'Optimization Challenge Agent': ['done', 'Counter-case tested: parameter skew cannot explain the flip'],
      'Correctness Verification Agent': ['done', 'No SQL change — statistics refresh only; semantics untouched'],
      'Risk & Governance Agent': ['done', 'Tier 3 · reversible · non-prod validated · window open'],
      'Change Execution Agent': ['done', 'ANALYZE executed via gateway; checkpoints green'],
      'Outcome & Learning Agent': ['done', 'Canary p95 recovering; baseline update queued'],
    },
  },
  lock: {
    label: '🔒 Lock contention',
    job: 'Blocked sessions ×37 · blocker txn age 14m · fingerprint #90210 waits on orders',
    note: 'A nightly batch job holds locks. No session is ever terminated autonomously.',
    outcome: ['⛔ DEFERRED — owner action required', 'Root cause is a batch-job transaction scope, not a query rewrite. Candidate = shorten transaction + reschedule batch; needs app-owner approval. Pipeline stops before execution — by design.'],
    overrides: {
      'Query Workload Analyst': ['done', '37 blocked sessions share one blocker fingerprint'],
      'Transaction & Lock Agent': ['done', 'Blocking chain mapped: batch txn (14m) → 37 waiters'],
      'Root Cause Analysis Agent': ['done', 'Batch-job transaction scope + deploy coincided with spike'],
      'SQL Optimization Agent': ['skipped', 'No rewrite candidate — cause is transaction design'],
      'Index Strategy Agent': ['skipped', 'Index cannot fix a held lock'],
      'Configuration Tuning Agent': ['skipped', 'No config change proposed'],
      'Optimization Challenge Agent': ['done', 'Killing the blocker rejected: risks partial batch state'],
      'Correctness Verification Agent': ['skipped', 'Nothing to verify — no candidate change'],
      'Workload Simulation Agent': ['skipped', 'Replay deferred until app-owner candidate exists'],
      'Risk & Governance Agent': ['blocked', 'Tier 4/5 boundary: session intervention is emergency-runbook only'],
      'Change Execution Agent': ['skipped', 'Not executed — DEFERRED at governance'],
      'Outcome & Learning Agent': ['done', 'Incident evidence retained; pattern saved for fleet'],
    },
  },
  unsafe: {
    label: '⚠️ Unsafe rewrite candidate',
    job: 'Candidate rewrite removes a JOIN · “faster” in replay · fingerprint #7331',
    note: 'The challenger’s favourite kind of day: the fast candidate is wrong.',
    outcome: ['✕ REJECTED at correctness gate — line stopped', 'Candidate dropped duplicate rows (NULL-join semantics differ). Correctness Verification blocked promotion; evidence preserved, no production change, rollback unnecessary — nothing was deployed.'],
    overrides: {
      'Root Cause Analysis Agent': ['done', 'Missing index on join key suspected — hypothesis flagged low-confidence'],
      'SQL Optimization Agent': ['done', 'Proposes JOIN removal (predicted −60% time)'],
      'Optimization Challenge Agent': ['done', 'Objection raised: NULL/duplicates behaviour untested'],
      'Correctness Verification Agent': ['blocked', 'BLOCKED: result sets differ on NULL/duplicate edge cases'],
      'Workload Simulation Agent': ['skipped', 'Not run — correctness gate already failed'],
      'Risk & Governance Agent': ['skipped', 'Not reached'],
      'Change Execution Agent': ['skipped', 'Never executed'],
      'Outcome & Learning Agent': ['done', 'Rejected candidate + counterexample stored as anti-pattern'],
    },
  },
};

/* Metro map geometry: snake route depot → 16 stations → Final Gate, travelled in
   PHASE execution order (Discover → Diagnose → Design → Challenge → Validate →
   Govern → Learn), NOT catalogue order. Station numbers shown are catalogue IDs
   (roster numbering); route position is travel order. Segment colour = destination
   phase, so each phase reads as one continuous line. Interchanges (double ring)
   at route positions RCA, Challenge, Risk. */
const PHASE_COLORS = { Discover: '#1B7FA6', Diagnose: '#0FA3A3', Design: '#7A5FBF', Challenge: '#C0392B', Validate: '#3E8B5F', Govern: '#C99A3C', Learn: '#1E7A46' };
const METRO_PTS = [[90, 90], [270, 90], [450, 90], [630, 90], [810, 90], [990, 90],
  [990, 250], [810, 250], [630, 250], [450, 250], [270, 250], [90, 250],
  [90, 410], [270, 410], [450, 410], [630, 410]];
const GATE_PT = [810, 410];
const DEPOT_PT = [36, 90];
const INTERCHANGE = new Set([6, 10, 13]); // route positions: RCA, Challenge, Risk & Governance (0-based)
/* Exhibition order = catalogue indices travelled by phase:
   Fleet0 Telemetry1 | Workload2 Plan3 Transaction5 Resource6 RCA7 | Index4 SQL8 Config9 |
   Challenge10 | Correctness11 Simulation12 | Risk13 Execution14 | Outcome15 */
const EXEC_ORDER = [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11, 12, 13, 14, 15];

function Factory({ onInspect }) {
  const [key, setKey] = useState('slow');
  const [idx, setIdx] = useState(-1); // -1 idle, 0..15 station index
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timer = useRef(null);
  const logRef = useRef(null);
  const sc = SCENARIOS[key];
  const steps = EXEC_ORDER.map(ci => {
    const a = AGENTS[ci];
    const o = sc.overrides[a[0]];
    return { name: a[0], group: a[1], catalog: ci + 1, status: o ? o[0] : 'done', out: o ? o[1] : a[3] };
  });
  const terminal = steps.findIndex(s => s.status === 'blocked');
  const lastAdv = terminal === -1 ? steps.length - 1 : terminal;
  const finished = idx >= lastAdv && idx >= 0;

  // Keep newest log line visible: scroll the box to bottom whenever a station completes.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [idx, key]);

  useEffect(() => {
    if (!running) return;
    timer.current = setInterval(() => {
      setIdx(i => {
        if (i >= lastAdv) { setRunning(false); return i; }
        return i + 1;
      });
    }, 900 / speed);
    return () => clearInterval(timer.current);
  }, [running, speed, lastAdv]);

  const reset = k => { setKey(k || key); setIdx(-1); setRunning(false); };
  const pressRun = () => { if (finished) setIdx(-1); setRunning(r => !r); };
  const [tokenX, tokenY] = idx < 0 ? DEPOT_PT : finished && terminal === -1 ? GATE_PT : METRO_PTS[idx];

  return (
    <div className="factory">
      <div className="seg wrap-seg" role="group" aria-label="Scenario">
        {Object.entries(SCENARIOS).map(([k, s]) => (
          <button key={k} className={key === k ? 'on' : ''} onClick={() => reset(k)}>{s.label}</button>
        ))}
      </div>
      <p><b>Job on the line:</b> <code>{sc.job}</code><br /><span className="src">{sc.note}</span><br />
        <span className="src">Route = phase order (Discover → Diagnose → Design → Challenge → Validate → Govern → Learn). Station numbers are catalogue IDs from the roster below — travel order differs from catalogue order by design.</span></p>

      <div className="factory-controls">
        <button className="btn" onClick={pressRun}>{running ? '⏸ Pause line' : finished ? '↺ Run again' : idx < 0 ? '▶ Run pipeline' : '▶ Resume'}</button>
        <button className="btn ghost" disabled={running || finished} onClick={() => setIdx(i => Math.min(i + 1, lastAdv))}>Step →</button>
        <button className="btn ghost" onClick={() => reset()}>Reset</button>
        <label className="speed">Speed
          <select value={speed} onChange={e => setSpeed(+e.target.value)} aria-label="Simulation speed">
            <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option>
          </select>
        </label>
        <span className="src">Station {Math.max(idx + 1, 0)}/{steps.length} · click a station to inspect it in the roster ↓</span>
      </div>

      <div className="progress" role="progressbar" aria-valuenow={Math.max(idx + 1, 0)} aria-valuemin="0" aria-valuemax={steps.length}>
        <div style={{ width: `${((idx + 1) / steps.length) * 100}%` }} />
      </div>
      {/* Agent Metro Map: job token rides depot → stations → Final Gate */}
      <div className="metro-wrap">
        <svg viewBox="0 0 1200 520" role="img" aria-label="Agent metro map: 16 stations on phase lines from depot to Final Gate" className="metro-svg">
          <text x={DEPOT_PT[0]} y={36} textAnchor="middle" fontSize="12" fontWeight="800" fill="#54687A">START</text>
          {/* segments: depot→st1→…→st16→gate; colour = destination station's phase */}
          {[DEPOT_PT, ...METRO_PTS, GATE_PT].slice(0, -1).map((from, i) => {
            const pt = [DEPOT_PT, ...METRO_PTS, GATE_PT][i + 1];
            const dest = i < 16 ? steps[i] : null;
            const traveled = i <= idx || (finished && terminal === -1);
            return <line key={i} x1={from[0]} y1={from[1]} x2={pt[0]} y2={pt[1]}
              stroke={dest ? PHASE_COLORS[dest.group] : '#C99A3C'} strokeWidth="7" strokeLinecap="round"
              opacity={traveled ? 1 : 0.22} />;
          })}
          {/* Final Gate terminus */}
          <g>
            <polygon points={`${GATE_PT[0]},${GATE_PT[1] - 26} ${GATE_PT[0] + 26},${GATE_PT[1]} ${GATE_PT[0]},${GATE_PT[1] + 26} ${GATE_PT[0] - 26},${GATE_PT[1]}`}
              fill={finished && terminal === -1 ? '#3E8B5F' : finished ? '#B3543F' : '#fff'} stroke="#102B45" strokeWidth="3" />
            <text x={GATE_PT[0]} y={GATE_PT[1] + 5} textAnchor="middle" fontSize="13" fontWeight="900"
              fill={finished ? '#fff' : '#102B45'}>FG</text>
            <text x={GATE_PT[0]} y={GATE_PT[1] + 48} textAnchor="middle" fontSize="13" fontWeight="800" fill="#102B45">FINAL GATE</text>
            {finished && <text x={GATE_PT[0]} y={GATE_PT[1] + 66} textAnchor="middle" fontSize="11" fontWeight="800" fill={terminal === -1 ? '#175C38' : '#B3543F'}>{terminal === -1 ? 'PASS' : 'BLOCKED'}</text>}
          </g>
          {/* stations */}
          {steps.map((s, i) => {
            const [x, y] = METRO_PTS[i];
            const state = i < idx || (finished && i === idx) ? (i === idx && s.status === 'blocked' ? 'blocked' : s.status)
              : i === idx ? 'active' : 'pending';
            const fill = state === 'done' ? '#3E8B5F' : state === 'active' ? '#F5B84C' : state === 'blocked' ? '#B3543F' : '#fff';
            const numCol = state === 'done' || state === 'blocked' ? '#fff' : '#102B45';
            const label = s.name.replace(' Agent', '').replace(' Intelligence', '');
            return (
              <g key={s.name} className="metro-station" tabIndex={0} role="button"
                aria-label={`${s.name}, ${s.group}, ${state}`} onClick={() => onInspect(s.name)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onInspect(s.name); }}>
                <title>{`${s.name} (${s.group}) — ${s.out}`}</title>
                {state === 'active' && <circle cx={x} cy={y} r="24" fill="#F5B84C" opacity="0.45" className="metro-halo" />}
                {INTERCHANGE.has(i) && <circle cx={x} cy={y} r="23" fill="none" stroke={PHASE_COLORS[s.group]} strokeWidth="3" />}
                <circle cx={x} cy={y} r="16" fill={fill} stroke={state === 'skipped' ? '#9AB4C4' : '#102B45'} strokeWidth="2.5"
                  strokeDasharray={state === 'skipped' ? '4 3' : undefined} />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill={numCol}>{state === 'blocked' ? '✕' : s.catalog}</text>
                <text x={x} y={y + 40} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#102B45">{label}</text>
                {state !== 'pending' && (
                  <text x={x} y={y + 58} textAnchor="middle" fontSize="11" fontWeight="800"
                    fill={state === 'done' ? '#175C38' : state === 'blocked' ? '#B3543F' : state === 'active' ? '#7A5510' : '#54687A'}>
                    {state === 'active' ? '⟳ PROCESSING' : state === 'done' ? '✓ DONE' : state === 'blocked' ? '⛔ STOP' : '↷ SKIPPED'}
                  </text>)}
              </g>
            );
          })}
          {/* job token */}
          <g className="metro-token" style={{ transform: `translate(${tokenX}px, ${tokenY - 30}px)` }}>
            <circle r="13" fill="#102B45" stroke="#F5B84C" strokeWidth="3" />
            <text y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#F5B84C">JOB</text>
          </g>
        </svg>
        <p className="metro-legend">
          {Object.entries(PHASE_COLORS).map(([g, col]) => <span key={g}><i style={{ background: col }} />{g}</span>)}
          <span className="src">Double ring = interchange station (Root Cause · Challenge · Risk) · click any station to inspect it in the roster ↓</span>
        </p>
      </div>

      <div className="two-col factory-logs">
        <div>
          <h3 className="sub">Line log</h3>
          <div className="console" ref={logRef} aria-live="polite">
            {idx < 0 && <p><span className="lg-dim">$ line idle — press “Run pipeline”</span></p>}
            {steps.slice(0, idx + 1).map((s, i) => (
              <p key={s.name}><span className={s.status === 'blocked' ? 'lg-bad' : s.status === 'skipped' ? 'lg-dim' : 'lg-ok'}>
                [step {i + 1} · agent #{s.catalog}] {s.status.toUpperCase()}</span> {s.name}: {s.out}</p>
            ))}
            {finished && <p className="lg-dim">$ line stopped — see outcome →</p>}
          </div>
        </div>
        <div>
          <h3 className="sub">Outcome</h3>
          {finished ? (
            <div className={`detail factory-outcome ${key === 'slow' ? 'ok' : 'bad'}`} role="status">
              <h3>{sc.outcome[0]}</h3><p>{sc.outcome[1]}</p>
            </div>
          ) : <div className="detail"><p className="src">Outcome appears when the job reaches the Final Gate — or is stopped at a blocked station. Blocked ⇒ nothing downstream runs. That is the factory rule: <b>stop-the-line beats ship-it-and-see</b>.</p></div>}
          <p className="src">Illustrative simulation of the agent operating model in a browser — no agents, databases or credentials are involved.</p>
        </div>
      </div>
    </div>
  );
}

const ORCH = [
  ['Planner', 'Decomposes the detected issue into bounded investigation and validation tasks.'],
  ['Executor', 'Dispatches engine-specific agents and collects structured results — observation, hypothesis, evidence refs.'],
  ['Challenge layer', 'Actively tries to falsify the leading diagnosis and optimization proposal; records counter-hypotheses.'],
  ['Verifier', 'Checks evidence completeness, policy compliance and correctness gates. A failed mandatory gate stops promotion.'],
  ['Human approval', 'Mandatory for high-risk, destructive, irreversible or low-confidence changes. Agents cannot self-approve.'],
  ['Final Gate', 'Authorizes only changes whose evidence, test results, rollback and policy requirements are all satisfied.'],
];

const CONTRACT = [
  ['task_id / finding_id', 'Stable task and finding identifiers'],
  ['agent_name / agent_version', 'Provenance of the producing agent'],
  ['target_context', 'Database, engine/version, environment, object and workload'],
  ['status', 'SUCCESS · INCOMPLETE · FAILED · NEEDS_REVIEW'],
  ['observations', 'Facts with timestamps and source references'],
  ['hypotheses', 'Causal explanations with confidence and assumptions'],
  ['recommendations', 'Candidate changes and prerequisites'],
  ['risks_and_counterarguments', 'Potential negative effects and challenger findings'],
  ['validation_requirements', 'Required tests and acceptance thresholds'],
  ['limitations', 'Missing evidence, unsupported features and uncertainty'],
  ['next_state', 'Allowed proposed lifecycle transition'],
];

const RULES = [
  'Every agent returns the same structured envelope — the orchestrator validates required fields before accepting any result.',
  'Facts, hypotheses and estimates are kept distinct; confidence and evidence coverage are shown separately.',
  'The proposing agent is never the sole verifier of its own proposal (separation of duties).',
  'Stale evidence, changed SQL or an expired approval invalidates a READY candidate — it must re-validate.',
  'Conflicting agent conclusions are both retained and escalated to challenge/review — never silently averaged away.',
  'An agent timeout or crash persists task state and retries bounded; the lifecycle never advances without required output.',
];

const S = ({ id, kicker, title, children }) => (
  <section id={id} className="section"><p className="kicker">{kicker}</p><h2>{title}</h2>{children}</section>
);

export default function AgentsPage() {
  const [group, setGroup] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('Root Cause Analysis Agent');
  const [orch, setOrch] = useState(0); // start at Planner — beginning of the chain

  const groups = ['All', ...new Set(AGENTS.map(a => a[1]))];
  const visible = useMemo(() => AGENTS.filter(a =>
    (group === 'All' || a[1] === group) &&
    (`${a[0]} ${a[2]} ${a[3]}`.toLowerCase().includes(query.trim().toLowerCase()))), [group, query]);
  const agent = AGENTS.find(a => a[0] === selected) || visible[0] || AGENTS[0];

  return (
    <>
      <Header page="agents" sub={[['#agents-orchestration','Orchestration'],['#agents-factory','Factory ▶'],['#agents-roster','Roster'],['#agents-contract','Output Contract'],['#agents-rules','Rules']]} />

      <div className="subhero">
        <p className="kicker">Page 3 · Multi-Agent Operating Model</p>
        <h1>Specialists propose. Challengers attack. Gates decide.</h1>
        <p>16 bounded specialist agents, coordinated by an orchestration layer. Each must produce structured
          evidence, confidence, assumptions, limitations and provenance — and a separate verification layer
          challenges every output before a recommendation advances.</p>
        <p className="invariant">No agent approves its own high-risk recommendation, and no confidence score
          overrides a failed mandatory gate.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <S id="agents-orchestration" kicker="01 · Orchestration" title="Planner → Executor → Challenge → Verifier → Human → Final Gate">
          <div className="loop-row">
            {ORCH.map(([name], i) => (
              <button key={name} className={`loop-step ${i === orch ? 'on' : ''}`} onClick={() => setOrch(i)}>
                <b>{i + 1}</b><span>{name}</span>{i < ORCH.length - 1 && <i>→</i>}
              </button>
            ))}
          </div>
          <div className="detail" key={orch}>
            <h3>{orch + 1}. {ORCH[orch][0]}</h3><p>{ORCH[orch][1]}</p>
          </div>
          <h3 className="sub">Where each agent sits in the control loop</h3>
          <p className="states">DISCOVER (Fleet, Telemetry) → DIAGNOSE (Workload, Plan, Lock, Resource, Root Cause) →
            DESIGN (Index, SQL, Config) → CHALLENGE → VALIDATE (Correctness, Simulation) → GOVERN (Risk, Execution) → LEARN (Outcome)</p>
        </S>

        <S id="agents-factory" kicker="02 · Agent Metro" title="Ride the Agent Metro — depot to Final Gate">
          <p className="lead">The pipeline as a metro map: 16 stations on seven phase lines, with interchange stations
            where lines meet. One job token rides the route — every station processes it, skips it (with a reason),
            or <b>stops the line</b>. Nothing reaches production unless it clears all 16 stations and the Final Gate.</p>
          <Factory onInspect={name => { setSelected(name); document.getElementById('agents-roster')?.scrollIntoView({ behavior: 'smooth' }); }} />
        </S>

        <S id="agents-roster" kicker="03 · Roster" title="All 16 agents — search, filter, inspect">
          <div className="seg wrap-seg" role="group" aria-label="Filter by phase">
            {groups.map(g => <button key={g} className={group === g ? 'on' : ''} onClick={() => setGroup(g)}>{g}</button>)}
          </div>
          <label className="search">Search agents
            <input type="search" value={query} placeholder="e.g. lock, index, replay…"
              onChange={e => setQuery(e.target.value)} />
          </label>
          <div className="agent-layout">
            <div className="agent-list" role="listbox" aria-label="Agents">
              {visible.length === 0 && <p className="src">No agent matches “{query}” in {group}.</p>}
              {visible.map(([name, g]) => (
                <button key={name} role="option" aria-selected={agent[0] === name}
                  className={`agent-item ${agent[0] === name ? 'on' : ''}`} onClick={() => setSelected(name)}>
                  <b>{name}</b><small>{g} · #{AGENTS.findIndex(a => a[0] === name) + 1}/16</small>
                </button>
              ))}
            </div>
            <article className="detail agent-detail" key={agent[0]} aria-live="polite">
              <p className="card-no">{agent[1]} phase · Agent {AGENTS.findIndex(a => a[0] === agent[0]) + 1} of 16</p>
              <h3>{agent[0]}</h3>
              <p><b>Responsibilities</b><br />{agent[2]}</p>
              <p><b>Primary outputs</b><br />→ {agent[3]}</p>
              <p className="src">Bounded worker: runs only within its capability, environment, object scope and risk tier
                Output is accepted only as a complete structured envelope (see the output contract below).</p>
            </article>
          </div>
        </S>

        <S id="agents-contract" kicker="04 · Agent output contract" title="One envelope every agent must return">
          <p className="lead">The orchestration service validates required fields before accepting any agent result —
            an incomplete envelope cannot advance the lifecycle.</p>
          <div className="table-scroll"><table>
            <thead><tr><th>Field</th><th>Description</th></tr></thead>
            <tbody>{CONTRACT.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody>
          </table></div>
          <h3 className="sub">Independent challenge roles</h3>
          <p>Diagnosis challenger · Optimization challenger · Correctness verifier · Performance verifier ·
            Security verifier · Final-gate verifier — detailed on the{' '}
            <a href="#safety-challenge">Safety page</a>. For high-risk changes, verification
            also includes deterministic tooling and a human owner.</p>
        </S>

        <S id="agents-rules" kicker="05 · Rules of engagement" title="What keeps 16 agents honest">
          <ul className="plain">{RULES.map(r => <li key={r}>✓ {r}</li>)}</ul>
          <blockquote className="motto">Evidence before explanation — conclusions traceable to telemetry, plans, metadata or test results.</blockquote>
          <p className="src">Agent summary grid also on the <a href="#top">Introduction page</a>.</p>
          <p><a className="btn btn-link" href="#top">← Back to Introduction</a>{' '}
            <a className="btn btn-link" href="#/safety">Safety Framework →</a></p>
        </S>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>QUERYNEX AI · Multi-Agent Operating Model · Correctness first. Evidence always. Controlled autonomy.</p>
      </footer>
    </>
  );
}
