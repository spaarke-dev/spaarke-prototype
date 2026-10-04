# Spaarke Console — UI contract for the code project

> **For**: the ontology platform code project (`spaarke-wt-spaarke-ontology-platform-r1`), meaning the sessions running
> `/design-to-spec`, `/project-pipeline` and `task-execute`, and the developers implementing the Console worklist.
> **What this is**: the single entry point into this prototype. It says what is **binding** (the contract),
> what is **not** (throwaway prototype code), and where each piece lands in production.
> [`README.md`](README.md) is the design log: hypotheses, findings 1–23, and history. Read it for the *why*.
> **Contract version**: **v3 — the decision wizard** (2026-10-02, after the owner's review of v2.1). v2's in-pane review
> and v1 are superseded; both remain in the app only for comparison (**Prototype → Layout**).
> **Sign-off**: ⏳ pending owner review of v3. Until signed off, treat this as the candidate contract.
> **Source**: `github.com/spaarke-dev/spaarke-prototype` · `projects/2026-10-spaarke-console/` · branch `feature/2026-10-spaarke-console` · pinned commit **`(set on commit)`**

---

## 1. What is binding

### 1.1 The decision process — the decision wizard

Every decision on every worklist item happens in **the shared wizard modal**: `SprkModal`'s `WizardModal` preset
(ADR-050), with the *Steps* sidebar looking as it does in *Create New Matter*. That means the `wizard` size, **Cancel**
left and **Skip · Back · Next** right, and maximize and ×. It opens from *Start review*, from any issue line, or from an
Assistant proposal.

| Step | What it shows |
|---|---|
| **What was found** | The rule's sentence; display name, date raised, days open; evidence, one line per item; *How this was determined* collapsed; other open issues on the matter |
| **One step per rule action** | In the rule's order, recommendation first (badged). Each has its fields (Assistant drafts badged until edited) and *What it does*. **Next takes the action; Skip leaves it out.** Next is disabled until required fields are valid; Skip never is |
| **Next steps** | The shared `FollowOnGrid` cards for the issue's work type (*Add To Do · Send Notification Email · Create Event · Assign Work*). Each ticked card adds its own step, before Confirm, with an Assistant draft written from the actions taken |
| *(one step per ticked card)* | The follow-on's fields. Skippable |
| **Confirm** | A ✓ / – list of every action and follow-on; *Also resolve* for other open issues on the matter; a collapsed record preview. Primary button: **Record decision**. If every action was skipped, Confirm becomes a **dismissal**: a reason is required, the suppression effect is shown, and the button reads **Dismiss & record** |

- **Actions are not alternatives by default.** Send the inquiry *and* revise the budget, either, or neither. Where two
  actions genuinely exclude each other, taking the earlier one **removes the later step** from the sidebar, and the
  earlier step says so (*Takes "Revise budget" out of this review — the two can't both apply*).
- **Header browse: ‹ N of M ›**, left of the title (SprkModal's nav). It walks the list the wizard was opened from — the
  visible (filtered) open list, *Closed today*, *Closed earlier*, or the Decision Record — and items stay in it once
  decided. It doesn't wrap. Anything entered is kept per issue while the wizard is open.
- **A decided item opens in the same wizard, read-only**, under a **status bar** shown on every step: *Decided* (success)
  · *Dismissed* · *Cleared on its own* · *Superseded* · *Closed — rule retired* (informational), with the record id, who and
  when. It opens on its last step (the record, or *How it closed*); Back walks the same steps — the values actually sent,
  and which actions were skipped. *What was found* shows the record's **fact snapshot**, not today's data.
- **Recording flips the item to that view in place**: the status bar reads *Recorded* and how many open issues are left;
  the primary button is **Next open issue** (or **Done**). Focus moves to the status bar.
- Nothing executes before *Record decision*. Cancel, × and browsing away record nothing. **Explicit dismiss**, as in
  `WizardModal`: Escape and the backdrop don't close the wizard, so a stray key can't throw away a draft.

Screens (`screenshots/v3/`): `v3-02-what-was-found` → `v3-03-action-inquiry` → `v3-04-action-revise` →
`v3-05-next-steps` → `v3-06-followon-todo` → `v3-07-followon-email` → `v3-08-confirm` → `v3-10-recorded` ·
exclusion `v3-12-variance-drops-revise` · dismissal `v3-13-confirm-dismiss` → `v3-14-dismissed` · decided, read-only
`v3-15-decided-action-readonly`, `v3-16-closed-earlier-acted`, `v3-17-cleared-on-its-own` · dark `v3-18-dark-action`.

### 1.2 The list

- **One card per matter**, with one line per issue: a short **headline**, the rule's **display name**, and its age.
  The whole line opens the wizard — decided lines (*Closed today*, *Closed earlier*) too. **No buttons, rule codes,
  clause marks or badges in rows.**
- Uncertainty is two marks with tooltips: **◐** the issue rests on a *tested* AI interpretation; **⚠** a source is
  stale. Context-only interpretations do not mark the row.
- **Count filter cards** above the list, split by *what has to be done* (the work type of each issue's
  recommended action), so the counts add up to the total. Urgency is a line inside each card. A filter also narrows
  what the wizard browses.
- Closed today, suppressed, and closed earlier sit behind Disclosures below the list.
- Decision Record rows (Workspace tab and Context) carry **Open ›**, which opens the decided issue in the wizard.

Screens: `v3-01-list` · `screenshots/v2/v21-01-cards`, `v21-02-filtered` (the list is unchanged from v2.1).

### 1.3 The component kit — one shape per verb

Shown live under **Prototype → Component kit** (`v3-19-kit`, `v3-20-kit-wizard-plans`, `v3-21-kit-nextsteps-statusbar`).

| Verb | Component | Rule |
|---|---|---|
| Decide | **DecisionWizard** = shared `WizardModal` (SprkModal preset) + the changes in §4.1 | The only way anything is decided. Never a choose-one list when actions can be combined; never a bare action button in a list, a menu or the Assistant |
| Add follow-on work | **`FollowOnGrid`** (shared, as-is) | Checkbox cards on the Next steps step; each adds a step before Confirm |
| Move through work | **BrowseNav** = SprkModal `nav` (‹ N of M ›) | In the wizard header; "Next open issue" after recording |
| Show state | `StatusChip` in lists · **StatusBar** (MessageBar) at the top of a decided item | One chip shape for all 8 states; one bar per decided item |
| Open a thing | `ObjectLink` | Text link ending in › |
| Reveal detail | `Disclosure` | Chevron + label, closed by default. The only expander |
| Filter a list | `CountFilters` | Counts always for the full list; one selected at a time |
| Show evidence | `EvidenceLine` | Fact / Interpretation n% / Missing + text; source on a quieter second line |
| List row | `MatterCard` + `IssueLine` | A matter and its issues |
| Record entry | `RecordRow` | One line; full entry behind a Disclosure; **Open ›**; no edit or delete affordance |

`OutcomeGroup`, `DecisionBar`, `ReviewNav` and `ReviewProgress` (v2) are **superseded** — do not build them.

### 1.4 Rules that must hold — use as acceptance criteria

**Determinism and honesty**
- [ ] List membership and order come from rule evaluation only: severity, then oldest, then matter number, with a matter's issues kept together. No model selects or orders items. **No AI-chosen "top action".**
- [ ] Every claim in a sentence or headline maps to a tested clause (README finding 1; `unmappedClaims()` in `src/model/derive.ts`). Claims resting on a classifier are phrased as classifications (*"was classified as"*), never as fact.
- [ ] Evidence shown but not tested by the rule is labelled *context, not tested*. No graphic or sentence implies a comparison the rule did not make.
- [ ] Missing or stale data shows as **Missing**, never as zero and never omitted.

**Filters**
- [ ] Count cards always describe the full list. While a filter is on, *Showing n of m · Show all* is visible.
- [ ] A matter with issues outside the filter says so (*+1 other open issue on this matter, not in this filter*).
- [ ] Filters are **not** remembered between sessions; the Console opens on *All to decide*.

**The wizard**
- [ ] The steps come from data (§3: the rule's action catalog, `excludes`, the Next-steps set for the work type). The UI does not switch on rule or signal shape.
- [ ] Each rule action is its own step and can be skipped. An action with invalid required fields can't be taken, but can be skipped.
- [ ] Two actions that exclude each other never both run: taking the earlier removes the later step.
- [ ] Skipping every action makes Confirm a dismissal, and a reason is required.
- [ ] Next steps are created only when the decision is recorded; they are linked to it (*Created by decision DR-…*) and are not gated.
- [ ] ‹ N of M › browses the list the wizard was opened from, and doesn't wrap. Browsing loses nothing typed.
- [ ] A decided item opens in the same wizard, read-only, with a status bar on every step. Its *What was found* shows the record's fact snapshot.
- [ ] After recording, the item shows as decided in place and focus moves to the status bar.

**Decisions and records**
- [ ] One review writes exactly one Decision Record, listing every action the rule offered (taken or skipped, with the values used) and the Next steps created. Cancel, × and browsing away write nothing.
- [ ] One decision may resolve several issues on the same matter, but only those the user ticks under *Also resolve*.
- [ ] A condition that clears on its own closes as *Cleared itself*, with no person and no Decision Record, and never counts toward suppression.
- [ ] A *Wrong matter — misresolved* dismissal does not count toward suppression.
- [ ] The Decision Record is append-only. No edit or delete affordance exists anywhere in the UI.

**Panes and accessibility**
- [ ] The Context pane stays audit-only: no inputs, no action buttons (an *Open ›* link is allowed).
- [ ] Light and dark both correct, Fluent v9 tokens only. Everything is keyboard-reachable; Next-steps cards toggle with Space or Enter. Escape and the backdrop don't close the wizard (explicit dismiss); × and Cancel do.

---

## 2. What is NOT binding

| In the prototype | Status |
|---|---|
| `src/model/store.tsx` (reducer), `mockData.ts`, `src/assistant/script.ts`, **Prototype → Scenarios** | Simulations of the evaluator, gate, record writer and Assistant. **Rewrite, don't port** |
| `src/wizard/WizardFrame.tsx`, `src/wizard/FollowOnGrid.tsx` | **Visual mirrors** of `SprkModal` + `WizardModal` (with the `WizardStepper` look) and of `FollowOnGrid`, so the prototype looks like production. **Use the real components** with the §4.1 changes |
| `src/wizard/DecisionWizard.tsx` | The consumer: plan → steps, per-issue drafts, Confirm summary, decided view. Its *behaviour* is the contract (§1.1); the code is not |
| Mock values (matters, firms, amounts, IDs, dates) | Invented |
| v2 layout (in-pane review, `src/review/`), v1 layout, the five decision hosts, Stage & commit | **Superseded.** Kept for comparison only |
| Exact spacing and pixel sizes | Indicative; Fluent tokens and the `wizard` size govern |
| Field names in `src/model/types.ts` | A **draft** of what the UI needs (§3), not the Dataverse schema. The real schema comes from `/design-to-spec` |

---

## 3. What the UI needs from the data — draft, for `/design-to-spec`

| Entity | Fields the UI reads | Notes |
|---|---|---|
| **`sprk_signal`** | polymorphic **subject** · **matter lookup** (grouping key, always populated) · policy + version · severity · raised / evaluated dates · **status / resolution type** (Open · Acted · Dismissed · ConditionCleared · Superseded · PolicyRetired) · closed by / at · **resolving decision** (nullable) | README findings 4, 5, 10. Part of the deferred `sprk_signal` shape decision (`design.md` §5) |
| Signal **sentence and headline** | clause-tagged segments for both | Findings 1, 14 |
| Signal **evidence** | per item: tier (Fact / Observation / Gap), text, detail, quote, confidence, source + as-of, **the clause it tested** (or none) | Findings 2, 3: clause-keyed witness references |
| **`sprk_policy` / `sprk_policyversion`** | code · **display name** · version · in force from · `messageTemplate` + **`headlineTemplate`** · **ordered action catalog** (first = recommendation; required) · suppression (window, max dismissals, re-raise condition) · status (in force / dormant / retired) + dormant reason | Findings 14–16. The ordered catalog is what builds the wizard's action steps |
| **Action** definitions | label · **work type** (drives the count cards and the Next-steps set) · risk tier + gate · parameters (kind, required, options, drafted-by-Assistant) · deterministic effect lines · **`excludes`** (actions that can't apply alongside it) | Finding 19 |
| **Next-steps sets** | per work type: the ordered follow-on cards offered (*Add To Do · Send Notification Email · Create Event · Assign Work*) | Configuration, not code |
| **`sprk_decisionrecord`** | kind (Authorized / Dismissed / Rejected) · **resolved signal IDs (1..N)** · proposed · because · policy + version · gate tier (the strictest taken) · decided by + role · outcome · reason · nullable action reference · **fact snapshot** · **steps**: per offered action — action, taken / skipped, gate, outcome, values used · **follow-ons**: type, summary | D-2. Findings 4, 6, **18**, 20. 1 decision : N actions (a child entity or a structured column) |
| Follow-on objects | To Do (`sprk_todo` / task) · event · work assignment · outbound communication — each with **"created by decision"** → `sprk_decisionrecord` | Finding 21. They feed the Do lane (BR-1/BR-2) |
| Sources | name · mode · last sync · cadence · freshness | Freshness and "Missing" rendering |

---

## 4. Where it lands in production

| Prototype piece | Production home |
|---|---|
| Worklist (list) | A new **workspace widget** in SpaarkeAi, registered through `WorkspaceWidgetRegistry` / `registerWorkspaceWidget` the way `registerComposeWidget.ts` does. It sits where the *Daily Briefing* tab sits today (see `notes/daily-briefing-ontology-fit.md`) |
| Decision wizard | `WizardModal` (`Spaarke.UI.Components/src/components/SprkModal/presets`) with the §4.1 changes; `FollowOnGrid` (`…/WizardFollowOns`) for Next steps, reusing its follow-on steps where they fit (`AddTodoFollowOnStep`, `CreateEventFollowOnStep`, `SendEmailFollowOnStep`, `AssignWorkFollowOnStep`) |
| Kit components (`src/kit/Kit.tsx`) | **Port** to `Spaarke.UI.Components` next to `PaneHeader`, `SprkModal`, `ThreePaneLayout`. Already Fluent v9 + tokens. Replace `useConsole()` with props and callbacks |
| Gate model (`useGate` in `src/decision/Gate.tsx`) | Its *shape* (effects, record preview, validity) is the contract for each action step and Confirm. The values come from the action definition and `ConfirmationPolicyEngine` |
| Context pane matter dossier | A context widget through `ContextWidgetRegistry` / `registerContextWidget`. Audit-only |
| Assistant *why / why not / draft* | Assistant tools that read the evaluation log and the Decision Record. The Assistant proposes and drafts; the wizard decides |
| Policy authoring, Rules view | Matter Management model-driven forms. The Console's Rules view is read-only |

### 4.1 Shared-library changes the wizard needs

Two wizard hosts exist in `Spaarke.UI.Components`. **ADR-050 says every new modal MUST be a thin config of `SprkModal`
or one of its presets**, so the recommended host is the **`WizardModal` preset**. *Create New Matter*, the example the
owner showed, runs on the older **`WizardShell`**, which is token-aligned with `SprkModal` but not built on it. Either
can host the decision wizard; the changes differ:

| Need | `WizardModal` (recommended, ADR-050) | `WizardShell` (Create New Matter) |
|---|---|---|
| ‹ N of M › in the header | Forward a `nav` prop to `SprkModal`, which already renders it (as `BrowseModal` does) | Add a `nav` prop and render SprkModal's nav group left of the title |
| Sidebar looks like Create New Matter | Render the sidebar with `WizardStepper` (ring + dot, outlined tick); the preset's own stepper uses filled circles | Already |
| A skipped step must not show a tick | Accept per-step states (`done` / `skipped` / …) instead of only an `active` index | Add `'skipped'` to `WizardStepStatus` and keep it in the reducer (today `rebuildStatuses` marks every earlier step completed) |
| Next disabled until valid; *Record decision* / *Dismiss & record* | Add `nextDisabled` and `finishLabel` | Already (`canAdvance`, `finishLabel`) |
| Status bar on decided items | **No change**: the consumer renders it first in the content | Add a `statusBar` slot above the step content |
| Decided view: Close · Back · *Next open issue*, staying open after recording | A footer override (SprkModal already has `footerStart` / `footer` slots) | A footer override, and keep the dialog open after Finish (`onFinish` returning nothing closes it today) |
| Steps that come and go (exclusions, Next steps) | **No change**: steps are consumer state; `FollowOnGrid` takes plain `addDynamicStep` / `removeDynamicStep` functions | **No change**: `addDynamicStep` with `canonicalOrder = [...followOnStepIds, 'confirm']` keeps Confirm last; exclusions use `removeDynamicStep` and re-add with the full plan as `canonicalOrder` |
| Open a decided item on its record | **No change**: the consumer sets the active step | **No change**: `initialStepId` |
| Dismiss | `dismiss="explicit"` already: Escape and the backdrop don't close it | Escape closes it today; make it explicit for this use |

Either way, keep the header (and its ‹ ›) **outside** the per-issue content, so focus stays on ‹ › while browsing.

**Scope consequence for `design.md`:** success criterion 7 (*"worklist renders from a `sprk_gridconfiguration` row
with zero new UI code"*) does not hold. The production DataGrid has per-cell renderers but no expandable or detail
rows, and the decision wizard is new UI. Membership can still be a grid-configuration view over open signals. See README finding 9.

---

## 5. Running it

```
cd projects/2026-10-spaarke-console
npm install
npm run dev        # http://localhost:5176
```

- **Prototype → Component kit**: the kit, live, including *Decision plans* (the data that feeds the wizard).
- **Prototype → Layout**: v3 (contract), v2 or v1 (superseded).
- **Prototype → Scenarios**: a re-evaluation sweep (a flag clears itself), a reply arriving, reset.
- Five-minute walkthrough: README → *Five-minute walkthrough (v3)*. Scripted: `node scripts/walk-wizard.cjs` (14 steps).

## 6. After production code exists — the Mode 2 harness

Use `/prototype-harness-setup` to mount the real worklist widget and the real `WizardModal` in this repo with mocked
Xrm, for fast UAT polish. Port the seven scenarios in `src/model/mockData.ts` to a seed preset with
`/prototype-harness-extend`: cross-source, threshold (with the variance / revise exclusion), SLA (close vs. chase),
stale source, suppressed, every closed state, and the sweep. That way the real components are checked against the same
cases this contract was designed on.
