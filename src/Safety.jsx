import { useState } from 'react';
import Header from './Header.jsx';

/* Page content — see component. */

const T = ({ heads, rows, cls = '' }) => (
  <div className="table-scroll"><table className={cls}>
    <thead><tr>{heads.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map(r => <tr key={r[0]}>{r.map(c => <td key={c}>{c}</td>)}</tr>)}</tbody>
  </table></div>
);

const S = ({ id, kicker, title, children }) => (
  <section id={id} className="section"><p className="kicker">{kicker}</p><h2>{title}</h2>{children}</section>
);

const STATES = [
  ['OBSERVED', 'Telemetry/alert identifies a candidate issue', '→ DIAGNOSED when evidence threshold met'],
  ['DIAGNOSED', 'Root-cause hypothesis supported by correlated evidence', '→ DESIGNED when cause & scope documented'],
  ['DESIGNED', 'One or more optimization candidates generated', '→ CHALLENGED after trade-offs stated'],
  ['CHALLENGED', 'Independent review tested assumptions & counter-cases', '→ VALIDATING only if critical objections resolved'],
  ['VALIDATING', 'Static, semantic, plan & workload tests running', '→ READY only if mandatory gates pass'],
  ['READY_FOR_AUTHORIZATION', 'Evidence + risk score + execution plan complete', '→ APPROVED or REJECTED'],
  ['APPROVED', 'Authorized for bounded scope & time window', '→ EXECUTING only when preconditions still hold'],
  ['EXECUTING', 'Change applied via approved execution plan', '→ MONITORING or ROLLBACK'],
  ['MONITORING', 'Guardrails & outcome metrics observed', '→ COMPLETED or ROLLBACK'],
  ['ROLLED_BACK', 'Recovery completed / compensating action initiated', '→ CLOSED with incident & evidence record'],
  ['COMPLETED', 'Outcome measured, decision recorded — terminal state', 'Learning data retained'],
];

const CLASSES = [
  ['SQL rewrite', 'Predicate / join rewrite, subquery↔CTE alternative', 'NULL & duplicate semantics, ordering, parameter sensitivity', 'Semantic checks + representative replay'],
  ['Index creation', 'Single / composite / covering / partial (where supported)', 'Write amplification, storage, locks, build load', 'Cost model + online-build feasibility + approval'],
  ['Index removal', 'Drop redundant or unused index', 'Hidden workload dependency, constraint/unique enforcement', 'Long observation window + dependency checks + approval'],
  ['Statistics maintenance', 'Refresh / analyze statistics', 'Plan shifts, resource usage, timing', 'Engine-aware schedule + plan-regression monitoring'],
  ['Configuration tuning', 'Memory, parallelism, planner, connection settings', 'Instance-wide blast radius, restart, memory pressure', 'Environment policy + explicit approval'],
  ['Session intervention', 'Cancel query / terminate session', 'Business-transaction interruption, partial work', 'Restricted emergency runbook only — never autonomous default'],
  ['Partition / physical design', 'Partitioning, clustering, table rewrite', 'Data movement, locks, downtime, correctness', 'Specialist, human-led change process'],
];

const CORRECTNESS = [
  ['SQL validity', 'Parse under target engine/version; object & type resolution', 'Parser result + compatibility report'],
  ['Result semantics', 'Rows, duplicates, NULL behaviour, types, precision', 'Canonicalized comparison + exception report'],
  ['Ordering semantics', 'ORDER BY requirements, stable ordering, pagination', 'Ordering contract + test output'],
  ['Predicate semantics', '3-valued logic, implicit casts, collation, time zones', 'Edge-case test matrix'],
  ['Aggregation', 'Grouping, HAVING, window functions, rounding, overflow', 'Aggregate-equivalence report'],
  ['Transaction semantics', 'Isolation, locking, visibility, atomicity, side effects', 'Transaction/concurrency test record'],
  ['Security semantics', 'Row-level security, tenant filters, privileges, masking', 'Authorization-equivalence report'],
  ['Application contract', 'Expected columns/names/types, errors, downstream use', 'Consumer contract test result'],
];

