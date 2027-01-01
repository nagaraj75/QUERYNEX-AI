import { useEffect, useRef, useState } from 'react';
import Header from './Header.jsx';

/* Page content — see component. */

const STEPS = [
  ['Observe', 'Telemetry Intelligence', 'Baseline established: p50/p95/p99, plans, waits, locks, resources (read-only, <2% overhead target)'],
  ['Detect', 'Query Workload Analyst', 'Fingerprint drift vs baseline flagged with deviation + confidence + evidence window'],
  ['Diagnose', 'Plan · Lock · Resource · Root Cause', 'Supporting AND contradicting evidence correlated; cause separated from symptom'],
  ['Design', 'Index · SQL · Config agents', 'Candidates generated with expected benefit, costs, trade-offs and rollback plan'],
  ['Challenge', 'Optimization Challenge', 'Independent challenger: counter-hypotheses, hidden costs, edge cases recorded'],
  ['Validate', 'Correctness · Simulation', 'Semantic equivalence + plan/workload replay + concurrency checks in sandbox'],
  ['Approve', 'Risk & Governance', 'Risk-tiered policy gate: autonomy level, approver and change window enforced'],
  ['Deploy', 'Change Execution', 'Staged canary via execution gateway; guardrails watched; rollback armed'],
  ['Learn', 'Outcome & Learning', 'Before/after on comparable windows; baselines + confidence updated from measured result'],
];

const SCENARIOS = {
  slow: {
    label: '🐢 Slow-query regression', tier: 3,
    metrics: [['p50 ms', 410, 92], ['p95 ms', 1800, 260], ['CPU %', 71, 34], ['Throughput qps', 120, 310]],
    gateFail: null, verdict: '✓ DEPLOYED — canary green, outcome measured',
    detail: 'Stale statistics flipped the plan to a seq-scan. Candidate: statistics refresh (no SQL change).',
  },
  lock: {
    label: '🔒 Lock contention', tier: 4,
    metrics: [['Blocked sessions', 37, 37], ['Blocker age min', 14, 14], ['p95 ms', 2400, 2400], ['Throughput qps', 85, 85]],
    gateFail: 6, verdict: '⛔ DEFERRED at approval — owner action required',
    detail: 'Batch-job transaction scope holds locks. No candidate clears governance; session termination is never autonomous.',
  },
  unsafe: {
    label: '⚠️ Unsafe rewrite', tier: 4,
    metrics: [['p95 ms (predicted)', 1900, 900], ['p95 ms (actual)', 1900, null], ['Rows matched?', 100, 97], ['Correctness', 100, 0]],
    gateFail: 5, verdict: '✕ REJECTED at Validate — nothing deployed',
    detail: 'JOIN-removal rewrite is faster in replay but changes NULL/duplicate semantics. Correctness gate stops the line.',
  },
};

const RISK_DIMS = [['Business criticality', 20], ['Blast radius', 20], ['Correctness uncertainty', 20],
  ['Reversibility difficulty', 15], ['Operational impact', 15], ['Privilege sensitivity', 10]];

const FLEET = [
  ['PostgreSQL 15 · prod-db-1', '98', 'Healthy · 1 regression watch'],
  ['PostgreSQL 15 · prod-db-2', '96', 'Healthy'],
  ['MySQL 8 · analytics-1', '91', 'I/O watch'],
  ['SQL Server 2019 · erp-1', '94', 'Healthy · Query Store on'],
];

function Bars({ rows }) {
  const max = Math.max(...rows.flatMap(r => [r[1], r[2]]).filter(v => v != null));
  return (
    <svg viewBox="0 0 560 212" className="bars-svg" role="img" aria-label="Before and after metrics chart">
      {rows.map(([label, before, after], i) => {
        const y = 18 + i * 44, bw = v => Math.round((v / max) * 300);
        return (
          <g key={label} fontSize="12">
            <text x="0" y={y + 13} fill="#14232E" fontWeight="700">{label}</text>
            <rect x="150" y={y} width={bw(before)} height="13" rx="3" fill="#B3543F" />
            <text x={156 + bw(before)} y={y + 11} fill="#B3543F">{before}</text>
            {after == null
              ? <text x="150" y={y + 32} fill="#54687A">— not deployed (rejected)</text>
              : <><rect x="150" y={y + 17} width={bw(after)} height="13" rx="3" fill="#3E8B5F" />
                <text x={156 + bw(after)} y={y + 28} fill="#175C38">{after}</text></>}
          </g>
        );
      })}
      <text x="150" y="206" fontSize="11" fill="#B3543F">■ before</text>
      <text x="230" y="206" fontSize="11" fill="#175C38">■ after (illustrative)</text>
    </svg>
  );
}

