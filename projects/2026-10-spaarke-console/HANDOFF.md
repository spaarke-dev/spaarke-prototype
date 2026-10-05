# Spaarke Console — UI contract for the code project

> **For**: the ontology platform code project (`spaarke-wt-spaarke-ontology-platform-r1`), meaning the sessions running
> `/design-to-spec`, `/project-pipeline` and `task-execute`, and the developers implementing the Console worklist.
> **What this is**: the single entry point into this prototype. It says what is **binding** (the contract),
> what is **not** (throwaway prototype code), and where each piece lands in production.
> [`README.md`](README.md) is the design log: hypotheses, findings 1–40, and history. Read it for the *why*.
> **Contract version**: **v4** (2026-10-05, the owner's round-3 review). It keeps v3's decision wizard and adds: the **Do
> lane** (tasks, To Dos and work assignments, decided in the same wizard), the **record class** on every record,
> **Email Review** redesigned in the same wizard pattern (§7), **Ontology admin** (§8), and a switch of wizard host to
> **`WizardShell`** (§4.1). v2 and v1 are superseded; both remain in the app only for comparison (**Prototype → Layout**).
> **Sign-off**: ⏳ pending owner review of v4. **Decided by the owner in round 3**: explicit dismiss (§1.1).
> **Source**: `github.com/spaarke-dev/spaarke-prototype` · `projects/2026-10-spaarke-console/` · branch `feature/2026-10-spaarke-console` · pinned commit **`(set on commit)`**

---

## 0. What changed since v3, for anyone who built on it

| Area | v3 said | v4 says | Why |
|---|---|---|---|
| Wizard host | `WizardModal` preset (ADR-050) | **`WizardShell`**, with three additions, re-based on `SprkModal` (§4.1) | `WizardModal` has no production consumer; every shipped wizard, *Create New Matter* included, runs on `WizardShell` (finding 24) |
| Closing the wizard | Explicit dismiss, proposed | Explicit dismiss, **decided** — plus a *Discard?* confirmation when anything unrecorded would be lost, **nested inside** the wizard | Owner: *"so that the user does not inadvertently lose work"* (finding 25); a sibling confirmation breaks accessibility (finding 40) |
| Worklist | One list of Decide items | **Two lanes, Decide above Do**, each with its own count cards; an Email Review row | Owner: tasks and To Dos belong on the worklist with similar decision capture; design BR-2, BR-5, FR-29, FR-34 |
| Decision Record | Written for gate decisions | Written for **every human resolution**, typed **Judgement / Routine / Dismissal**; kind *Rejected* → **Denied** | BR-1 reversed (design rev 10), FR-18/19; schema `sprk_decisionoutcome` |
| Suppression | 3 dismissals → suppressed until re-raise | 3 dismissals per (rule, matter) → **not raised for 30 days**, then it may fire again | D-11 |
| Rule types | Existence · Threshold · SlaDefinition · AllowList | The closed set **Threshold · Switch · Existence** | FR-05 |
| Rules view | Read-only; authoring in the model-driven app | Read-only in the Console tab; **authoring in Ontology admin** (§8) | Finding 31 — revisits D-3 |

---

## 1. What is binding

### 1.1 The decision process — the decision wizard

Every decision on every worklist item, **in either lane**, happens in **the shared wizard**: `WizardShell` with the
*Create New Matter* sidebar, plus `SprkModal`'s ‹ N of M › header (§4.1). That means the `wizard` size, **Cancel**
left and **Skip · Back · Next** right, and maximize and ×. It opens from *Start review* / *Work through these*, from any
item line, or from an Assistant proposal.

| Step | What it shows |
|---|---|
| **What was found** | The rule's sentence; display name, date raised, days open, and for a Do item the task / To Do / assignment it is about; evidence, one line per item; *How this was determined* collapsed; other open items on the matter **in the same lane** |
| **One step per rule action** | In the rule's order, recommendation first (badged). Each has its fields (Assistant drafts badged until edited) and *What it does*. **Next takes the action; Skip leaves it out.** Next is disabled until required fields are valid; Skip never is |
| **Next steps** | The shared `FollowOnGrid` cards for the item's work type (*Add To Do · Send Notification Email · Create Event · Assign Work*). Each ticked card adds its own step, before Confirm, with an Assistant draft written from the actions taken |
| *(one step per ticked card)* | The follow-on's fields. Skippable |
| **Confirm** | A ✓ / – list of every action and follow-on; the **record class** it will be written as, and why; *Also resolve* for other open **Decide** issues on the matter (never for Do items — finishing one task doesn't finish another); a collapsed record preview. Primary: **Record decision**. If every action was skipped, Confirm becomes a **dismissal**: a reason is required (the lane's own reasons), the suppression effect is shown, and the button reads **Dismiss & record** |

- **Actions are not alternatives by default.** Send the inquiry *and* revise the budget, either, or neither. Where two
  actions exclude each other, taking the earlier one **removes the later step** (*Mark complete* removes *Reschedule*
  and *Reassign*; *Approve variance* removes *Revise budget*), and the earlier step says so.
- **Header browse: ‹ N of M ›**, left of the title. It walks the list the wizard was opened from — one lane's visible
  (filtered) list, *Closed today*, *Closed earlier*, or the Decision Record — and items stay in it once decided. It
  doesn't wrap. Anything entered is kept per item while the wizard is open.
- **A decided item opens in the same wizard, read-only**, under a **status bar** on every step: *Decided* / *Done*
  (Routine) (success) · *Dismissed* · *Cleared on its own* · *Superseded* · *Closed — rule retired* (informational), with
  the record id, **record class**, who and when. It opens on its last step; Back walks the same steps — the values
  actually sent, and which actions were skipped. *What was found* shows the record's **fact snapshot**, not today's data.
- **Recording flips the item to that view in place**: *Recorded*, and how many open items are left in the review; the
  primary button is **Next open issue / item** (or **Done**). Focus moves to the status bar.
- Nothing executes before *Record decision*. **Explicit dismiss (owner-decided, round 3)**: Escape and the backdrop
  don't close the wizard; × and Cancel do. **If any item in the review has unrecorded choices, × / Cancel / Close ask
  first** — *Discard what you haven't recorded?*, listing the items, with **Keep deciding** (left) and **Discard and
  close**. Opening and browsing without choosing anything closes without asking.

Screens (`screenshots/v4/`): Do item `v4-02-do-found` → `v4-03-do-complete` → `v4-04-do-confirm-routine` →
`v4-05-do-recorded` · Judgement `v4-06-do-confirm-judgement` · assignment `v4-07-wa-reminder` · discard
`v4-08-discard-confirm`. Decide-lane screens are unchanged from v3 (`screenshots/v3/`).

### 1.2 The worklist — two lanes

- **Decide** (judgements a rule asks for) **always above Do** (work Spaarke already holds that has slipped: overdue
  tasks and To Dos, tasks coming due, work assignments past their response date). Each lane has a heading with its count
  and its own start button (*Start review* · *Work through these*).
- **One card per matter** in each lane, with one line per item: a short **headline**, the rule's **display name**, and
  the age (Decide) or **due state** (Do: *5d overdue* · *3d late* · *due 2 Oct*, overdue in the danger colour). The
  whole line opens the wizard — decided lines too. **No buttons, rule codes, clause marks or badges in rows.**
- **Count filter cards per lane**, split by *what has to be done* so the counts add up: Decide — *Ask outside counsel ·
  Approve or rebudget · Chase a reply*; Do — *Finish or reschedule · Coming due · Chase a response*. A Do-lane rule
  **declares** its work type (finding 29). A filter narrows its own lane, and what the wizard browses.
- **The narrative summarises Do volume rather than listing it** (*"You also have seven things to do — three past due…"*).
- **One aggregate row** at the top of the Do lane: *"Eight emails await a match confirmation"* → Email Review. It is
  not a work item and is **not in either lane's counts** (spec A-5).
- Closed today, suppressed (with its until-date), and closed earlier sit behind Disclosures below, both lanes together.
- Decision Record rows carry **Open ›** (the item, or for an email the email, in its wizard). The Decision Record tab
  filters by **record class**: All · Judgements · Routine · Dismissals.

Screens: `v4-01-do-lane` · `v4-09-do-filter` · `v4-16-worklist-new-issue` · `v4-20-record-routine`.

### 1.3 The component kit — one shape per verb

Shown live under **Prototype → Component kit**.

| Verb | Component | Rule |
|---|---|---|
| Decide or do | **DecisionWizard** = `WizardShell` + §4.1 | The only way anything on the worklist is decided, in both lanes. Never a choose-one list when actions can be combined; never a bare action button in a list, a menu or the Assistant |
| Review an email | **EmailWizard** = the same shell, three panes (§7) | Nothing writes before Confirm; one Decision Record |
| Write a rule | **RuleWizard** = the same shell (§8) | Never a raw form over the rule body; never saved untested; a saved version is never edited |
| Close with unrecorded work | **DiscardDialog** = `ConfirmModal`, **nested in the wizard** | Never lose work silently; never open the confirmation beside the modal |
| Add follow-on work | **`FollowOnGrid`** (shared, as-is) | Checkbox cards on the Next steps step; each adds a step before Confirm |
| Point to work elsewhere | **AggregateCard** | A count and a link; never another surface's items, never in lane counts |
| Move through work | **BrowseNav** = SprkModal `nav` (‹ N of M ›) | In the wizard header; *Next open …* after recording |
| Show state | `StatusChip` in lists (9 states, incl. **Done** = Routine) · **StatusBar** at the top of a decided item | One chip shape; one bar per decided item |
| Open a thing | `ObjectLink` | Text link ending in › |
| Reveal detail | `Disclosure` | Chevron + label, closed by default. The only expander |
| Filter a list | `CountFilters` | One row per lane; counts always for the full lane |
| Show evidence | `EvidenceLine` | Fact / Interpretation n% / Missing + text; source on a quieter second line |
| List row | `MatterCard` + `IssueLine` | A matter and its items |
| Record entry | `RecordRow` | One line; full entry behind a Disclosure; **Open ›**; no edit or delete affordance |

`OutcomeGroup`, `DecisionBar`, `ReviewNav` and `ReviewProgress` (v2) are **superseded** — do not build them.

### 1.4 Rules that must hold — use as acceptance criteria

**Determinism and honesty**
- [ ] List membership and order come from rule evaluation only: per lane, severity, then oldest, then matter number, with a matter's items kept together. **Decide is always above Do.** No model selects or orders items. **No AI-chosen "top action".**
- [ ] Every claim in a sentence or headline maps to a tested clause (finding 1; `unmappedClaims()`). Claims resting on a classifier are phrased as classifications (*"was classified as"*), never as fact.
- [ ] Evidence shown but not tested by the rule is labelled *context, not tested*. No graphic or sentence implies a comparison the rule did not make.
- [ ] Missing or stale data shows as **Missing**, never as zero and never omitted.

**Filters**
- [ ] Each lane's count cards describe that lane's full list. While a filter is on, *Showing n of m · Show all* is visible.
- [ ] A matter with items outside the filter says so (*+1 other open item on this matter, not in this filter*).
- [ ] Filters are **not** remembered between sessions.
- [ ] The Email Review aggregate is not counted in either lane.

**The wizard**
- [ ] The steps come from data (§3: the rule version's decision plan, `excludes`, the Next-steps set for the work type). The UI does not switch on rule, lane or signal shape.
- [ ] Each rule action is its own step and can be skipped. An action with invalid required fields can't be taken, but can be skipped.
- [ ] Two actions that exclude each other never both run: taking the earlier removes the later step.
- [ ] Skipping every action makes Confirm a dismissal, and a reason is required.
- [ ] Next steps are created only when the decision is recorded; they are linked to it (*Created by decision DR-…*) and are not gated.
- [ ] ‹ N of M › browses the list the wizard was opened from, and doesn't wrap. Browsing loses nothing typed.
- [ ] A decided item opens in the same wizard, read-only, with a status bar on every step. Its *What was found* shows the record's fact snapshot.
- [ ] After recording, the item shows as decided in place and focus moves to the status bar.
- [ ] Escape and the backdrop never close a wizard. × / Cancel / Close with unrecorded choices on **any** item in the review ask first; with none, they close at once.
- [ ] The confirmation is rendered inside the wizard's tree; after *Keep deciding* the wizard is still reachable by keyboard and screen reader.

**Decisions and records**
- [ ] One review writes exactly one Decision Record, listing every action the rule offered (taken or skipped, with the values used) and the Next steps created. Cancel, × and browsing away write nothing.
- [ ] **Every human resolution writes one** — Decide and Do lanes and Email Review alike. Its **record class** is derived, never chosen: *Dismissal* if nothing was taken; *Routine* if only bare completions / reschedules / reassignments / response-date moves of one's own work were taken; *Judgement* otherwise, and **always** when a Next step was added. Confirm shows the class before recording.
- [ ] One decision may resolve several Decide issues on the same matter, but only those the user ticks under *Also resolve*. Do items never resolve each other.
- [ ] A condition that clears on its own closes as *Cleared itself*, with no person and no Decision Record, and never counts toward suppression.
- [ ] Three dismissals of one rule on one matter suppress it there for **30 days**, then it may fire again. A rule set *not to count* (Email Review) never suppresses. A *Wrong matter — misresolved* dismissal never counts.
- [ ] The Decision Record is append-only. No edit or delete affordance exists anywhere in the UI.

**Panes and accessibility**
- [ ] The Context pane stays audit-only: no inputs, no action buttons (an *Open ›* link is allowed). Do-lane rules appear under *Rules on this matter* only when they have something open there.
- [ ] Light and dark both correct, Fluent v9 tokens only. Everything is keyboard-reachable; Next-steps cards toggle with Space or Enter.

---

## 2. What is NOT binding

| In the prototype | Status |
|---|---|
| `src/model/store.tsx` (reducer), `mockData.ts`, `src/assistant/script.ts`, **Prototype → Scenarios** | Simulations of the evaluator, gate, record writer and Assistant. **Rewrite, don't port** |
| `src/admin/catalog.ts` — the entity / measure lists, `dryRun()`, `validateBody()` | Simulations. In production: the evaluator in read-only mode and the save-time validator, behind a BFF endpoint (§8) |
| `src/wizard/WizardFrame.tsx`, `src/wizard/FollowOnGrid.tsx` | **Visual mirrors** of `WizardShell` (+ SprkModal nav) and of `FollowOnGrid`. **Use the real components** with the §4.1 changes |
| `src/wizard/DecisionWizard.tsx`, `src/email/EmailWizard.tsx`, `src/admin/RuleWizard.tsx` | The consumers. Their *behaviour* is the contract (§1.1, §7, §8); the code is not |
| Mock values (matters, firms, amounts, IDs, dates, emails, calibration bands) | Invented |
| v2 layout (in-pane review, `src/review/`), v1 layout, the five decision hosts, Stage & commit | **Superseded.** Kept for comparison only; they show the Decide lane only |
| Exact spacing and pixel sizes | Indicative; Fluent tokens and the `wizard` size govern |
| Field names in `src/model/types.ts` | A **draft** of what the UI needs (§3), not the Dataverse schema |

---

## 3. What the UI needs from the data — draft, for the spec

| Entity | Fields the UI reads | Notes |
|---|---|---|
| **`sprk_signal`** | polymorphic **subject** (matter · inquiry · **task · To Do · work assignment**) · **matter lookup** (grouping key, always populated) · **lane** · policy + version · severity · raised / evaluated dates · status / resolution type · closed by / at · resolving decision (nullable) · for Do items, the subject's **due / response date** and **assignee** (denormalized for the row) | Findings 4, 5, 10, 26 |
| Signal **sentence and headline** | clause-tagged segments for both | Findings 1, 14 |
| Signal **evidence** | per item: tier, text, detail, quote, confidence, source + as-of, the clause it tested (or none) | Findings 2, 3 |
| **`sprk_policy`** | code · display name · **enabled** (default off) · **lane** · subject type · **work type** (Do-lane rules; finding 29) · priority · scope · **counts toward suppression** · status + dormant reason | FR-09, FR-10; schema-draft §3 |
| **`sprk_policyversion`** | version · in force from / to · authored by · **rule type** (closed set) · **rule body** (clauses) · **headline + message templates** · **confidence threshold** · **decision plan**: ordered actions (first = recommendation) + Next-steps cards | Findings 14–16, **30** (the plan has no schema home today) |
| **Action** definitions | label · work type · risk tier + gate · parameters · deterministic effect lines · **`excludes`** · **record class when taken** (Routine for own-work moves; Judgement otherwise) | Findings 19, 27 |
| **Next-steps sets** | per work type, the ordered follow-on cards (*Reply to sender* for Email Review) | Configuration |
| **`sprk_decisionrecord`** | **outcome** (Authorized / Dismissed / **Denied**) · **record class** (Judgement / Routine / Dismissal) · resolved signal IDs (1..N) · proposed · because · policy + version · gate tier · decided by + role · outcome text · reason · nullable action reference · **fact snapshot** · **steps** (per offered action: taken / skipped, gate, outcome, values) · **follow-ons** · for Email Review, the **communication** it decided | D-2, FR-18/19. Findings 18, 20, 28, **37** |
| Follow-on objects | To Do · event · work assignment · outbound communication — each with **"created by decision"** | Finding 21 |
| **`sprk_triagecategory`** | name · enabled · guidance · volume · **measured recall** (+ labelled-set size) | FR-38, D-10 |
| Suppression | (rule, matter) · dismissals + reasons · until | D-11 |
| Admin audit | who · when · what · which rule / category | Dataverse auditing on the policy tables (FR-21) |
| Sources | name · mode · last sync · cadence · freshness | Freshness and "Missing" rendering |

---

## 4. Where it lands in production

| Prototype piece | Production home |
|---|---|
| Worklist (both lanes) | A new **workspace widget** in SpaarkeAi, registered through `WorkspaceWidgetRegistry` the way `registerComposeWidget.ts` does, replacing the *Daily Briefing* tab once both lanes exist (BR-4) |
| Decision wizard | **`WizardShell`** (`Spaarke.UI.Components/src/components/Wizard`) with the §4.1 changes; `FollowOnGrid` (`…/WizardFollowOns`), reusing its follow-on steps where they fit |
| Email Review tab | **One `SectionRegistration`** mounting the existing reconciliation surface (FR-29), with the §7 changes made in `Spaarke.Communication.Components` — not in R1's scope; see §7 |
| Ontology admin | Console pages (§8) over the policy tables, with a BFF endpoint for save-time validation and the dry run. The model-driven app keeps raw-row inspection |
| Kit components (`src/kit/Kit.tsx`) | **Port** to `Spaarke.UI.Components`. Already Fluent v9 + tokens. Replace `useConsole()` with props and callbacks |
| Gate model (`useGate`) | Its *shape* (effects, record preview, validity) is the contract for each action step and Confirm |
| Context pane matter dossier | A context widget through `ContextWidgetRegistry`. Audit-only |
| Assistant *why / why not / draft* | Assistant tools that read the evaluation log and the Decision Record. The Assistant proposes and drafts; the wizard decides |

### 4.1 The wizard host — why there are two templates, and which to use

**There are two because the library is mid-migration.** `WizardShell` is the older, full wizard *engine*: its own
`Dialog`, a reducer, dynamic steps (`addDynamicStep` / `removeDynamicStep` with `canonicalOrder`), `canAdvance`,
`isSkippable`, an async finish with an error bar and a success screen, and an `embedded` mode. `WizardModal` was added
by the modal-system project (ADR-050, 2026-08) as a **thin `SprkModal` preset** — static step labels and an index; no
state, no dynamic steps, no finish flow. ADR-050 then aligned `WizardShell`'s *look* to `SprkModal` (task 080) but not
its *envelope* — its own header says *"not a full internal re-base onto SprkModal itself."*

**Verified 2026-10-05:** `WizardModal` is imported only by its own tests. **Every shipped wizard uses `WizardShell`** —
`CreateRecordWizard` (*Create New Matter*), Work Assignment, Summarize Files, Document Email, Document Upload, SPE Admin.

**Recommendation — `WizardShell`, with three additions, re-based on `SprkModal`.** The decision wizard needs the
engine (steps that appear and disappear, per-step validity, skip). `WizardModal` would need most of `WizardShell` rebuilt
inside it, which is the second shell ADR-050 exists to prevent. Doing it on `WizardShell` *and* replacing its own
`Dialog` with `SprkModal` finishes ADR-050's job (one envelope) instead of starting a parallel one. v3 recommended
`WizardModal` from ADR-050's wording without checking consumers; this corrects it (finding 24).

| Need | Change in `WizardShell` |
|---|---|
| ‹ N of M › in the header | Add a `nav` prop rendered by `SprkModal`'s own nav group (with `onBeforeNavigate`, as `BrowseModal` has) — free once the envelope is `SprkModal` |
| A skipped step must not show a tick | Add `'skipped'` to `WizardStepStatus`; keep it in the reducer (today `rebuildStatuses` marks every earlier step completed) |
| Status bar and read-only footer for decided items | A `statusBar` slot above the step content; a footer override (Close · Back · *Next open …*); stay open after Finish (`onFinish` returning nothing closes it today) |
| Explicit dismiss | `dismiss="explicit"` (`SprkModal` has it) — Escape closes `WizardShell` today |
| Discard check on close and on ‹ › | One `onBeforeClose` / `onBeforeNavigate` seam; the consumer decides whether anything is unrecorded and shows a nested `ConfirmModal` |
| Already there | `canAdvance`, `finishLabel`, `isSkippable`, dynamic steps with `canonicalOrder = [...followOnStepIds, 'confirm']`, `initialStepId` |

Keep the header (and its ‹ ›) **outside** the per-item content, so focus stays on ‹ › while browsing. If the owner
prefers not to touch `WizardShell` now, the fallback is to grow `WizardModal` into an engine — but that is the larger
change, and it leaves two wizards in the library.

**Scope consequence for `design.md`:** criterion 7 (*"zero new UI code"*) does not hold — the decision wizard is new UI
(finding 9).

---

## 5. Running it

```
cd projects/2026-10-spaarke-console
npm install
npm run dev        # http://localhost:5176
```

- **Admin** (top bar): Ontology admin — rules, classification, actions, suppression, health, access.
- **Prototype → Component kit**: the kit, live, including *Decision plans* (the data that feeds the wizard).
- **Prototype → Layout**: v4 (contract), v2 or v1 (superseded).
- **Prototype → Scenarios**: a re-evaluation sweep, a reply arriving, reset.
- Walkthroughs (README): *Five-minute walkthrough (v4)*. Scripted: `node scripts/walk-v4.cjs` (17 steps) ·
  `walk-wizard.cjs` (14, the Decide lane) · `walk-v2.cjs` (13) · `walk-filters.cjs` (7).

## 6. After production code exists — the Mode 2 harness

Use `/prototype-harness-setup` to mount the real worklist widget and the real `WizardShell` in this repo with mocked
Xrm. Port the scenarios in `src/model/mockData.ts` to a seed preset with `/prototype-harness-extend`: cross-source,
threshold (variance / revise exclusion), SLA, stale source, suppressed, every closed state, the sweep, **the seven Do
items**, and **the eight emails** (strong match, two-way choice, weak match, no match, marketing).

---

## 7. Email Review — suggestions for the deployed reconciliation modal

**Scope.** Email reconciliation is a separate surface over the shared Signal + Decision Record mechanism (design §5.1,
decision 28b). R1 adds only its Console registration and the aggregate row (FR-29). The changes below are to
`Spaarke.Communication.Components` (`ReconciliationWorkspace`, `ReconciliationBrowseShell`, `EmailConnectionsReview`,
`ReconcileTabs`). They are **suggestions for the owning project** (email-communication-intelligence-r3), not R1 work.
The prototype shows them working: **Email Review** tab, `v4-10` … `v4-19`.

**What is already right, and stays:** `SprkModal` with its ‹ N of M › `nav` and `dismiss="explicit"` (the shell already
conforms to ADR-050), the email beside the decision, typed field controls with citations, *Look up another record*,
*New record*, and Fields/Tasks disabled until the email has a record.

| # | Deployed today (as seen in the screenshot; code on master 2026-10-05) | Suggested — the decision-wizard pattern | Why |
|---|---|---|---|
| E1 | Three tabs (*Related to · Fields · Tasks*) and header chips (*Related • · Fields 0/0 · Tasks 0/0*) | **The steps sidebar**: Related to → Field updates (n) → Tasks (n) → Next steps → Confirm. The chips go — the stepper shows done / skipped / pending | One way to show progress, the same as every Console decision; the chips read 0/0 until Related is confirmed, which looks like "nothing to do" |
| E2 | **Confirm**, **Accept**, **Create** write immediately; **Save** only closes (no host passes `onSave`) | **Nothing writes until Confirm**; one primary at the end (*File & record*). Per suggestion: Apply · Reject · *Leave for later* (today's Hold) | A Save button that saves nothing misleads; immediate writes can't be reviewed or undone as a whole; the decision wizard commits once |
| E3 | Filing an email to a record leaves **no record** of who decided (only `modifiedby`); Fields write `sprk_emailreviewlog` rows | **One Decision Record per review** (class Judgement, or Dismissal), listing filing, each field verdict, tasks and replies, with the candidates and scores as its fact snapshot. `sprk_emailreviewlog` becomes a producer, as design §3.2 already says | Decision 28b — one mechanism. Without it, *"forty misresolutions on this sender"* can't be seen |
| E4 | No way to say "this isn't matter work" — only Undo | **Not matter work** as a choice on Related to, with a reason (*Marketing or event · Personal · Not for this team · Spam · Other*) — recorded, and **never counted toward suppression** (`sprk_countstowardsuppression = No`) | Today such emails sit in the queue forever, or get filed somewhere wrong to clear them |
| E5 | Candidate cards show *"97% match"* only; a contact can show as a raw GUID | Each candidate says **why** it matched (*Matter name in the subject · rung 3*). Display names resolved | "Linked display is the ontology made visible" (finding 7). The GUID fix (R3-CARD-1, `2de7a006dd`) is on master since 7 Sep but not in the deployed bundle; real names need R3 Workstream C |
| E6 | Reply · Reply All · Forward and four icon buttons in the reading pane — **none is wired** (no host passes `readerActions`) | **Reply to sender** as a Next step (drafted, sent on record, in the record); other follow-ons (*Add To Do · Create Event · Assign Work*) on the same card grid. *+ New task* folds into the Tasks step | Dead buttons are noise; a reply sent from review is a decision and belongs in the record |
| E7 | The *TRIAGE* box states category and priority as fact | **An interpretation with its confidence** (*Interpretation 93% — Classified Scope / budget change*), and whether any rule reads that category | The epistemic rule the worklist follows (Fact flat, Observation hedged) |
| E8 | A *Budget* field update would change the budget like any field | **Gated fields are not field updates**: the budget changes through *Revise budget* (gated, writes `sprk_budgetrevision`). The proposal shows why, instead of Apply | Applying it bypasses the gate **and** leaves no revision for Path B's clause 2 to read (finding 38) |
| E9 | A reviewed email shows as Resolved in the grid; reopening it looks editable | **Read-only, under a status bar** (*Filed to Northgate panel review · DR-0110 · Judgement · …*), and ‹ › continues; *Next email* after recording | The same as a decided worklist item |
| E10 | The grid is a list with no sense of what kind of work is waiting | **Count cards**: *Confirm a match · Choose between matches · Weak or no match*, from the candidate scores | Bulk triage goes faster when the easy ones can be done together |
| E11 | Filing does not wake any rule | **Filing an email classified Fee / rate or Scope / budget change runs the evaluator for that matter** — the prototype raises the Decide issue at once and says so in the status bar | D-12 hooks fire on *classification*, which happens before the email has a matter — so today such an email waits for the nightly run (finding 39) |
| E12 | Closing discards in-progress accepts silently (they were already written) | The same discard check as the decision wizard, nested in the modal | Owner, round 3 |
| E13 | Affinity learning (`confirm-affinity`) is wired only in EmailWorkspace, not in Email Review | Record the confirmation's affinity on *File & record* | Confirms made in review don't teach the matcher today |

Kept from today on purpose: the two-pane landscape modal (the email must stay visible while matching — the prototype
puts it between the stepper and the step), explicit dismiss, *New record* opening the Quick Start chooser with the .eml.

---

## 8. Ontology admin — what is administered, and where

**Owner, round 3:** *"design how users will write and manage the policies and other ontology admin areas."* Derived
from `design.md` §3.2/§5/§7, `spec.md` FR-05…FR-17 and FR-38…FR-40, and `notes/security-roles.md`. Top bar → **Admin**
(the *Spaarke Ontology Administrator* role). Screens `v4-22` … `v4-38`.

| Section | What it does | Binding behaviour |
|---|---|---|
| **Rules** | Count cards (*All · Decide lane · Do lane · Needs a look* = off, dormant or noisy) over a table: rule, lane, type, On/Off/Dormant/Retired, open items, action rate, version. A rule's page: its condition (in words, and as the evaluator runs it), what it says, **how it's decided** (the plan), scope & noise, how it has behaved, every version, change history. **On/Off**, **Retire…** (a reason; open items close *rule retired*, no Decision Record), **New version** | Nothing edits in place. A version is immutable (FR-21); a change is a new version |
| **Rule wizard** (same shell) | **Basics** (plain name, short label, code — fixed once saved, lane, subject, severity) → **Condition** (rule type from the **closed set**; clauses ANDed, *exist / not exist* within a window, or a measure and a limit; shown in words and as the formal filter) → **Wording** (headline + sentence; only fields the condition reads can be inserted) → **Actions** (recommended + others in order, exclusions shown, Next-steps cards, dismiss reasons; a live preview of the wizard's sidebar) → **Scope & noise** (applies to, priority, confidence threshold with the calibration suggestion, counts toward suppression) → **Test** (dry run over current data) → **Save** | Each step refuses what the spec forbids: an invalid body can't pass Condition (FR-08); a sentence naming a field the condition doesn't read can't pass Wording (§0.3, NFR-02); Save needs a test run; a **new rule saves Off** (FR-10); publishing a version **supersedes** its open items and re-raises those that still hold (FR-16), and the Save step says how many |
| **Classification** | Categories with guidance, On/Off, which rules read each, 30-day volume, **recall vs the 80% / 50-item floor** (D-10). Edit in a form: renaming is blocked while a rule reads the category; a new category saves Off | Live on the next classification — no deployment (criterion 8) |
| **Actions** | The action catalog (lane, gate, record class, can't-combine-with, offered by), Next steps, dismiss reasons | **Read-only** — writing actions is the Action Engine (R2) |
| **Suppression** | Every suppressed (rule, matter): dismissals and reasons, until, *would it fire today?*, **Lift** (writes a Decision Record) | D-11 |
| **Health** | The nightly run and the event triggers (and the missing *on filing* trigger), classifier recall, **action rate per rule** (Do rules from resolution type), **confidence calibration** (acted vs dismissed by confidence band → the threshold, criterion 5), dismissal reasons clustered, source freshness | Standing metric and criteria 5, 11 |
| **Access & audit** | The three roles and what each can do; every admin change, audited | Admin changes are **audited, never Decision Records**; no role — admin included — can edit a Decision Record or a saved version |

**Where it lives — an owner decision.** D-3 said *"the Console acts; the model-driven app authors, administers and
audits."* The prototype puts authoring in the Console instead, because three of the rules above are server logic at
save time — body validation (FR-08), the wording check (§0.3) and the dry run — which a model-driven form can only host
with a plugin, and ADR-002 forbids plugins. The model-driven app keeps raw-row inspection and debugging (finding 31).