const PERF = [
  ['Plan comparison', 'Plan tree, join order, access path, estimates, spills, operators', 'No unexplained critical regression; expected effect evidenced'],
  ['Microbenchmark', 'Controlled repeats; warm/cold cache documented', 'Gain exceeds noise threshold and is repeatable'],
  ['Representative replay', 'Query mix + parameter distributions replayed', 'No material workload-level regression'],
  ['Concurrency test', 'Realistic concurrent sessions, transaction overlap', 'Throughput & tail latency within guardrails'],
  ['Resource test', 'CPU, I/O, memory, temp, connections, storage', 'No resource-limit or headroom breach'],
  ['Canary', 'Limited scope / tenant / replica / cohort where supported', 'Guardrails green for the observation window'],
];

const IDENTITIES = [
  ['Telemetry collector', 'Read approved performance views, metadata, plan sources', 'DDL, DML, session termination, privilege changes'],
  ['Analysis agent', 'Read normalized evidence & approved metadata', 'Direct DB connection with mutation rights'],
  ['Validation runner', 'Tests in isolated validation environment', 'Production writes (unless separately approved)'],
  ['Change planner', 'Propose change plan & rollback plan', 'Execute the change; approve its own plan'],
  ['Execution gateway', 'Only approved action types on exact approved targets', 'Unscoped SQL, arbitrary shell, privilege escalation'],
  ['Approver', 'Approve/reject within delegated scope', 'Modify evidence or silently alter the change'],
  ['Auditor', 'Read immutable decision & execution records', 'Mutate DB or alter audit history'],
];

const ROLLBACK = [
  ['SQL / app query change', 'Restore prior query/app artifact via deployment system', 'DB-side rollback cannot undo behaviour already observed'],
  ['Index creation', 'Drop the new index if safe & supported', 'Check constraint support / later dependencies first'],
  ['Index removal', 'Recreate index from recorded definition', 'Rebuild time & workload impact may be significant'],
  ['Statistics update', 'Re-gather / restore supported state; else restore settings + monitor', 'Exact restoration may not be supported — never promise it'],
  ['Configuration change', 'Restore previous value; restart/reload if required', 'Some params dynamic, others need restart + dependencies'],
  ['Session termination', 'No true rollback — incident response & app recovery', 'Therefore: explicit emergency runbook only'],
];

const GUARDRAILS = [
  ['p95/p99 latency', 'Sustained rise beyond workload threshold', 'Stop rollout; assess rollback'],
  ['Error rate', 'Increase beyond SLO tolerance', 'Stop immediately; rollback if change-linked'],
  ['Lock waits', 'Material rise in duration / blocked sessions', 'Pause expansion; investigate contention'],
  ['CPU / I/O', 'Sustained saturation or headroom breach', 'Stop rollout; assess capacity impact'],
  ['Replication / HA', 'Lag or health breach', 'Stop; follow platform recovery policy'],
  ['Connection pool', 'Exhaustion or timeout increase', 'Stop; assess query & connection behaviour'],
  ['Correctness signal', 'Mismatch in app/result validation', 'Immediate stop; revert; open incident'],
  ['Execution anomaly', 'Unexpected DDL duration, locks, partial state', 'Stop further steps; engine-specific recovery'],
];

const CHALLENGE = [
  ['Diagnosis challenger', 'Could another query, lock, deployment or resource issue explain the symptom?', 'Alternative hypotheses + evidence gaps'],
  ['Optimization challenger', 'What workload/parameter distribution makes this candidate worse?', 'Counterexample matrix + trade-off analysis'],
  ['Correctness verifier', 'What semantics, constraints or contracts could change?', 'Correctness checklist + test evidence'],
  ['Performance verifier', 'Is the improvement repeatable at workload level?', 'Benchmark & replay report'],
  ['Security verifier', 'Are permissions, data handling & scope compliant?', 'Security & policy result'],
  ['Final gate verifier', 'Are all mandatory checks complete & bound to the exact change?', 'Signed gate decision'],
];