/* Diagnose visuals (illustrative, scenario-specific) */
function PlanDiff({ unsafe }) {
  const box = (x, y, w, title, sub, stroke) => (
    <g fontSize="12">
      <rect x={x} y={y} width={w} height="44" rx="7" fill="#fff" stroke={stroke} strokeWidth="2.5" />
      <text x={x + w / 2} y={y + 19} textAnchor="middle" fontWeight="800" fill="#102B45">{title}</text>
      <text x={x + w / 2} y={y + 36} textAnchor="middle" fill="#54687A">{sub}</text>
    </g>
  );
  return (
    <div className="demo-viz">
      <svg viewBox="0 0 540 168" role="img" aria-label="Execution plan comparison" className="bars-svg">
        <text x="105" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B3543F">CURRENT PLAN (slow)</text>
        <text x="435" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill={unsafe ? '#B3543F' : '#175C38'}>{unsafe ? 'CANDIDATE (unsafe)' : 'CANDIDATE PLAN'}</text>
        {box(25, 30, 170, 'Seq Scan · orders', 'filter customer_id = ?', '#B3543F')}
        {box(45, 92, 150, 'Rows', 'est 10 / actual 2.4M', '#B3543F')}
        <line x1="110" y1="74" x2="120" y2="92" stroke="#54687A" strokeWidth="2" />
        {unsafe
          ? box(345, 30, 185, 'JOIN removed', 'faster — but semantics differ', '#B3543F')
          : box(330, 30, 200, 'Index Scan · idx_orders_cust', 'index-only, targeted rows', '#3E8B5F')}
        {box(355, 92, 170, unsafe ? '✕ NULL rows dropped' : 'Rows', unsafe ? 'duplicates collapsed' : 'est 9.8k / actual 10.2k', unsafe ? '#B3543F' : '#3E8B5F')}
        <line x1="440" y1="74" x2="440" y2="92" stroke="#54687A" strokeWidth="2" />
        <line x1="212" y1="52" x2="328" y2="52" stroke="#102B45" strokeWidth="2.5" markerEnd="url(#arr)" />
        <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6" fill="#102B45" /></marker></defs>
        <text x="270" y="150" textAnchor="middle" fontSize="12" fill="#54687A">
          {unsafe ? 'Plan looks cheaper — Correctness will reject it at Validate (step 6).' : 'Diagnosis: stale statistics flipped the plan; estimates are off by ~240×.'}
        </text>
      </svg>
    </div>
  );
}

function LockGraph() {
  return (
    <div className="demo-viz">
      <svg viewBox="0 0 540 176" role="img" aria-label="Blocking chain graph" className="bars-svg">
        <text x="110" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#B3543F">BLOCKER</text>
        <text x="435" y="18" textAnchor="middle" fontSize="12" fontWeight="800" fill="#102B45">BLOCKED (×37 sessions)</text>
        <rect x="25" y="62" width="180" height="54" rx="8" fill="#FBEDE8" stroke="#B3543F" strokeWidth="2.5" />
        <text x="115" y="86" textAnchor="middle" fontSize="13" fontWeight="800" fill="#102B45">Batch txn T-8841</text>
        <text x="115" y="105" textAnchor="middle" fontSize="12" fill="#54687A">age 14m · holds lock on orders</text>
        {[28, 70, 112].map((y, i) => (
          <g key={y} fontSize="12">
            <rect x="340" y={y} width="185" height="36" rx="7" fill="#fff" stroke="#7FA8BE" strokeWidth="2" />
            <text x="432" y={y + 23} textAnchor="middle" fontWeight="700" fill="#14232E">
              {i === 0 ? 'checkout query #90210' : i === 1 ? 'reporting query #90211' : `+ ${34} more sessions waiting`}
            </text>
            <line x1="205" y1="89" x2="338" y2={y + 18} stroke="#B3543F" strokeWidth="2" markerEnd="url(#arr2)" />
          </g>
        ))}
        <defs><marker id="arr2" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6" fill="#B3543F" /></marker></defs>
        <text x="270" y="168" textAnchor="middle" fontSize="12" fill="#54687A">Diagnosis: transaction scope + batch schedule — killing the blocker is not an autonomous action.</text>
      </svg>
    </div>
  );
}

