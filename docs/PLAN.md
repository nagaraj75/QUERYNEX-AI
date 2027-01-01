# QUERYNEX AI — Website Plan & Design

> Built under the gated workflow: **Understand → Constrain → Decompose → Plan → Alternatives →
> Execute → Challenge → Final Gate**. Approval taken before Execute (user chose: Vite + React,
> dark-navy hero / light body).
> Sources read in full: `QUERYNEX_AI_PRD.docx` v1.0 (21 sections + Appendices A–B, 4 images) and
> `QUERYNEX_AI_Safety_Autonomous_Execution_Framework.docx` v1.0 (15 sections + Appendices A–B, 2 images).

## 1. Understand — what the product is

QUERYNEX AI is an autonomous database performance & query-intelligence platform: it observes workloads,
diagnoses bottlenecks, designs candidates, **challenges itself**, validates correctness/performance,
and executes only within policy — with rollback. Core promise (PRD §1): improve response time,
throughput and efficiency *without* compromising correctness, transaction semantics, availability,
security or control. Non-negotiable (PRD §11): a faster query whose semantics change is **not** an optimization.

## 2. Constrain — rules every page obeys

| # | Constraint | Source |
|---|---|---|
| C1 | Logo = PRD cover image (`image1.png`, 1228×374), placed *inbuilt*: page navy sampled from the PNG itself (`#102B45`), zero border/shadow/padding-box, in nav, hero and footer | User + pixel sample |
| C2 | Correctness first, evidence always, controlled autonomy — on every page | Both docs, passim |
| C3 | Read-only by default; Tier 4 needs human approval; Tier 5 blocked | PRD §12, Safety §6 |
| C4 | Metrics shown as *pilot targets to validate*, never as achieved results/guarantees | PRD §3.3 |
| C5 | No claim that QUERYNEX replaces the DB optimizer, monitoring tools, or DBAs | PRD §1.2 |
| C6 | Engine-specific honesty: unsupported actions marked unsupported | PRD §6 |
| C7 | Accessibility: keyboard focus visible, labelled controls, contrast, reduced-motion respected | PRD §14 |

## 3. Decompose — Introduction page (this build) vs later pages

**This build — `src/App.jsx`, one page, 10 anchored sections:**
1. Hero (seamless logo) · 2. Problem table · 3. **Traditional vs Agentic** (toggle flow + 8-row comparison table)
4. 9-step control loop (clickable + auto-play tour) · 5. Data pipeline · 6. Reference architecture
   (native diagram) · 7. 16 agents (group filter) · 8. Safety: lifecycle states, Tiers 0–5 (clickable),
   Final Gate (interactive 5-check permit/block demo) · 9. Engines/personas/metrics · 10. Roadmap & principles.

**Built — Page 2 `Safety` (`src/Safety.jsx`, route `#/safety`):** lifecycle state machine + change classes ·
correctness dimensions + semantic-comparison procedure + performance-validation layers · interactive risk
calculator (weighted 0–100, band policy) + hard stops · permission architecture · execution checklist/sequence,
rollback patterns, guardrail stops · challenge roles, failure scenarios, audit artifacts · Final Gate table &
decisions · MVP M1–M6 · Definition of Done · open ADRs (App. B). Routing is hash-based in `App.jsx`
(no router dependency); Safety in-page anchors use `#safety-*` so they never bounce to Introduction.

**Built — Page 3 `Agents` (`src/Agents.jsx`, route `#/agents`):** orchestration chain (Planner→Executor→
Challenge→Verifier→Human→Final Gate, clickable) · loop-phase map for all 16 agents · searchable/filterable
roster with per-agent detail (responsibilities, outputs, bounds) · agent output contract (Safety App. A) ·
challenge-role cross-link to Safety §05 · rules of engagement. Router in `App.jsx` now resolves
`intro | safety | agents` from the hash; each page’s in-page anchors are prefixed (`#safety-*`, `#agents-*`).

**Built — Page 4 `Demo` (`src/Demo.jsx`, route `#/demo`):** one console covering fleet snapshot · 3 scenarios ·
9-step loop (run/step/pause/speed) with per-step evidence + participating agents · before/after metrics chart ·
risk sliders driving tier policy · human approval gate (approver required, Critical blocks) · canary deploy +
rollback · live Final-Gate checklist (5 checks derived from progress) · audit log. Deterministic illustrative
simulation, labelled as such. *(Defaults note: loop/tier/orchestration selectors now start at index 0 —
Observe / Tier 0 / Planner — not at Challenge/Tier 4.)*

**Built — Page 5 `Problem` (`src/Problem.jsx`, route `#/problem`):** clickable explorer for PRD §2’s six
challenges (impact, response, signals, agents, mapped demo scenario) · manual-vs-agentic incident timelines
(illustrative) · persona jobs-to-be-done selector (PRD §4/§2.1) · cost-of-delay calculator driven entirely by
user-supplied assumptions with the formula shown (no invented PRD savings claims).