const FAILURES = [
  ['Telemetry unavailable', 'Evidence marked incomplete; suspend recommendations needing that signal'],
  ['Agent timeout / crash', 'Persist state; bounded retry; never advance without required output'],
  ['Conflicting conclusions', 'Escalate to challenge/review; retain both hypotheses & evidence'],
  ['Policy service unavailable', 'Fail closed for all mutation & approval-dependent actions'],
  ['Audit store unavailable', 'Block production mutation; retain durable local event buffer where safe'],
  ['Ambiguous execution response', 'No blind retry — reconcile actual DB state via execution ledger'],
  ['Rollback fails', 'Stop all rollout; critical incident; human recovery runbook'],
  ['DB failover mid-change', 'Re-discover primary & transaction state; revalidate before resuming'],
];

const AUDIT = [
  ['Recommendation', 'ID, target, fingerprint, candidate, evidence refs, agent versions'],
  ['Challenge', 'Challenger identity, objections, counterexamples, disposition, rationale'],
  ['Validation', 'Dataset/workload profile, harness version, results, limitations, timestamp'],
  ['Risk decision', 'Scoring dimensions, policy version, hard-stop results, tier'],
  ['Approval', 'Approver identity, scope, exact change hash, expiry, decision'],
  ['Execution', 'Execution identity, SQL/DDL hash, target, timestamps, checkpoints, result'],
  ['Rollback', 'Trigger, recovery action, status, residual risk, incident reference'],
  ['Outcome', 'Before/after metrics, workload comparability, benefit & regression result'],
];

const GATE = [
  ['Correctness proven', 'Semantic, transaction & application checks appropriate to change class', 'Block'],
  ['Performance benefit demonstrated', 'Representative benchmark/replay with noise & workload context', 'Block or return to design'],
  ['Risk within policy', 'Risk assessment + all hard-stop checks passed', 'Block or higher-tier review'],
  ['Authorization valid', 'Exact target & change hash approved by authorized owner', 'Block'],
  ['Rollback ready', 'Tested reversal or approved compensating recovery', 'Block autonomous execution'],
];

const MILESTONES = [
  ['M1 — Read-only trust layer', 'Collector identity, telemetry, fingerprinting, plan history, evidence store', 'Overhead, permissions & redaction validated'],
  ['M2 — Recommendation integrity', 'SQL/index candidates, engine-aware rules, challenger, evidence contract', 'DBA-reviewed precision baseline'],
  ['M3 — Verification harness', 'Semantic tests, plan comparison, replay, concurrency checks', 'Repeatable reports + known limitations'],
  ['M4 — Governance', 'Risk scoring, policy service, approvals, exact-change binding', 'Authorization-bypass tests pass'],
  ['M5 — Controlled execution', 'Execution gateway, canary, monitoring, rollback ledger', 'Non-prod changes executed & recovered safely'],
  ['M6 — Limited production autonomy', 'Narrow allowlist of reversible, low-risk operations', 'Approved pilot with measured success'],
];

const RISK_DIMS = [
  ['Business criticality', 20], ['Blast radius', 20], ['Correctness uncertainty', 20],
  ['Reversibility difficulty', 15], ['Operational impact', 15], ['Privilege sensitivity', 10],
];

const HARD_STOPS = [
  'Correctness validation fails or is inconclusive where equivalence is mandatory',
  'Candidate touches protected objects / regulated paths / critical constraints outside approved scope',
  'Required rollback cannot be demonstrated, or action is not safely reversible',
  'Telemetry stale, incomplete or inconsistent beyond threshold',
  'DB health already degraded, or headroom below policy minimum',
  'Approval expired, target identity changed, or scope differs from approved plan',
  'Agent evidence contains untrusted instructions or suspicious SQL/comment payloads',
  'Kill switch, audit pipeline or policy service unavailable',
];

