# Current Task State — Spaarke Console prototype (2026-10)

> **Last Updated**: 2026-10-05 (checkpoint before /compact). **v4 committed (`ae1cc9f`) and pushed**; HANDOFF pinned to it.
> **Recovery**: read **Quick Recovery**, then [`HANDOFF.md`](HANDOFF.md) (the UI contract), then
> [`README.md`](README.md) (the design log: v4 section first, then v3, v2, then findings 1–40).

---

## Quick Recovery (READ THIS FIRST)

| Field | Value |
|---|---|
| **What** | Mode 1 UX prototype of the **Spaarke Console** (Assistant · Workspace · Context) for the ontology platform: worklist of rule-raised issues, the **decision wizard**, Decision Record |
| **Phase** | Design iteration. **v4** (v3's wizard + Do lane, record class, discard check, Email Review in the wizard pattern, Ontology admin, host → `WizardShell`) is the candidate contract; **owner review of v4 pending** |
| **Work here** | **`c:\code_files\spaarke-prototype-wt-spaarke-console\projects\2026-10-spaarke-console`** — a git worktree |
| **Branch** | `feature/2026-10-spaarke-console`, tracking `origin/feature/2026-10-spaarke-console` (github.com/spaarke-dev/spaarke-prototype). **v4 content `ae1cc9f`** (what HANDOFF pins), then this checkpoint commit. Earlier: v3 `0cc1548` + `80ae831`, v2.1 `b4af4e1`. Working tree clean after push. No PR (not requested) |
| **Run** | `npm install` (done) → `npm run dev` → http://localhost:5176 (the dev server does **not** survive the restart — start it again) |
| **Verify** | `npm run build` (clean) · `node scripts/walk-v4.cjs screenshots/v4` (17 steps) · `walk-wizard.cjs` (14, Decide lane) · `walk-v2.cjs` (13) · `walk-filters.cjs` (7). Last run 2026-10-05: all pass, **0 console errors** |
| **Status** | In progress, no blockers |
| **Next action** | `npm run dev` (dev server may not be running), then owner review of v4 (README → *Five-minute walkthrough (v4)*). Owner is telling the ontology project to use HANDOFF @ `ae1cc9f`. Open owner decisions: `WizardShell` host (HANDOFF §4.1), rule authoring in the Console vs MDA (finding 31), spec gaps for the ontology project (findings 27, 29, 30, 32, 33, 37, 39), routing the Email Review suggestions (HANDOFF §7) to email-communication-intelligence-r3 |

### ⚠️ Things that will bite a fresh session

1. **Two copies exist; edit only the worktree.** The main checkout `c:\code_files\spaarke-prototype\` still holds an
   **untracked, stale duplicate** at `projects/2026-10-spaarke-console` (v2.1-era). Delete it once the owner OKs — and
   not before `design.md`'s pointer is repointed (see *The ontology project*).
   - The main checkout is on `feature/uat-harness-framework` with **158 unrelated dirty files** and **one unpushed commit
     that is not ours** (`a53832a`, spe-admin harness). **Never push that branch** on this project's behalf.
2. **Before any push**, check `git status -sb` shows `...origin/feature/2026-10-spaarke-console`, never `origin/main`.
3. **Vite's watcher on Windows can miss edits made by scripts** (Python patch files). If the browser shows stale
   behaviour, `curl` the module (`/src/...`) to confirm, then restart with `npx vite --port 5176 --strictPort --force`.
   **Stopping a background `npx vite` task orphans the child `node` process on port 5176.** Find it with
   `Get-NetTCPConnection -LocalPort 5176` and stop that PID (check its command line first).
4. **Griffel type errors:** CSS shorthands (`padding`, `margin`, `border*`, `borderStyle`, `all`) are rejected; use
   `shorthands.*`. Join class names with `mergeClasses`, never string concatenation (a console warning otherwise).
5. **Heredocs with mixed quotes break in Git Bash**, and Python `print` of `→` fails on the cp1252 console. Write patch
   scripts to the scratchpad with the Write tool; set `PYTHONIOENCODING=utf-8` (or `sys.stdout.reconfigure`).
6. **Nested radio groups (v2 only).** `OutcomeGroup` ignores non-outcome change values and stops propagation from the
   card body. Keep both guards, or choosing a dismissal reason crashes the v2 review.
7. **Playwright is not installed here.** Scripts `require` it from
   `C:/code_files/spaarke-wt-email-communication-intelligence-r2/node_modules/playwright` (override `PLAYWRIGHT_PATH`)
   and drive real Chrome (`channel: "chrome"`). Fluent *alert* dialogs have role `alertdialog`.
8. **Fixed "now"**: Thu 1 Oct 2026 09:12 (`NOW` in `mockData.ts`). Date-only strings parse as local time (`format.ts`).
9. **The wizard is explicit-dismiss** (as `WizardModal`): Escape and the backdrop do nothing; close with × or the
   footer. The header × and a decided item's footer *Close* share the name "Close" — use `.first()` for ×.
10. **Prefs key is `spaarke-console-proto-prefs.v3`** (bumped so old browsers open on v3). `walk-v2` and `walk-filters`
    force layout v2 with `addInitScript`.
11. **Wizard content blocks must not shrink**: `contentArea` has `"& > *": { flexShrink: 0 }`. Without it, an
    `overflow: hidden` block (the Confirm summary) collapsed to an empty strip on a long step.
12. **A confirmation dialog must be rendered INSIDE the wizard's `<WizardDialog>`**, never beside it. As a sibling,
    Fluent left the wizard's surface `aria-hidden` after the alert closed (README finding 40) — visible but unreachable.
13. **Fluent `Link` without `href` renders as a `<button>`** — scripts must use `getByRole("button")` for *Show all*,
    *See it on the worklist*, rule names in Admin, etc.
14. **`rankOpen(flags, matters, lane = "Decide")`** — v1/v2 code paths only know the Decide lane; anything counting
    "open" must go through it or `laneOf()`, or the Do items leak into v2 (it happened in `ReviewView`).
15. **Record ids shifted**: seed DR-0107 is the Do-lane routine completion, so the first record in a session is
    **DR-0108** (`walk-wizard`, `walk-v2` updated).

### Files added / modified in the v4 session (committed in `ae1cc9f`)

- **New**: `src/workspace/WorklistV3.tsx` (lanes) · `src/email/EmailReviewView.tsx`, `EmailWizard.tsx` · `src/admin/AdminView.tsx`,
  `RulesAdmin.tsx`, `RuleWizard.tsx`, `catalog.ts` · `scripts/walk-v4.cjs` · `screenshots/v4/` (39)
- **Model**: `types.ts` (lane, rule clauses, plan, record class, Denied, email + category types) · `mockData.ts` (Do rules + 8 Do
  items, DR-0107, email rule, categories, 8 emails, D-11 suppression) · `derive.ts` (lane-aware rank, work type, record class,
  due text, wording check) · `store.tsx` (Do actions, record-email, rule save/enable/retire, category save, audit)
- **UI**: `DecisionWizard.tsx` (lanes, record class on Confirm, nested discard check) · `WizardFrame.tsx` (sizes, `DiscardDialog`,
  `FormBody`) · `Kit.tsx` (`AggregateCard`, Done chip, due text) · `KitView.tsx` · `WorklistV2.tsx` (shared closed sections) ·
  `WorkspacePane`, `ConsoleShell`, `TopBar` (Admin), `ContextPane`, `RecordAndPolicies` (record-class tabs, Manage in Admin),
  `Gate.tsx`, `DecisionEntry.tsx`, `ReviewView.tsx` (Decide-only counts)
- **Docs**: `HANDOFF.md` rewritten for v4 (§0 changes since v3, §4.1 host, §7 Email Review, §8 Admin) · `README.md` (v4 section,
  findings 24–40, walkthrough) · this file

### Files modified in the v3 session (all committed in `0cc1548`)

- `src/wizard/DecisionWizard.tsx` · `WizardFrame.tsx` · `FollowOnGrid.tsx` — **new**: the decision wizard and its chrome
- `src/model/types.ts` · `mockData.ts` · `derive.ts` · `store.tsx` — decision plan, `excludes`, follow-ons, multi-action record, browse set
- `src/decision/Gate.tsx` — generic `Fields`; `AlsoResolves` takes `others`
- `src/kit/Kit.tsx` · `KitView.tsx` — kit updated for v3 (wizard, plans, Next steps, status bar); `RecordRow` *Open ›*
- `src/shell/*`, `src/workspace/*`, `src/context/ContextPane.tsx`, `src/assistant/*`, `src/ui/DecisionEntry.tsx` — wiring, layout v3
- `scripts/walk-wizard.cjs` (new) · `walk-v2.cjs` · `walk-filters.cjs` — v3 walkthrough; older ones pinned to layout v2
- `HANDOFF.md` (v3 contract) · `README.md` (v3 section, findings 18–23) · `current-task.md` · `screenshots/v3/` (21)

### Critical context

v4 answers the owner's round-3 review point by point (README v4 table). It is the candidate contract, **not signed off**.
v3's `WizardModal` recommendation was **reversed** in v4: `WizardModal` has no production consumer (finding 24).

---

## What exists

| Version | What it is | How to see it |
|---|---|---|
| **v3 (default, contract)** | The **decision wizard** (shared `WizardModal` look, *Create New Matter* sidebar): What was found → **one step per rule action, each skippable** (exclusions drop later steps) → **Next steps** (`FollowOnGrid` cards add follow-on steps) → Confirm (✓/– summary; skip-all = dismissal with reason). **‹ N of M ›** header browse over the list it was opened from; per-issue drafts. **Decided items open in the same wizard, read-only, with a status bar**; recording flips in place. Decided lines, *Closed today/earlier* and Decision Record **Open ›** all open it | Default layout · **Prototype → Component kit** (incl. *Decision plans*) |
| v2.1 / v2 (superseded) | Same list and count filters; in-pane review with outcome cards + DecisionBar | **Prototype → Layout → v2** |
| v1 (superseded) | Detailed rows, five decision hosts | **Prototype → Layout → v1** |

**Docs:** `HANDOFF.md` (v3 contract: binding vs not, data needs, **§4.1 library changes — WizardModal recommended per
ADR-050, WizardShell alternative**, acceptance criteria) · `README.md` (v3 section with findings 18–23; v2; history) ·
`screenshots/v1`, `v2`, **`v3`** (21 shots).

**Code map (v3):** `src/wizard/DecisionWizard.tsx` (host, `OpenItem`, `DecidedItem`, `StatusBar`) ·
`src/wizard/WizardFrame.tsx` (dialog, header + `BrowseNav`, `WizardStepper` incl. *skipped*, footer) ·
`src/wizard/FollowOnGrid.tsx` · `src/model/derive.ts` (`decisionPlan`, `liveActions`, `excludes`, `stepSummary`,
`followOnDefaults`, `followOnSummary`, `strongestGate`, `factSnapshot`) · `src/model/store.tsx` (`record-decision`,
`runAction` / `runFollowOn` / `closeWithRecord`, `review.ids` browse set, `review-go`) · `src/model/mockData.ts`
(`ActionDef.excludes`, `FOLLOW_ONS`, `NEXT_STEPS`, DR-0106 with `steps`/`followOns`) · `src/model/types.ts`
(`DecisionStep`, `FollowOnRecord`, `FollowOnDef`; `DecisionRecord.steps` / `followOns`).

### The ontology project

`design.md` **rev 4** (commit `963ed0774`, `c:\code_files\spaarke-wt-spaarke-ontology-platform-r1`, branch
`docs/ontology-platform-phase0`) names this prototype **"the UI/UX contract"**, settled D-3, reconciled criterion 7,
approved D-2, and scheduled the Daily Briefing note as **BR-1..BR-6**. v3 makes parts of it stale — **raise with the
owner; don't edit `design.md` from here**:
- ⚠️ Its pointer (header ~L14, §11) uses the **stale duplicate path** and says *"v2.1, findings 1–17"*. It should cite
  `HANDOFF.md` on `feature/2026-10-spaarke-console` at the **v3 pinned commit** (once committed), findings 1–23.
- **D-2** says "a nullable action reference". v3 needs **1 decision : N actions** (finding 18: a `steps` list per record,
  taken and skipped, with values) plus **follow-ons linked to the record** (finding 21).
- Its modal rule (L210: SprkModal + presets, ADR-050) is why HANDOFF §4.1 recommends `WizardModal`.
- Its rev-3 → rev-4 note on criterion 7 cites "outcome cards and a gate host" (L525–526); v3 replaces those with the wizard.

---

## Owner direction so far

1. Brief (2026-10-01): Console UI on the three-pane layout; start from Daily Briefing but don't be bound by it; **show
   how users enter decisions and act**. Fluent v9 only, light and dark.
2. Round 1 on v1: *too many words and buttons; process unclear; streamline but keep details reachable; consistent
   component shapes?* → **v2**: one review process, calm list, progressive disclosure, closed kit.
3. Graphics: not the *why-it-fired* graphic; **count cards as filters** → **v2.1**.
4. Daily Briefing items → **Decide / Do / Know lanes**; the ontology note was accepted (BR-1..BR-6). The Do lane in this
   prototype has been offered, not approved.
5. Commit, push, checkpoint (done for v2.1).
6. **Review of v2.1 (2026-10-02)** → **v3**: use the **wizard modal** with steps in a left pane; add **Next steps** for
   actions outside the decision path; plan logic feeds the shell; **inquiry and revise budget are separate skippable
   steps, not binary**; **decided items in the same wizard with a status bar**; **browse ‹ › in the header**.
7. **Review of v3 (2026-10-05)** → **v4**: *why two modal templates?* (answered — `WizardShell`); **explicit close
   confirmed** (*so the user doesn't inadvertently lose work*); the ontology project must use the latest prototype (owner
   will tell it to check here before UI build); **tasks and To Dos in the worklist with similar decision capture**;
   **Email Review** reviewed for consistency with the decision modal; **design the ontology admin**.

---

## Open items — candidates for the next session (none approved yet unless stated)

| Item | Notes |
|---|---|
| **Owner review of v4** | First thing to ask for. v4 is committed and pinned (`ae1cc9f`) |
| `design.md` updates (ontology project) | Pointer path + version, D-2 for findings 18/21, criterion-7 wording — see *The ontology project*. Owner's call |
| Host: `WizardShell` (+ re-base on SprkModal) | HANDOFF §4.1 — confirm with the owner |
| Admin in the Console, not the MDA | Finding 31 — revisits D-3. Owner decision |
| Spec gaps for the ontology project | Findings 27 (reassign class), 29 (work type column), 30 (plan schema home), 32 (re-raise after a dismissal), 33 (To Do rule + no-matter To Dos), 37 (email Decision Record matter; Signal or not), 39 (filing trigger) |
| Email Review suggestions (HANDOFF §7) | For email-communication-intelligence-r3, not R1. Owner to route |
| Know-lane promotion demo | *New matter with no budget after 5 days* → a Decide item (BR-6) |
| Delete the stale duplicate in the main checkout | Owner's OK, and only after `design.md`'s pointer is repointed |
| Shareable review page (artifact) with screenshots | Offered earlier, not taken up |