**Built — Page 6 `Engines` (`src/Engines.jsx`, `#/engines`) + Page 7 `Contact` (`src/Contact.jsx`, `#/contact`):**
engine selector (scope/sources/caveats per PRD §6, MVP-first) · capability matrix marking only PRD-listed scope ·
§16 integration cards. Contact: validated pilot form (front-end only — localStorage copy + mailto handoff, nothing
sent to a server) · 4-step “what happens next” to the PRD §20 go/no-go gate. Also: deploy-ready — `vercel.json`
present; actual Vercel deploy requires the owner’s Vercel login (`npx vercel --prod`).


**Built — Page 8 `Roadmap` (`#/roadmap`) + Page 9 `Metrics` (`#/metrics`):** clickable P0–P5 phase explorer (scope/exit/gate/M1–M6 mapping); pilot scorecard with per-metric actual inputs, live pass/watch/fail chips and verdict (sample data labelled illustrative; correctness >0 fails outright). Header primary nav now includes Roadmap + Metrics.

**Planned later pages** (each needs its own approval gate):
`Problem` deep-dive · `Control Loop` walkthrough · `Agents` detail · `Safety` (validation layers, hard stops,
permission architecture, rollback patterns) · `Engines` adapters · `Roadmap` · `Pilot metrics` · Contact/CTA.
Recommended IA mirrors PRD §13.1 workspaces: Command Center, Query Intelligence, Root Cause Explorer,
Optimization Studio, Agent Activity, Change Control, Reports, Policies.


**Header/layout redesign (approved A + amber CTA):** shared `src/Header.jsx` two-tier header on all pages (primary page nav spread edge-to-edge with active-page underline, amber Request Pilot pill, slim per-page section sub-bar); content container widened 1120px → fluid 1400px with paragraph measure capped at 82ch.

## 4. Plan — build

- Stack (approved): Vite + React 19, no other dependencies. `npm run dev` / `npm run build`.
- Files: `index.html`, `vite.config.js`, `src/main.jsx`, `src/App.jsx` (all content+state),
  `src/index.css` (brand tokens), `public/logo.png` (extracted losslessly from the PRD docx),
  `docs/PLAN.md` (this file).
- Diagrams are **native HTML/CSS**, not pasted PNGs: PRD image3 (architecture) and Safety image2
  (Final Gate) ship in the source with overlapping/colliding text; rebuilding preserves meaning,
  gains interactivity and responsiveness. PRD image2 (loop) and image4 (pipeline) are likewise
  recreated as interactive components. The only raster image is the logo.

## 5. Alternatives considered

| Option | Verdict |
|---|---|
| A. Single self-contained `index.html` | Rejected by user in favour of B |
| **B. Vite + React** | **Chosen (user-approved before Execute)** — component-ready for later pages |
| C. Astro | Best long-term content-site option; deferred unless multi-page publishing outgrows React |

## 6. Design system

- Colour: navy `#102B45` (sampled logo bg), deep navy `#16405F`, cyan `#5BC8E8` (logo ring),
  amber `#F5B84C` (logo sparkline), ink `#14232E` on white; semantic gold (governance) / green (execution) / red (block).
- Type: system stack (no web-font dependency → works offline, instant load).
- Layout: sticky navy nav (logo left, anchors right), full-bleed navy hero, 1120px content column,
  tables scroll horizontally on small screens, grids collapse at ≤760px.
- Motion: loop auto-tour + fade on detail panels; disabled under `prefers-reduced-motion`.

## 7. Challenge — findings applied before/at build

1. Source architecture & Final-Gate PNGs have colliding text → rebuilt natively (above).
2. "PA SS" typo in Final-Gate verdict string → fixed.
3. Logo as a bordered `<img>` would look patched → hero/nav/footer backgrounds use its exact sampled
   pixel colour; verified visually + by pixel sample.
4. Risk of overselling → all PRD §3.3 numbers labelled *pilot targets\**, with measurement methods.
5. Empty states/interactions: agent filter uses derived groups (no dead buttons); Final Gate starts
   BLOCKED (2 unchecked) so the permit state must be earned — mirroring the real gate.

## 8. Final Gate — for this page

- [x] Correctness: every figure/table traced to PRD/Safety section (cited inline); no invented metrics.
- [x] Performance: zero extra dependencies; logo 38 KB; builds to static assets.
- [x] Risk within policy: documentation/marketing page only — no DB connections, no data collection.
- [x] Authorization: stack (B) and visual direction approved by user before Execute.
- [x] Rollback: site is additive files only; revert = delete the new files. Source `.docx` files untouched.
- Verification: `npm install && npm run build` must pass; page checked in browser at desktop + mobile widths.

## 9. Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
npm run preview  # serve the production build locally
```

**Vercel-ready:** `vercel.json` pins framework/build/output (`dist/`) and adds the SPA rewrite
(`/(.*) → /index.html`) so deep links resolve; routing itself is hash-based (`#/safety`, `#/agents`),
so it also works from any static host with no server config.