function RiskCalculator() {
  const [scores, setScores] = useState([3, 3, 4, 2, 3, 2]);
  const total = Math.round(scores.reduce((s, v, i) => s + (v / 5) * RISK_DIMS[i][1], 0));
  const band = total <= 24 ? ['Low', 'May execute only pre-approved, reversible allowlisted actions in a validated environment']
    : total <= 49 ? ['Moderate', 'Human approval required for production; non-production may be policy-authorized']
    : total <= 74 ? ['High', 'Explicit DBA/change-owner approval, maintenance window, enhanced monitoring']
    : ['Critical', 'Block autonomous production execution — specialist-led change process'];
  return (
    <div className="risk-grid">
      <div>
        {RISK_DIMS.map(([n, w], i) => (
          <label className="risk-row" key={n}>
            <span><b>{n}</b> <small>weight {w}% · 1=safe/easy → 5=critical/hard</small></span>
            <input type="range" min="1" max="5" step="1" value={scores[i]} aria-label={n}
              onChange={e => setScores(s => s.map((v, j) => j === i ? +e.target.value : v))} />
            <b className="risk-val">{scores[i]}</b>
          </label>
        ))}
        <p className="src">Score = Σ (dimension ÷ 5 × weight), normalised 0–100. Thresholds are illustrative —
          tune in pilot with DB, security &amp; ops owners. Risk scoring never overrides a hard stop.</p>
      </div>
      <div className={`gate-verdict ${band[0] === 'Critical' ? 'block' : 'pass'}`} role="status">
        <b>RISK SCORE</b><span>{total} / 100</span><b>{band[0].toUpperCase()} BAND</b><small>{band[1]}</small>
      </div>
    </div>
  );
}