export default function Demo() {
  const [scKey, setScKey] = useState(() => { // deep-link: #/demo?scenario=lock|slow|unsafe (from Problem page)
    const m = location.hash.match(/scenario=(slow|lock|unsafe)/);
    return m ? m[1] : 'slow';
  });
  const sc = SCENARIOS[scKey];
  const [step, setStep] = useState(-1); // last completed loop step
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [awaiting, setAwaiting] = useState(false);
  const [approvedBy, setApprovedBy] = useState('');
  const [deployed, setDeployed] = useState(false);
  const [rolledBack, setRolledBack] = useState(false);
  const [log, setLog] = useState([]);
  const auditRef = useRef(null);
  useEffect(() => { // keep newest audit entry visible as the box grows
    const el = auditRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [log]);
  const [scores, setScores] = useState([3, 3, 3, 2, 3, 2]);
  const risk = Math.round(scores.reduce((s, v, i) => s + (v / 5) * RISK_DIMS[i][1], 0));
  const band = risk <= 24 ? 'Low' : risk <= 49 ? 'Moderate' : risk <= 74 ? 'High' : 'Critical';
  const blocked = step >= 5 && sc.gateFail === 5 || step >= 6 && sc.gateFail === 6;
  const done = step >= 8;
  const stateRef = useRef({});
  stateRef.current = { step, scKey, awaiting, deployed };

  const addLog = line => setLog(l => [...l, line]);
  const reset = (k = scKey) => {
    setScKey(k); setStep(-1); setRunning(false); setAwaiting(false);
    setApprovedBy(''); setDeployed(false); setRolledBack(false); setLog([`$ demo reset — scenario: ${SCENARIOS[k].label}`]);
  };

  useEffect(() => { // follow ?scenario= changes even when already on the Demo page
    const onHash = () => {
      const m = location.hash.match(/scenario=(slow|lock|unsafe)/);
      if (m && m[1] !== scKey) reset(m[1]);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scKey]);

  const advance = () => {
    const { step: cur, scKey: k, awaiting: aw } = stateRef.current;
    const s = SCENARIOS[k], next = cur + 1;
    if (next > 8 || aw) return;
    if (next === 6) { // Approve is a human step — pause for the operator
      setAwaiting(true); setRunning(false);
      addLog(`⏸ Step 7 Approve reached — awaiting human decision (Tier ${s.tier} policy, risk ${risk})`);
      return;
    }
    setStep(next);
    addLog(`✓ ${next + 1}. ${STEPS[next][0]} — ${STEPS[next][2]}`);
    if (s.gateFail === next) { setRunning(false); addLog(`⛔ STOPPED at ${STEPS[next][0]}: ${s.verdict}`); }
    if (next === 7) { setDeployed(true); addLog('🚀 Canary deployed via execution gateway; guardrails green; rollback armed'); }
    if (next >= 8) setRunning(false);
  };

  useEffect(() => {
    if (!running) return;
    const t = setInterval(advance, 1500 / speed);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, speed]);

  const approve = () => {
    if (!approvedBy) return;
    setAwaiting(false); setStep(6);
    addLog(`✅ Approved by ${approvedBy} — bound to exact change hash + Tier ${sc.tier} scope + window`);
    if (sc.gateFail === 6) { addLog(`⛔ DEFERRED anyway: ${sc.detail}`); return; }
    setRunning(speed > 0);
  };
  const rollback = () => { setRolledBack(true); setRunning(false); addLog('↩ ROLLBACK executed — prior state restored, incidentary evidence retained'); };

  const gates = [
    ['Correctness proven', step >= 5 && sc.gateFail !== 5, sc.gateFail === 5 && step >= 5 ? 'FAILED — semantics differ' : 'Semantic + transaction checks (Validate)'],
    ['Performance benefit demonstrated', step >= 5 && sc.gateFail !== 5 && sc.gateFail !== 6, 'Replay vs noise band on comparable windows (Validate)'],
    ['Risk within policy', step >= 6 && band !== 'Critical' && sc.gateFail !== 6, `Score ${risk}/100 · ${band} band · no hard stop`],
    ['Authorization valid', !!approvedBy, approvedBy ? `Approved by ${approvedBy}` : 'Exact change hash + authorized approver'],
    ['Rollback ready', step >= 4, 'Reversal rehearsed before any deploy (Design)'],
  ];
  const gatePass = gates.every(g => g[1]);

  return (
    <>
      <Header page="demo" sub={[['#demo-run','Run'],['#demo-gate','Risk & Final Gate'],['#demo-audit','Audit Log']]} />

      <div className="subhero">
        <p className="kicker">Page 4 · Interactive Demo — all features, one console</p>
        <h1>Run the whole loop yourself. Break it, if you can.</h1>
        <p>Pick a scenario, run the 9-step loop, set the risk, approve (or try to deploy without approval),
          roll back the canary — every gate, agent and audit entry reacts. Deterministic illustration of the
          operating model; no live database is touched.</p>
      </div>

      <main id="main-content" className="wrap" tabIndex={-1}>
        <section className="section"><p className="kicker">Fleet snapshot (illustrative)</p>
          <div className="fleet">
            {FLEET.map(([n, h, s]) => <div key={n} className="card fleet-card"><p className="card-no">{n}</p><h3>{h}<small> /100 health</small></h3><p className="src">{s}</p></div>)}
          </div>
        </section>

        <section id="demo-run" className="section">
          <p className="kicker">01 · End-to-end run</p><h2>Scenario → Loop → Evidence → Deploy</h2>
          <div className="seg wrap-seg" role="group" aria-label="Scenario">
            {Object.entries(SCENARIOS).map(([k, s]) => <button key={k} className={scKey === k ? 'on' : ''} onClick={() => reset(k)}>{s.label}</button>)}
          </div>
          <p><b>Job:</b> {sc.detail} <span className="src">(scenario policy: Tier {sc.tier})</span></p>

          <div className="factory-controls">
            <button className="btn" disabled={blocked || done || awaiting} onClick={() => setRunning(r => !r)}>
              {running ? '⏸ Pause' : step < 0 ? '▶ Run demo' : '▶ Resume'}</button>
            <button className="btn ghost" disabled={running || blocked || done || awaiting} onClick={advance}>Step →</button>
            <button className="btn ghost" onClick={() => reset()}>Reset</button>
            <label className="speed">Speed <select value={speed} onChange={e => setSpeed(+e.target.value)} aria-label="Speed">
              <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></label>
          </div>

          <div className="loop-row demo-loop">
            {STEPS.map(([name], i) => (
              <div key={name} className={`loop-step static ${i === step ? 'on' : ''} ${i < step ? 'done' : ''} ${sc.gateFail === i && step >= i ? 'failed' : ''}`}>
                <b>{i < step || (i === step && !blocked && !awaiting) ? '✓' : i + 1}</b><span>{name}</span>{i < 8 && <i>→</i>}
              </div>
            ))}
          </div>

          <div className="two-col demo-panels">
            <div className="detail" aria-live="polite">
              <h3>{step < 0 ? 'Idle — press Run / Step' : `Step ${step + 1} — ${STEPS[step][0]}`}</h3>
              <p>{step < 0 ? 'Evidence, participating agents and gate results appear here as each step completes.'
                : STEPS[step][2]}</p>
              {step >= 0 && <p><b>Agents:</b> <span className="src">{STEPS[step][1]}</span></p>}
              {step >= 2 && (scKey === 'lock' ? <LockGraph /> : <PlanDiff unsafe={scKey === 'unsafe'} />)}
              {awaiting && (
                <div className="approve-box">
                  <label>Approver (required)<input type="text" placeholder="e.g. dba-lead@corp" value={approvedBy}
                    onChange={e => setApprovedBy(e.target.value)} aria-label="Approver identity" /></label>
                  <button className="btn" disabled={!approvedBy || band === 'Critical'} onClick={approve}>
                    ✅ Approve exact change {band === 'Critical' ? '(blocked: Critical risk)' : ''}</button>
                  <p className="src">Tier {sc.tier} + risk {risk}/100 ({band}): {band === 'Critical' ? 'autonomous & approved execution blocked — specialist process required.' : 'approval is bound to the exact change hash, scope and window; edits after approval invalidate it.'}</p>
                </div>
              )}
              {deployed && !rolledBack && <button className="btn ghost" onClick={rollback}>↩ Roll back canary</button>}
              {rolledBack && <p><b>↩ Rolled back.</b> Prior state restored; evidence + incident record retained. Reset to run again.</p>}
            </div>

            <div>
              <h3 className="sub" style={{ marginTop: 0 }}>Before / after</h3>
              <Bars rows={sc.metrics} />
              <p className="src">{deployed && !rolledBack ? sc.verdict : blocked ? sc.verdict : 'Deploy a passing scenario to see the after column become real (in this simulation).'}</p>
            </div>
          </div>
        </section>

        <section id="demo-gate" className="section">
          <p className="kicker">02 · Risk & Final Gate</p><h2>Set the risk — the gate reacts, approvals enforce</h2>
          <div className="risk-grid">
            <div>
              {RISK_DIMS.map(([n, w], i) => (
                <label className="risk-row" key={n}><span><b>{n}</b><small>weight {w}%</small></span>
                  <input type="range" min="1" max="5" value={scores[i]} aria-label={n}
                    onChange={e => setScores(s => s.map((v, j) => j === i ? +e.target.value : v))} /><b className="risk-val">{scores[i]}</b></label>
              ))}
              <p className="src">Try pushing all sliders to 5 (Critical): even a completed Validate cannot be approved or deployed. Try un-approving by resetting mid-run.</p>
            </div>
            <div>
              {gates.map(([n, ok, d]) => (
                <div key={n} className={`gate-check ${ok ? 'ok' : ''}`}><span>{ok ? '✅' : '○'}</span>
                  <span><b>{n}</b><small>{d}</small></span></div>
              ))}
              <div className={`gate-verdict ${gatePass && deployed ? 'pass' : 'block'}`} role="status" style={{ position: 'static' }}>
                <b>FINAL GATE</b><span>{rolledBack ? '↩ ROLLED BACK' : blocked ? '✕ BLOCKED' : gatePass && deployed ? '✓ PASS — Permit' : '○ NOT YET'}</span>
                <small>{gates.filter(g => g[1]).length}/5 checks passing{approvedBy ? ` · approver: ${approvedBy}` : ''}</small>
              </div>
            </div>
          </div>
        </section>

        <section id="demo-audit" className="section">
          <p className="kicker">03 · Audit trail</p><h2>Every action, timestamped in the log</h2>
          <div className="console" ref={auditRef} aria-live="polite">
            {log.length === 0 && <p><span className="lg-dim">$ audit log empty — run the demo</span></p>}
            {log.map((l, i) => <p key={i} className={l.startsWith('⛔') || l.startsWith('✕') ? 'lg-bad' : l.startsWith('✓') || l.startsWith('✅') ? 'lg-ok' : ''}>{l}</p>)}
          </div>
          <p className="src">Every step is recorded: recommendation → challenge → validation → risk → approval →
            execution → rollback → outcome, each with identity, scope, hash and policy version. In the real system this log is immutable and shared with auditors.</p>
          <p><a className="btn btn-link" href="#top">← Introduction</a>{' '}
            <a className="btn btn-link" href="#/agents">Agent Factory →</a>{' '}
            <a className="btn btn-link" href="#/safety">Safety Framework →</a></p>
        </section>
      </main>

      <footer className="footer">
        <img src="/logo.png" alt="QUERYNEX AI" className="foot-logo" />
        <p>QUERYNEX AI · Interactive Demo (illustrative simulation) · Correctness first. Evidence always. Controlled autonomy.</p>
      </footer>
    </>
  );
}