export default function Safety() {
  return (
    <>
      <Header page="safety" sub={[['#safety-lifecycle','Lifecycle'],['#safety-correctness','Correctness'],['#safety-risk','Risk'],['#safety-rollback','Rollback'],['#safety-challenge','Challenge'],['#safety-gate','Final Gate']]} />

      <div className="subhero">
        <p className="kicker">Page 2 · Safety &amp; Autonomous Execution</p>
        <h1>No production change without evidence, policy authorization &amp; recovery readiness.</h1>
        <p>How QUERYNEX AI moves from a detected issue to a safely validated, governed optimization —
          controls across agents, evidence, permissions, testing, execution, rollback and learning.</p>
        <p className="invariant">Primary invariant: preserve intended query semantics, transaction behaviour,
          security boundaries and availability. Performance is pursued only inside those constraints.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <S id="safety-lifecycle" kicker="01 · Autonomy lifecycle" title="State machine — no skipped states">
          <p className="states">{STATES.map(s => s[0]).join('  →  ')}</p>
          <T heads={['State', 'Meaning', 'Permitted transition']} rows={STATES} />
          <ul className="plain">
            <li>Every transition: explicit event — actor, timestamp, evidence refs, policy version.</li>
            <li>Expired approval, changed metadata, stale baseline or changed SQL invalidates READY.</li>
            <li>Retries idempotent — never duplicate a schema/config change (durable execution ledger).</li>
            <li>Agents cannot self-approve high-risk recommendations; a failed mandatory gate cannot be overridden by confidence or predicted benefit.</li>
            <li>Emergency stop halts new tasks and prevents queued changes starting.</li>
          </ul>
          <h3 className="sub">Optimization change classes — risk decides the control</h3>
          <T heads={['Change class', 'Examples', 'Principal risks', 'Default control']} rows={CLASSES} />
        </S>

        <S id="safety-correctness" kicker="02 · Correctness" title="Correctness verification — faster is not enough">
          <p className="lead">A candidate can match rows on one sample yet change behaviour for NULLs, duplicates,
            ordering, precision, isolation, concurrency or skewed parameters. Correctness is multi-dimensional:</p>
          <T heads={['Dimension', 'Required checks', 'Evidence artifact']} rows={CORRECTNESS} />
          <h3 className="sub">Semantic comparison procedure</h3>
          <ol className="steps">
            <li>Capture original query, engine/version, schema snapshot, session settings.</li>
            <li>Build representative cases — boundary values, NULLs, duplicates, empty results, skewed parameters.</li>
            <li>Run original &amp; candidate on the same consistent dataset snapshot where feasible.</li>
            <li>Compare canonicalised result sets <b>preserving multiplicity</b> — never silently de-duplicate.</li>
            <li>Compare output schema, types, precision, error behaviour and side effects.</li>
            <li>Concurrency / isolation tests where locking or visibility can change.</li>
            <li>Record what could <b>not</b> be proven — unverified required property ⇒ block promotion.</li>
          </ol>
          <blockquote className="note">⚠ Limitation: result-set equivalence on finite test data is not a mathematical proof
            for all database states. High-risk rewrites need stronger reasoning, broader coverage and explicit owner approval.</blockquote>
          <h3 className="sub">Performance validation &amp; workload simulation</h3>
          <T heads={['Test layer', 'Method', 'Pass condition']} rows={PERF} />
          <ul className="plain">
            <li>Comparable windows: account for volume, query mix, parameter distribution, cache state.</li>
            <li>Record p50/p95/p99, throughput, errors, CPU, I/O, memory, waits, lock time.</li>
            <li>Never declare a win from a single execution or average latency alone; use noise bands / statistical confidence.</li>
          </ul>
        </S>

        <S id="safety-risk" kicker="03 · Risk & authorization" title="Risk scoring, hard stops & least privilege">
          <h3 className="sub">Try the risk model — drag each dimension 1–5</h3>
          <RiskCalculator />
          <T heads={['Risk band', 'Illustrative score', 'Autonomy policy']} rows={[
            ['Low', '0–24', 'Pre-approved reversible allowlist only, validated environment'],
            ['Moderate', '25–49', 'Human approval for production; non-prod may be policy-authorized'],
            ['High', '50–74', 'Explicit DBA/change-owner approval + maintenance window + enhanced monitoring'],
            ['Critical', '75–100', 'No autonomous production execution — specialist-led process'],
          ]} />
          <h3 className="sub">Hard-stop conditions — any one blocks, regardless of score</h3>
          <ul className="plain hard">{HARD_STOPS.map(h => <li key={h}>⛔ {h}</li>)}</ul>
          <h3 className="sub">Permission architecture — identities separated by design</h3>
          <T heads={['Identity', 'Allowed', 'Explicitly denied']} rows={IDENTITIES} />
          <ul className="plain">
            <li>Short-lived / workload-identity credentials; approval bound to a <b>hash of the exact change</b> + target + scope + window.</li>
            <li>Preconditions revalidated immediately before execution; statement allowlists; dangerous classes denied by default.</li>
            <li>Statement/lock timeouts, resource limits, cancellation policy; immutable audit before, during and after.</li>
          </ul>
          <p className="src">This is the same Tier 0–5 model summarised on the Introduction page.</p>
        </S>

        <S id="safety-rollback" kicker="04 · Execution" title="Controlled execution, guardrails & rollback">
          <div className="two-col">
            <div>
              <h3 className="sub">Pre-execution checklist</h3>
              <ul className="plain">
                <li>Target instance, engine version, schema &amp; object identities match the approved plan</li>
                <li>DB health &amp; baseline within bounds; approval valid; window open</li>
                <li>Backup / snapshot / metadata capture complete</li>
                <li>Rollback rehearsed; canary scope, monitoring window &amp; stop thresholds set</li>
                <li>On-call owner &amp; escalation route available</li>
              </ul>
            </div>
            <div>
              <h3 className="sub">Execution sequence</h3>
              <ol className="steps">
                <li>Acquire scoped change lease (no conflicting automation)</li>
                <li>Record pre-change metrics &amp; metadata</li>
                <li>Execute the smallest safe unit</li>
                <li>Check engine response, locks, resources, app health</li>
                <li>Canary workload vs guardrail metrics</li>
                <li>Expand only when each checkpoint passes</li>
                <li>Close with evidence &amp; measured outcome — or roll back</li>
              </ol>
            </div>
          </div>
          <h3 className="sub">Rollback patterns by change type</h3>
          <T heads={['Change type', 'Recovery strategy', 'Cautions']} rows={ROLLBACK} />
          <blockquote className="note">Rollback is not always reversal: for session termination and some physical/data
            changes the platform must use compensating recovery — or prohibit autonomous execution — rather than claim a rollback exists.</blockquote>
          <h3 className="sub">Monitoring guardrails &amp; automatic stops</h3>
          <T heads={['Signal', 'Illustrative trigger', 'Action']} rows={GUARDRAILS} />
          <p className="src">Thresholds are per-workload — a universal threshold is unsafe (normal latency &amp; volatility vary).
            </p>
        </S>

        <S id="safety-challenge" kicker="05 · Challenge & audit" title="Independent verification, failure behaviour, evidence">
          <h3 className="sub">Separation of duties — proposer ≠ sole verifier</h3>
          <T heads={['Review role', 'Must answer', 'Required artifact']} rows={CHALLENGE} />
          <h3 className="sub">Failure scenarios — expected behaviour</h3>
          <T heads={['Scenario', 'System behaviour']} rows={FAILURES} />
          <h3 className="sub">Audit record — minimum fields, every artifact</h3>
          <T heads={['Artifact', 'Minimum fields']} rows={AUDIT} />
          <ul className="plain">
            <li>Show supporting <b>and</b> contradicting observations; measured facts ≠ hypotheses ≠ estimates.</li>
            <li>Confidence and evidence coverage displayed separately — confidence must not hide missing evidence.</li>
            <li>Original &amp; modified SQL, plan diffs and exact execution artifacts preserved; DBA rejection reason captured.</li>
          </ul>
        </S>

        <S id="safety-gate" kicker="06 · Final gate & delivery" title="Production promotion gate">
          <T heads={['Gate check', 'Required proof', 'On failure']} rows={GATE} />
          <p><b>Decision values:</b> PASS (proceed in scope) · PASS_WITH_CONDITIONS (enumerated limits only) ·
            REJECT (unsafe/unsupported/under-evidenced) · DEFER (more telemetry/tests/approval/window needed) ·
            ROLLBACK (guardrail breach after deployment). Try the interactive version on the <a href="#top">Introduction page</a>.</p>
          <h3 className="sub">MVP sequence — trust layer first</h3>
          <T heads={['Milestone', 'Build scope', 'Exit evidence']} rows={MILESTONES} />
          <h3 className="sub">Definition of Done (release-blocking)</h3>
          <ul className="plain">
            <li>Every recommendation traceable to source evidence + engine/version; every change type has a validation profile &amp; autonomy policy</li>
            <li>Production mutation technically impossible via read-only identities; gateway rejects stale approvals &amp; altered payloads</li>
            <li>Correctness / policy / missing-evidence failure blocks promotion; canary stops tested; rollback rehearsed</li>
            <li>Complete recommendation-to-outcome audit trail; kill switch halts new execution safely</li>
            <li>Pilot shows measurable value with zero correctness or availability regressions</li>
          </ul>
          <h3 className="sub">Still to resolve — Architecture Decision Records</h3>
          <ul className="plain">
            <li>First production adapter &amp; versions in scope?</li>
            <li>Replay on customer staging, sanitized snapshots, or managed isolated environment?</li>
            <li>SQL-equivalence tooling &amp; deterministic parsers per engine?</li>
            <li>Credential brokering/rotation isolated from the agent runtime — how?</li>
            <li>Which changes, if any, qualify for autonomous production execution in release 1?</li>
            <li>SLOs, criticality labels &amp; approval policies — what is customer-configurable?</li>
            <li>How are engine-specific rollback limits represented &amp; enforced?</li>
          </ul>
          <p className="src">Agent output contract: task/finding ID · agent name+version · target context ·
            status · observations · hypotheses · recommendations · risks/counterarguments · validation requirements ·
            limitations · next state — orchestrator validates before accepting any result.</p>
          <p><a className="btn btn-link" href="#top">← Back to Introduction</a></p>
        </S>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>QUERYNEX AI · Safety &amp; Autonomous Execution · Correctness first. Evidence always. Controlled autonomy.</p>
      </footer>
    </>
  );
}
