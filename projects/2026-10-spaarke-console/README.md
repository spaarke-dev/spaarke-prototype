# Spaarke Console — 2026-10 prototype

A standalone UX prototype of the **Spaarke Console**: the three-pane surface (Assistant · Workspace · Context) for the
Legal Operations Intelligence / ontology platform. Its subject is the **worklist** (flags raised by the customer's own
rules) and, above all, **how a user enters a decision and acts on an item**.

Built from [`console-prototype-prompt.md`](../../../spaarke-wt-spaarke-ontology-platform-r1/projects/spaarke-ontology-platform-r1/notes/console-prototype-prompt.md),
with the owner's added brief: start from the Daily Briefing idea, don't be bound by the current layout, and show
how decisions are entered. All data is invented. No backend, no Dataverse, no production imports.

```
npm install
npm run dev     # http://localhost:5176
```

> **Code project / implementers: start at [`HANDOFF.md`](HANDOFF.md)** — the UI contract (what is binding, what is
> not, what the UI needs from the data, and where each piece lands in production). This README is the design log.

---

## v4 — lanes, Email Review, admin (after the v3 review, 2026-10-05)

**v4 is the default.** It keeps v3's decision wizard and adds what the owner asked for in round 3. (Internally the
layout key is still `v3` — the wizard layout didn't change, so saved preferences keep working.)

### Feedback → change

| Feedback | What v4 does |
|---|---|
| *"Why are there 2 different modal templates? What is the difference?"* | Answered in [`HANDOFF.md`](HANDOFF.md) §4.1. `WizardShell` is the wizard **engine** every shipped wizard runs on (*Create New Matter* included); `WizardModal` is a thin `SprkModal` **preset** from the ADR-050 work with no production consumer. **Recommendation changed to `WizardShell`**, with three additions, re-based on `SprkModal` (finding 24) |
| *"Wizard close should require explicit close so that the user does not inadvertently lose work"* | Decided and kept: Escape and the backdrop don't close any wizard. **And** × / Cancel / Close now ask first when anything in the review is unrecorded — *Discard what you haven't recorded?*, listing the items, **Keep deciding** or **Discard and close** (finding 25). The same in Email Review and the rule editor |
| *"Ensure the ontology-r1 project is using the latest prototype"* | HANDOFF is re-pinned to v4 and opens with a *What changed since v3* table for anyone who built on it. The ontology project's `design.md` and `spec.md` still point at the old path and *"v2.1, findings 1–17"* — see *For the ontology project* below |
| *"The worklist would also include tasks and To Dos with similar decision capture"* | A **Do lane** below the Decide lane: overdue tasks, tasks coming due, work assignments past their response date, overdue To Dos. **Same row, same wizard, same Decision Record** — *Mark complete · Reschedule · Reassign*, or *Send a reminder · Extend response date · Record the response*, each a skippable step, then Next steps and Confirm. Every record carries its **class** — *Routine* (your own work, done), *Judgement*, or *Dismissal* — derived from what was done and shown before recording (findings 26–29, 33) |
| *"Email Review … make suggestions so that it is consistent with the new Decision modal"* | **Email Review tab** (and one *"Eight emails await a match confirmation"* row in the Do lane): the reconciliation modal rebuilt in the wizard pattern — stepper instead of tab chips, the email beside every step, *Related to → Field updates → Tasks → Next steps → Confirm*, nothing written until Confirm, one Decision Record, *Not matter work* with a reason, read-only reviewed emails under a status bar. The thirteen suggestions are in HANDOFF §7 (findings 35–39) |
| *"Design how users will write and manage the policies and other ontology admin areas"* | **Admin** in the top bar — **Ontology admin**: Rules (list, a rule's page, enable/disable, retire, and the **rule wizard**: Basics → Condition → Wording → Actions → Scope & noise → Test → Save), Classification categories, Actions (read-only), Suppression, Health, Access & audit. HANDOFF §8 (findings 30–32) |

### For the ontology project

The ontology project's documents point at this prototype as their UI/UX contract, but at a stale copy:

- `design.md` (rev 11, header and §11) and `spec.md` (header, §8.2) cite `c:\code_files\spaarke-prototype\projects\2026-10-spaarke-console\`
  *"(v2.1, findings 1–17)"*. They should cite **[`HANDOFF.md`](HANDOFF.md) on branch `feature/2026-10-spaarke-console`
  at its pinned commit, findings 1–40**.
- Decisions those documents state that v3/v4 change or sharpen: D-2 needs **1 decision : N actions** (finding 18) and a
  **record class** (already FR-19); criterion 7's *"outcome cards and a gate host"* became the wizard; FR-27's
  `OutcomeCard` reuse no longer applies to the decision surface; D-3's *"MDA authors"* is challenged by finding 31;
  D-12's triggers miss filing (finding 39); the docs disagree on whether an email awaiting a match is a Signal (finding 37).

### Findings (v4)

**24. `WizardModal` has no production consumer — the host is `WizardShell`.** *(corrects finding 22)* v3 recommended
the `WizardModal` preset from ADR-050's wording (*"every new modal MUST be a thin config of SprkModal or a preset"*).
Checked against the code: only its own tests import it, while `CreateRecordWizard`, Work Assignment, Summarize Files,
Document Email, Document Upload and SPE Admin all use `WizardShell`. The decision wizard needs `WizardShell`'s engine
(dynamic steps, `canAdvance`, `isSkippable`), so building on `WizardModal` would mean re-creating that engine in a
second place — the duplication ADR-050 was written to stop. The right move is to finish ADR-050's job on `WizardShell`:
replace its own `Dialog` with `SprkModal`, which also brings the ‹ N of M › nav for free.

**25. Explicit dismiss protects against a stray key, not against a deliberate ×.** The owner's reason for explicit
close is *not losing work*, and a draft can still be lost by clicking × on purpose without remembering what was
entered three items back. So the wizard asks — only when something in the browse set is actually unrecorded, and it
lists those items. Opening and browsing without choosing anything closes at once. Production has the seam already
(`BrowseModal.onBeforeNavigate`, `RecordNavigationModalShell`'s dirty-check); `WizardShell` needs an
`onBeforeClose`.

**26. The Do lane needed no Do-specific UI.** Tasks, To Dos and work assignments went through the same `IssueLine`,
`MatterCard`, wizard, Confirm and record with three data changes: a **lane** on the rule, the subject's **due date and
assignee** on the item (for *5d overdue* / *due 2 Oct*), and **dismiss reasons per lane** (*Already done outside
Spaarke · Not mine · No longer needed* — "Already approved offline" means nothing for a task). That is FR-25's *"one row
component, data-driven variants"* holding across lanes. One thing the Decide lane has that the Do lane must not:
**Also resolve** — finishing one task never finishes another, so Confirm offers it only for Decide issues.

**27. The record class is derivable — and worth showing before recording.** Spec A-2 maps actions to classes; the
wizard can therefore say on Confirm *"Recorded as Routine — your own work, done; filtered out of the Report Card.
Adding a Next step makes it a Judgement."* Two gaps: **Reassign** and **Extend response date** are in neither A-2's
Routine list (*complete, reschedule*) nor its Judgement list (*send email, follow-on, close record*). The prototype calls
them Routine. A ruling is needed, because the Report Card reads the class.

**28. `sprk_decisionoutcome` reads wrong for routine work.** Its values (*Authorized / Denied / Dismissed*) are
gate-shaped; a completed task recorded as *Authorized* tells nobody anything. The prototype keeps the stored value and
**displays** a Routine record as **Done**. Either keep that display mapping (cheap) or add *Completed* to the choice.

**29. A Do-lane rule must declare its work type.** v2.1 derived *what has to be done* from the rule's recommended
action. In the Do lane, *Mark complete* is the recommendation for both *overdue* and *due soon*, so the count cards can't
be split that way. The rule declares it (`workType` on the policy). There is no such column in the schema draft.

**30. The decision plan has no schema home.** The wizard is fed an **ordered action list** (recommendation first), the
**Next-steps cards**, and (from the action catalog) the **exclusions**. `sprk_policyversion.sprk_proposedaction` is a
single text field. The plan belongs **on the version** — a JSON column, or an ordered N:N to the actions — so changing
the plan is a new version and an old decision stays explicable. The rule wizard's *Actions* step writes it there.

**31. Rule authoring can't be a model-driven form — revisits D-3.** Three things must happen *when a rule is saved*:
the body is validated and refused if invalid (FR-08), the wording is checked against what the condition reads (§0.3,
NFR-02), and the rule is dry-run against current data before it can go live. All three are server logic. An MDA form
can host them only through a plugin, and ADR-002 forbids plugins. So authoring is a Console admin area over a BFF
endpoint; the MDA keeps raw-row inspection. Owner decision needed.

**32. After a first or second dismissal, nothing stops the next run re-raising it.** D-11 settles the third dismissal
(suppress for 30 days). It says nothing about the first two: the nightly pass re-evaluates, the condition still holds,
and `sprk_dedupekey` upserts — onto a *Resolved* row, which the spec doesn't define (reopen it? create a new one? skip
it forever?). Without an answer, a dismissal lasts until 06:00. The prototype keeps a **quiet window** per rule (14
days on the Decide rules) and the rule editor exposes it, labelled as unresolved.

**33. To Dos need their own rule, and it is unlike every other.** BR-2's three Do rules cover tasks and work
assignments; the owner's ask includes To Dos, so the prototype adds *Overdue To Do*. FR-30 notes `sprk_todo` is
**per-user by construction** — this is the only rule whose scope is "the reader". And a To Do with no matter has no
grouping key, while `sprk_signal.sprk_matter` is required: such To Dos are either excluded or need a "No matter" group.

**34. The closed rule-type set is enough — if Do rules are Thresholds.** Overdue / due soon / response overdue are
Thresholds on *days past (or until) a date*; the SLA rule is an Existence (an outbound inquiry exists, a linked reply
doesn't). The prototype's earlier *SlaDefinition* and *AllowList* types are gone. Moving `TaskOverdueDaysPast = 5` into
the rule makes its value a choice; the prototype uses *1 day*, which surfaces more than today's briefing does.

**35. In Email Review the evidence can't be a step.** The decision wizard puts *What was found* first; for an email,
every later step (which record, which field, which task) cites the email. So the email is a **persistent middle pane**
between the stepper and the step — the deployed two-pane layout, kept, with the stepper added. The `wide` size
(80vw) carries three panes; the decision wizard stays at `wizard`.

**36. The deployed modal has two commit models at once.** Confirm, Accept and Create write on click; Save writes
nothing and only closes. Users can't review a filing as a whole, and *Save* misleads. The wizard pattern gives one: stage
everything, record once.

**37. An email's Decision Record may have no matter — and the documents disagree about whether it is a Signal.**
*Not matter work* (and filing to a contact) leaves no matter, but `sprk_decisionrecord.sprk_matter` is required. Design
§5.1 reason 3 and spec A-5 say an email awaiting a match **is not a Signal**; schema-draft §6 and decision 28b keep it on
the shared mechanism with `sprk_countstowardsuppression = No` "on that rule". The prototype follows decision 28b: a
*Switch* rule (*Email awaiting a match*) on its own surface, never suppressing, writing Decision Records whose matter
may be empty.

**38. A field update must not change a gated field.** The deployed Fields tab would apply an AI-proposed *Budget*
change like any other field. That bypasses *Revise budget*'s gate **and** writes no `sprk_budgetrevision` — so Path B's
clause 2 (*no budget revision since*) never sees it and the rule keeps firing on a budget that was, in fact, changed.
Gated fields need to be marked and routed to their action.

**39. D-12's triggers miss filing.** The classification hook fires when an email is classified, which is usually
before it has a matter. Clause 1 needs the email *on the matter*, so a Fee / Scope email that waits in Email Review
raises nothing when it is finally filed — until the nightly run. Filing (association confirmed) should be a third
trigger. The prototype does it: filing the Northgate email raises the Decide issue at once and the status bar says so.

**40. A confirmation opened beside a modal hides the modal from assistive tech.** Fluent marks other modal surfaces
`aria-hidden` while an alert dialog is open, and with the alert rendered as a **sibling** it didn't restore the wizard's
surface — still visible, but gone from the accessibility tree and unreachable by keyboard tests. Rendered **inside**
the wizard's tree it restores correctly. Worth checking every `SprkModal` + `ConfirmModal` pair in production.

### What v4 supersedes

- v3's recommendation of `WizardModal` (finding 22) → `WizardShell` (finding 24).
- *"Authoring lives in the model-driven app"* (D-3 recommendation below, v1–v3 Rules view) → Ontology admin, pending the owner's decision on finding 31.
- *Rejected* as a decision outcome → *Denied* (the schema's word).
- *"Suppressed until re-raised"* → suppressed for 30 days (D-11).

---

## v3 — the decision wizard (after the v2.1 review, 2026-10-02)

v3's wizard is the base v4 builds on. v2 (in-pane review) and v1 stay available under **Prototype → Layout** for comparison.

### Feedback → change

| Feedback | What v3 does |
|---|---|
| *"Use our wizard modal user experience with the steps in the left side pane"* | Every decision opens in the **shared wizard modal** (`SprkModal`'s `WizardModal` preset, with the *Create New Matter* sidebar): the `wizard` size, a *Steps* sidebar, Cancel left and Skip · Back · Next right, maximize and ×. It opens from *Start review*, from any issue line, or from an Assistant proposal |
| *"Add 'Next Steps' for other actions outside the normal decision path"* | A **Next steps** step after the rule's actions, with the shared **FollowOnGrid** cards: *Add To Do, Send Notification Email, Create Event, Assign Work*. Each ticked card adds its own step before Confirm, pre-filled with an Assistant draft that is written from what the earlier steps decided. They are created when the decision is recorded, and linked to it |
| *"Depending on the signal or work type, logic feeds the wizard shell with the corresponding actions"* | The shell never changes. A **decision plan**, which is data, builds the steps: one per action in the rule's catalog (recommendation first), which actions can't coexist, and the Next-steps cards for the issue's work type. The kit page shows the plans for all three rules |
| *"'Send budget inquiry' OR 'Revise budget' is binary — a user will want both"* | **Each action is its own step, with Skip.** Send the inquiry *and* revise the budget, either, or neither. Where two actions really can't both apply (approving a variance vs. revising the budget; closing an inquiry vs. chasing it), taking the earlier one **removes the later step** from the sidebar, and the step says so. Skipping every action turns Confirm into a dismissal, which still needs a reason |
| *"Where a decision is already made (Decision Records), the same wizard UI, with a clear status bar that it's completed"* | A decided item opens **in the same wizard, read-only**, under a **status bar**: green *Decided · Send budget inquiry · DR-0107 · Maria Reyes, 1 Oct 09:15*, or (informational) *Dismissed*, *Cleared on its own*, *Superseded*, *Closed — rule retired*. It opens on the record; Back walks the same steps, including the values actually sent and the actions skipped. Recording flips the item to this view in place, with *Recorded* and how many issues are left |
| *"Use the browse ‹ › in the header to go back and forth through the worklist items"* | **‹ N of M ›** left of the title (SprkModal's nav). It browses the list the wizard was opened from: the filtered open list, *Closed today*, *Closed earlier*, or the Decision Record. Decided items stay in it. Anything typed is kept per issue while the wizard is open, so browsing away loses nothing. After recording, **Next open issue** skips the decided ones |

### Findings (v3)

**18. One decision can authorize several actions, so the Decision Record needs a list.** *(D-2)* `actionRef` is
single. The wizard writes **one entry per review** with a `steps` list: every action the rule offered, taken or
skipped, with the values actually used, plus the Next steps it created. The entry's gate is the strictest of the
actions taken. Recording the *skipped* actions is deliberate, because "did anyone consider revising the budget?" is an
audit question. The alternative, one entry per action under a shared review id, leaves a dismissal ("none of the
above") with nowhere natural to live.

**19. Actions need an `excludes` relation.** Some catalog actions are alternatives: approving a variance vs. revising
the budget, or closing an inquiry vs. escalating or extending it. Without the relation the UI has two bad options: go
back to choose-one (the binary the owner rejected) or let contradictory decisions through. It is declared once on the
action definition, and the wizard drops the later step when the earlier one is taken.

**20. A decided item shows what the data said then, not now.** The read-only *What was found* renders the record's
**fact snapshot**, not live evidence. Otherwise the view of a past decision changes silently when the data does. This
is the practical reason the snapshot is mandatory (D-2).

**21. Next steps are the Do lane's inputs.** A To Do, event or work assignment created with a decision is not gated
and is not a decision of its own. It is *linked* to the entry (*Created by decision DR-0107*) and appears on the
matter. Under BR-1/BR-2 these are exactly what the Do lane's rules watch (an overdue To Do, an assignment past its
date), so if a decision's follow-through slips, it comes back to the worklist.

**22. The shared library is a few small changes away from hosting this, on the ADR-050 shell.** There are two wizard
hosts. *Create New Matter* runs on the older `WizardShell`; ADR-050 requires new modals to be `SprkModal` configs, which
points to the **`WizardModal` preset**. `SprkModal` already renders ‹ N of M ›, so `WizardModal` only has to forward
`nav`. It also needs a *skipped* step state (otherwise a skipped action shows a tick and claims something that didn't
happen), Next-disabled with a custom finish label, and a footer override for decided items. The status bar and the
changing steps are consumer content, and `FollowOnGrid` works as-is. `WizardModal` is explicit-dismiss, so the
prototype is too: Escape doesn't throw a draft away. Both hosts' changes are in [`HANDOFF.md`](HANDOFF.md) §4.1.

**23. Dismiss is no longer a peer of the actions.** It is what "none of the above" means: skip every action and
Confirm asks for a reason. That removes a card, and it removes the possibility of acting and dismissing at once.

### What v3 supersedes

- **v2's in-pane review**: `OutcomeGroup`, `DecisionBar`, `ReviewNav`, `ReviewProgress`. They are kept for Layout → v2 only.
- v2's argument against a modal (the Context pane stays visible beside the decision) is outweighed by the owner's
  call: consistency with the platform's wizard pattern, and room for multi-step decisions with follow-ons. The
  evidence is in the wizard's *What was found*, and the Context pane is one Close away.

---

## v2 — after the first review (2026-10-01)

**v2 was the default until v3.** It is still available under **Prototype → Layout → v2**.

### Feedback → change

| Feedback | What v2 does |
|---|---|
| *"A lot going on — a lot of words and buttons"* | The list row is **a matter and one line per issue**: a short headline, the rule's plain name, and its age. No buttons, rule codes, clause marks or badges. Uncertainty is two small marks with tooltips: ◐ rests on an AI interpretation, ⚠ a source is stale. Rules strip, grouping control and decision-host switcher are gone from the product UI |
| *"The review and resolution process isn't clear"* | **One process.** *Start review* (or click any issue) opens review in the Workspace: **1 What was found → 2 Your decision → 3 Confirm**, with *n of m decided today*. Confirming records the decision, shows *Recorded DR-… · View record* and moves to the next open issue. *Decide later* skips without recording. A finish screen summarises the session |
| *"Streamline, but let the user get the details when needed"* | **Three levels.** List: what and where. Review: the claim, the evidence (one line per item) and the choices. **How this was determined** (one Disclosure, closed by default): clauses, witnesses, sources, sentence check, rule version. The record preview is also behind a Disclosure. The Context pane keeps key facts compact, with source and ownership on a hover or focus icon |
| *"Do we have defined, reusable components with the same shape for the same actions?"* | **Not in v1 — five different shapes for deciding alone.** v2 adds a closed kit ([`src/kit/Kit.tsx`](src/kit/Kit.tsx)), shown live under **Prototype → Component kit**. Every screen is composed from it |

### The kit — one shape per verb

| Verb | Shape | Component |
|---|---|---|
| **Decide** (changes something) | Choose an outcome card, then the one Confirm in the decision bar | `OutcomeGroup` + `DecisionBar` |
| **Open** a thing | Text link ending in › | `ObjectLink` |
| **Reveal** detail | Chevron + label, closed by default | `Disclosure` |
| **Move** through work | Start review · ‹ › · Decide later | `ReviewNav` + `ReviewProgress` |
| **Filter** the list | Count cards above the list, one selected at a time; counts always for the full list | `CountFilters` |
| **Show state** | One chip shape for all 8 lifecycle and decision states; colour carries the state | `StatusChip` |
| **Show evidence** | Tier mark + label (Fact / Interpretation n% / Missing) + text; source on a quieter second line | `EvidenceLine` |
| The worklist row | Matter header + one line per issue; the whole line opens review | `MatterCard` + `IssueLine` |
| A Decision Record entry | One line; the full entry behind a Disclosure | `RecordRow` |

Every action on every signal (send inquiry, revise budget, approve variance, escalate, extend, close, dismiss) is now
**the same outcome card**: the rule's recommendation first, **Dismiss always last**. The Confirm button always says what
it does (*Send budget inquiry & record*, *Dismiss & record*). The kit page maps each component to its closest
production equivalent (the Daily Briefing row and status pill, the SprkModal footer); four are new.

### What v2 supersedes

- **Decision hosts.** v1's recommendation (*Adaptive*: dialog or inline by risk tier) is replaced by **review mode as the single decision process**.
  Review keeps the Context pane visible beside the decision, so you never decide behind a modal. It also keeps that pane audit-only.
- **Stage & commit** is absorbed. Walking the queue one issue at a time *is* the batch mode, with no tray to manage.
  The Assistant's *Prepare my decisions* opens review with the rule's recommendation preselected.
- **Lifting a suppression** is a decision about a *rule*, not a row. In v2 the worklist only *shows* suppression
  (with a link to the dismissals); lifting it belongs with the rule in Matter Management.

### Count filters (v2.1, after round 2 feedback)

The owner asked for Daily-Briefing-style count cards that **filter** the worklist, instead of a "why it fired" graphic.
Across the top of the list:

| Card | Count | Line inside the card |
|---|---|---|
| **All to decide** | every open issue | *n of m decided today*, with a progress bar |
| **Ask outside counsel** | issues whose rule recommends an inquiry | *oldest 9 days* |
| **Approve or rebudget** | issues whose rule recommends approving spend or revising the budget | *oldest 1 day* |
| **Chase a reply** | issues waiting on a firm's reply | ***1 overdue*** (urgent) |

- **The cards split the list by what has to be done**, so the counts add up to the total. The split comes from the rule's
  recommended action, via a `workType` declared once on each action. Urgency (overdue, oldest age) is a line inside each
  card, not a card of its own, because a separate "Overdue" card would overlap the others and the counts would stop adding up.
- **A filter narrows the view, never the list.** Every count is computed from the full rule-derived list. A visible
  *Showing 3 of 5 — Ask outside counsel · Show all* line appears whenever a filter is on. A matter with issues
  outside the filter says so (*+1 other open issue on this matter, not in this filter*), so a filter never splits a matter silently.
- **Filter → review.** With a card selected, *Start review* becomes *Review these 3* and walks only those, so similar
  decisions can be made back to back. At the end, review offers *Review the other 2*.
- **Not remembered between sessions.** The Console always opens on *All to decide*. A filter you forgot about would
  recreate exactly the *"why didn't this surface on Tuesday?"* problem that deterministic membership exists to prevent.

**17. A filter is a lens on membership, never membership.** *(extends feedback §4.1 requirement 2)*
Requirement 2 makes membership deterministic, so a user's filter must not quietly undo it. Three rules make that
mechanical: counts always describe the full list; hidden work is always stated; filters are not remembered. If the Daily Briefing's
tasks join the Console (the Decide / Do lanes discussed in review), each lane gets its own cards (*Overdue tasks*,
*Due this week*) under the same rules.

### Three more findings (v2)

**14. A rule needs a declared short headline as well as its sentence.** The list cannot show a full sentence, and the
UI must not paraphrase one (paraphrase is where §0.3 failures come back). So the policy version declares a
`headlineTemplate` alongside the `messageTemplate`, **clause-tagged the same way**. The same check
(`unmappedClaims`) applies to both. Example: *"Email classified as scope / budget change, 12 Sep · no budget revision since"*.

**15. A rule needs a plain display name.** Codes like `POL-COMMIT-BUDGET v2` belong in *How this was determined*,
not in the list. That means a display-name field on `sprk_policy` (here: *Change without budget revision*), and that name
must obey finding 1: it describes the predicate, nothing more.

**16. A rule must declare its proposed action to be reviewable.** Review shows *the rule's recommendation* first. A rule
without `then.proposedAction` leaves the user with only *Dismiss*, which is the noise pattern. Make `proposedAction`
required at save time.

---

## Hypothesis

1. **One row component can carry every signal shape**: cross-source, single-source threshold, SLA, and a row with a stale
   source. Daily Briefing and the work queue are then the same widget with a narrative toggle.
2. **The confirmation gate is the product moment.** If every decision shows what will happen, which rule it answers to,
   and the exact Decision Record it will write, then users will act inside the Console rather than around it.
3. **The gate's weight should follow the action's side-effect class**, not one container for every action.

## What this prototype demonstrates

| Area | What you can do |
|---|---|
| **Worklist** | 5 open flags across 4 matters, ranked deterministically (severity → oldest → matter number). Collapsed rows scan; expanded rows show evidence by tier |
| **Row contract** | Each row resolves to an object. Evidence is split into **Fact / Observation / Gap**, each with source and freshness. The policy code and version show on the row. At least one action changes something |
| **Why this fired** | Predicate clauses, the evidence that satisfied each, the source each clause read, what was *shown but not tested*, and a **sentence check** that ties every claim in the row sentence to a tested clause |
| **Decision entry** | Five gate hosts, switchable live from **Decide in:** in the top bar. See below |
| **Act flow** | Send budget inquiry → gate → confirm → Inquiry created with an SLA, flag closed **Acted**, Decision Record written |
| **Dismiss flow** | Reason required (list + free text) → record written → flag **Dismissed** → suppression window shown (*n of 3*) |
| **Suppression** | "Not raised because of dismissals": a matter suppressed after 3 dismissals, with *what the rule would say today* and a lift-and-re-raise action |
| **Flag states** | Open · Acted · Dismissed · **Condition cleared** · Superseded · Policy retired. Each has a distinct badge. Condition cleared carries no person and no Decision Record |
| **Decision Record** | Append-only (no edit or delete anywhere), per matter (Context → Decisions) and global (Workspace → Decision Record). Authorized, dismissed **and rejected** entries, each with *what the data said at the time* |
| **Narrative toggle** | Same rows, same order, with or without the briefing prose |
| **Action rate** | Per rule, in the Rules strip and the Rules view. Rates below half are flagged *noisy?* |
| **Assistant** | Explains flags, answers *"why isn't X here?"* from the evaluation log, drafts the inquiry, prepares proposals. It never confirms |
| **Context** | Matter dossier: attribute ownership and freshness, rule standing on this matter, links with **how each was resolved**, flag history and Decision Record |
| **Scenarios** (top bar) | Run a re-evaluation sweep (Meridian clears on its own), a reply arrives on INQ-0039 (the SLA flag clears), reset |
| **Light + dark** | Fluent tokens only; toggle in the top bar |

### Decision entry — the five hosts (v1; superseded by v2 review mode)

The **same gate body** (decision statement · parameters · effects preview · rule and evidence · Decision Record preview)
can be hosted five ways, so the hosts compare on equal content:

| Host | Behaviour | Verdict |
|---|---|---|
| **Adaptive** *(default)* | External or financial effects open a **dialog** (an alertdialog: you can't click away; Cancel says *"Close — nothing recorded"*). Internal actions (dismiss, extend SLA, close or escalate an inquiry) open **inline** in the row | ✅ **Recommended** |
| Dialog | Every decision in a two-column dialog (decide on the left; *because / what happens / record entry* on the right) | Right for sending email; too heavy for dismissals, the most common action on a noisy rule |
| Side panel | The gate takes over the Context pane | ❌ Breaks the production rule that Context is audit-only, and the width cramps the drafted message |
| Inline | The row grows the gate in place; the evidence above is not repeated | Fast. Under-weights an external send |
| **Stage & commit** | Actions are *staged* (by you, or prepared by the Assistant), then reviewed one at a time. Each item is confirmed or **rejected** separately and writes its own record | ✅ Offer as an opt-in triage mode. There is deliberately **no "confirm all"** |

## Status

- [x] Initial scaffold (standalone Vite app; same dependencies as `2026-07-communication-conversation-widget`, none added)
- [x] Design draft v1
- [x] `npm run build` clean; light and dark verified
- [x] All flows run end to end in a scripted browser walkthrough (11 flows, 0 console errors), screenshots in `screenshots/v1/`
- [x] Stakeholder review, round 1 (owner, 2026-10-01): *too much going on; process unclear; need consistent components*
- [x] v2: one review process, progressive disclosure, closed component kit. 14-step walkthrough, 0 console errors, light and dark; screenshots in `screenshots/v2/`
- [x] v2.1: count filter cards (owner asked for filters instead of a "why it fired" graphic)
- [x] Owner review of v2.1 (2026-10-02): *use the wizard modal; Next steps; actions as separate skippable steps; decided items in the same wizard with a status bar; browse ‹ › in the header*
- [x] v3: decision wizard. 14-step scripted walkthrough, 0 console errors, light and dark; screenshots in `screenshots/v3/`. v2 and filter walkthroughs still pass
- [x] Owner review of v3 (2026-10-05): *why two modal templates; explicit close confirmed; tasks and To Dos in the worklist; Email Review consistent with the wizard; design the admin*
- [x] v4: Do lane, record class, discard check, Email Review in the wizard pattern, Ontology admin. 17-step walkthrough (`walk-v4.cjs`), 0 console errors, light and dark; screenshots in `screenshots/v4/`. v3, v2 and filter walkthroughs still pass
- [ ] Owner review of v4 — and the decisions it raises: host (`WizardShell`), admin in the Console (finding 31), the open spec gaps (findings 27, 29, 30, 32, 33, 37, 39)
- [ ] Kit agreed as the Console's component contract
- [ ] Findings triaged into `design.md` (D-2, D-3, `sprk_signal` shape)
- [ ] Experiment archived

---

## D-3 recommendation

### Rows are matters, grouping signals

**The worklist reads signals and groups them by matter.** v2 builds on this: the row *is* the matter. To compare the alternatives, switch to v1 and use **Rows:** in the Workspace toolbar:

- **One row per communication** ([`screenshots/v1/10b-rows-communication-orphans.png`](screenshots/v1/10b-rows-communication-orphans.png)):
  two of the three signal shapes (threshold, SLA) have **no communication subject**, so they fall into a "Not about a
  communication" bucket. Acme v. Northwind's two flags split across two rows, and nothing on screen says they are the same matter.
- **One row per flag**: Acme appears twice, and the fact that one inquiry can answer both flags disappears.
- **One row per matter**: both flags sit together. That raises the real question, *does one decision resolve both?* (finding 4).

**Consequence for `sprk_signal`**: it needs a polymorphic **subject** (the SLA flag is *about* an Inquiry) **and** a
**matter lookup** as the grouping key, always populated, derived from the subject. That settles the question the
design left open ("does the worklist read signals or matters?"): it reads signals and groups by the matter lookup.

### Console, MDA, or both? Both, split by verb

> **Revisited in v4 (finding 31):** authoring moves to the Console's Ontology admin, because saving a rule needs
> validation, a wording check and a dry run — server logic an MDA form can't host without a plugin. The MDA keeps
> raw-row inspection and audit views. The table below is the v1–v3 position.

| Console (act) | Matter Management MDA (author, administer, audit) |
|---|---|
| Worklist rows with expanded evidence, *Why this fired*, the gate, Assistant drafts, cross-pane focus | Policy authoring and versions (Dataverse gives the form, version list and audit) — the Console's **Rules** view is read-only and links out |
| Decision entry, staging, rejection | Decision Record list view and matter subgrid (append-only rows suit a subgrid) |

The MDA can show *membership* (a view over open signals) but not the row contract without a PCF (with the
`context.webAPI` cost in synopsis §4.5). The Console cannot give policy versioning and audit for free. **Keep the
`spaarke-ai` hot-path flag at Y.**

---

## What the exercise revealed

Numbered for reference. Each says which document it extends or contradicts.

**1. §0.3 applies to more than the sentence: the same over-claim hides in four places.** *(extends design.md §0.3; contradicts the target row in the prompt and feedback §4.2)*
- **The sentence's verb.** *"A commitment with financial consequence was raised"* states clause ①'s witness, an
  LLM classification at 0.94, as established fact, which breaks the review's own Observation rule (§4.3). The
  prototype says *"Fenwick & Calder's email of 12 Sep **was classified as** a scope / budget change"*. Rule: **a
  sentence segment takes the epistemic tier of the evidence that satisfied its clause.**
- **The policy name.** The target row labels the cross-source flag *"Budget · POL-BUDGET v3 … Budget Variance Policy
  v3"*, which is a variance rule's name on a predicate that computes no variance. Names are prose too. Renamed
  `POL-COMMIT-BUDGET` — *"Classified fee or scope change, with no budget revision since"*.
- **The action set.** *[Approve variance]* on the cross-source row presupposes a variance the rule never computed. Here it is
  offered only on the threshold flag.
- **The Assistant's outbound draft** is model-written text going to outside counsel. It states only Facts from the
  evidence (no variance figure) and is labelled *Drafted by Assistant — review before sending*.

The sentence check is **mechanical**, not a review habit: if message templates are stored as clause-tagged segments,
`unmappedClaims()` ([`src/model/derive.ts`](src/model/derive.ts)) can reject an untested claim **when the policy is saved**.

**2. "Why this fired" needs witnesses, and the specified predicate can't produce them.** *(contradicts design.md §8.0.1(a) together with feedback §3.3)*
§8.0.1(a) removes cross-clause `bind` to keep CM-3 (one FetchXML filter). But the message template
`{commitment.sprk_receiveddate}` and `evidenceRefs: $commitment` both depend on that bind. A `link-entity` EXISTS
returns *matters*, not the communication that satisfied the clause. So the evaluator needs **a witness query per clause** and the
signal must store **clause-keyed evidence refs** (clause → record), not a flat list. When two communications match
(Halvorsen has two), the row must pick one deterministically and say *"one other message also matched"*.

**3. An absence clause is only as true as its source is fresh.** *(extends feedback §4.3 and component model §8)*
The gap rule is written for *evidence*. It must also cover **tested inputs**: a NOT EXISTS evaluated over a stale or
unlinked source is a false positive. In the mock, the SLA clause says *"no reply has been **linked**"*, never *"no
reply received"*, because an unlinked 0.58-confidence email from D. Pryce sits right there as an Observation. A clause
evaluated over a stale source should mark the flag **unverified**, not just render a gap. *Why this fired* shows the
freshness of the source each clause read. The Halvorsen gap is on *untested* evidence, so that flag correctly stands, and the
narrative says why.

**4. One decision can resolve several flags, so Decision Record → flag is 1:N and the gate must say which.** *(extends component model §4.13; input to D-2)*
Acme has open flags from two rules, and one budget inquiry or revision answers both. If the second flag is closed by the gate,
it is **Acted** (credited). If the sweep closes it later, it is **Condition cleared** (not credited, so it never
enters the action rate). The gate therefore carries an **Also resolves** checklist, unchecked by default, and D-2 needs
`flagIds` on the record (or `resolvedbydecision` on the signal).

**5. Condition cleared writes no Decision Record, so the record can't explain a vanished flag.** *(follows from component model §4.13 "no gate, no entry")*
That is correct, and it means the flag's own resolution history must be viewable **beside** the record (Context → Flags
vs Decisions). The prototype says so in the Decisions empty state. Likewise, a budget revision made in the MDA went
through no gate, so it appears as a *link*, not a decision.

**6. Two deny paths, not one.** *(extends feedback §4.1 item 5)*
*Reject this proposed action* (the flag stays open; written as **Rejected**) is different from *dismiss the flag*
(closes it, counts toward suppression). Staging makes the distinction unavoidable: an Assistant-prepared proposal
the user declines is a rejection, not a dismissal.

**7. Misresolution dismissals must not count toward suppression.** *(extends the suppression declaration, feedback §3.1)*
*"Wrong matter — misresolved"* says the association ladder was wrong, not the rule. Counting it would silence a rule
on a matter because of a Resolution error. In the prototype it routes to Resolution review and is not counted.

**8. "Acted ÷ surfaced" needs a better denominator.** *(contradicts design.md §7 standing metric / feedback §4.4)*
Counting surfaced flags punishes rules whose flags are simply still open (a new rule with four fresh flags reads 0%) and rules
whose flags clear on their own. The prototype uses **acted ÷ (acted + dismissed)**, **per version in force**
(v1's broken predicate must not pollute v2), over 90 days, with a *too few to judge* floor below 5 decisions.

**9. Success criterion 7 ("zero new UI code") does not hold.** *(contradicts design.md §7 criterion 7)*
The production DataGrid supports per-cell `columnRenderers`
(`Spaarke.UI.Components/src/components/DataGrid/DataGrid.tsx` ~L1220) but has no expandable detail row and no
row-level action dispatch. The row contract needs expanded tiered evidence, *Why this fired*, the gate with effect and
record preview, and Also resolves. That is a row renderer plus a gate: new UI. **Membership and order can still come from a
`sprk_gridconfiguration` view over open signals**; that half of the claim holds.

**10. One row component held, given five things in the data.** *(answers the one-archetype claim, component model §6.1)*
[`FlagItem`](src/workspace/FlagItem.tsx) renders all four rows, and every flag state, with **no branch on shape or
policy**. It needed: (1) `subject` separate from the grouping matter; (2) the sentence as clause-tagged segments; (3)
evidence with tier, provenance and the clause it `tests`; (4) per-clause witness refs; (5) actions as references to
parameterised action definitions. The SLA row's "evidence is the state of an outstanding action" turned out to be a
**Fact with a timeline**, so no fourth tier was needed. **Gap is a tier**, not a missing Fact.

**11. Narrative and queue are one archetype, as long as the narrative stays a wrapper.** *(confirms component model §6.1, with a condition)*
An intro, a per-group lead and an outro around the same rows in the same order works. The tension is that briefing prose wants
to group by **theme** ("three are…; one is…") while the queue groups by **matter**. It is resolved by letting the intro summarise
*by rule* while the rows stay grouped by matter. Once the model rewrites row sentences or reorders them, requirement
2 (deterministic membership and rank) is gone. The narrative is subject to §0.3 too: it is built only from flag sentences and counts.

**12. Suppression and dormancy must be visible, not implied.** *(extends feedback §3.1)*
Suppression is shown with *what the rule would say today*, and *"why isn't Corvex here?"* is answered from the
evaluation log. Three identical reasons (*"Already approved offline"* ×3) are flagged as a **missing fact, not a bad
rule** (feedback §4.2). A policy whose bindings are unmet shows as **dormant** in the strip, the Rules view and the Context
pane. It is never shown as "0 flags".

**13. The decision host can be chosen from the action's risk tier.** The `ConfirmationPolicyEngine` risk tier
already exists. Adaptive simply reads it (`external` / `financial` → dialog, `internal` → inline). That is one more reason to keep
the risk tier declared on the Action, not inferred.

---

## Deliberate departures from the prompt

- **Folder** is `2026-10-spaarke-console`, not `…-console-worklist`, because the owner's brief widened the scope to the Console UI.
- **Shell.** The prompt put a shell redesign out of scope, but the owner asked for fresh thinking. The shell stays three-pane and
  does not rebuild navigation; it adds tiled panes, a *Decide in* switcher, source health in the top bar, and object search.
- **Sentence wording, policy name and action set** differ from the target row, per finding 1.
- **Dates** are moved to Sep/Oct 2026 (the prototype's "now" is Thu 1 Oct 2026, 09:12).
- **A read-only Rules view** was added. Action rate, dormancy and versions need a home. (v4 adds authoring, in Admin — finding 31.)

## Five-minute walkthrough (v4)

1. The worklist: **Decide** above **Do**, each with its own count cards; the narrative counts the Do lane; the Do lane
   starts with *Eight emails await a match confirmation*.
2. Do lane → *“Draft deposition outline — Whitfield” was due 26 Sep*. The same wizard: **Mark complete** (Reschedule and
   Reassign drop out), Next steps, **Confirm** says *Recorded as Routine*. **Record decision** → *Done*, class Routine.
3. **Next open item**: skip *Mark complete*, **Reschedule** with a reason, add a **To Do** → Confirm says *Judgement*.
4. **Next open item** (*Okafor Lane — response overdue*): change the reminder's subject, then **×** → *Discard what you
   haven't recorded?* → **Keep deciding** → **×** → **Discard and close**.
5. **Chase a response** card filters the Do lane only. **Show all**.
6. The email row → **Email Review**: count cards, calm rows. Open **Northgate — additional work on the closing set**:
   the match is preselected; **Field updates** (Apply the close date; *Budget* is not a field update); **Tasks** (Create);
   **Next steps** → *Reply to sender*; **Confirm** → **File & record** → *A rule now holds* → **See it on the worklist**:
   *Six issues to decide*, Northgate among them.
7. Email Review → *Lunch & learn* → **Not matter work** → *Marketing or event* → record: a Dismissal that never counts
   toward suppression.
8. **Decision Record** → *Routine*: filtered on read by class.
9. **Admin** → *Spend threshold* → **New version** → Condition limit **0.95** → Wording: add `{budget.amount}` and see
   it refused; take it out → **Test** (Northgate would be new; Corvex is suppressed) → **Publish v3**.
10. **All rules → New rule** (saves Off) · **Classification** · **Health** · **Access & audit**. Script: `node scripts/walk-v4.cjs`.

## Five-minute walkthrough (v3)

1. **Start review**. The wizard opens on *What was found*, with **‹ 1 of 5 ›** in the header.
2. **Next**: *Send budget inquiry* (the rule's recommendation). Read the draft, then **Next**.
3. *Revise budget*: **Next** is disabled until there is an amount. **Skip** it, and the sidebar marks it *Skipped*.
4. *Next steps*: tick **Add To Do** and **Send Notification Email**. Two steps appear before *Confirm*. Go through both;
   the email draft says what you just decided.
5. *Confirm*: read the ✓ / – list, then **Record decision**. The same wizard flips to *Decided*, with a status bar.
6. **Next open issue** (*Spend threshold*): take **Approve variance**, and *Revise budget* drops out of the sidebar.
7. On Halvorsen, edit the subject, click **›** and then **‹**: the edit is still there. Skip both actions, and
   *Confirm* asks for a dismissal reason.
8. **‹** back to Acme: it opens decided, on the record. **Back** shows exactly what was sent.
9. Close the wizard. Open **Closed earlier → Bayfield**: a decided item. Then **›** to Orion: *Cleared on its own*.
10. **Prototype → Component kit → Decision plans**. Script: `node scripts/walk-wizard.cjs`.

## Five-minute walkthrough (v2)

1. Read the count cards, then click **Ask outside counsel**: *Showing 3 of 5*, and Acme says it has 1 more issue outside the filter. Click **Show all**.
1. Read the list: four matters, one line per issue. Hover ◐ and ⚠.
2. **Start review**. Read step 1, then open **How this was determined** and close it again.
3. Step 2: choose **Send budget inquiry**. Read the drafted message and *What will happen*, then **Send budget inquiry & record** in the bar.
4. Next issue (same matter): choose **Dismiss**, pick a reason, **Dismiss & record**. Note the *Recorded DR-…* line.
5. **Decide later** once, then **All issues**: the progress bar and **Closed today** show what happened.
6. **Prototype → Component kit**.
7. **Prototype → Scenarios → Run re-evaluation sweep**: Meridian *cleared itself*, with no person and no record.
8. Dark mode.

## Five-minute walkthrough (v1)

1. Read the briefing, then toggle **Narrative** off: same rows, same order.
2. On Acme v. Northwind, open **Why this fired** and read the sentence check and *shown, not tested*.
3. **Send budget inquiry** → read *What will happen* and the record preview → **Confirm** → **View record** in the toast.
4. On the threshold flag, **Dismiss** → inline reason → note the suppression window.
5. **Rows: Communication** → Acme splits, and two flags have no row.
6. **Decide in: Stage & commit** → Assistant **Prepare my decisions** → **Stage all** → **Review & commit** → confirm one, reject one.
7. **Scenarios → Run re-evaluation sweep** → **Closed recently**: *Condition cleared* next to *Dismissed*.
8. Ask the Assistant **"Why isn't Tessera (4460) on my list?"**. Open Context → **Links** to see how each object was linked.
9. Switch to dark mode.

## Files

| Path | Role |
|---|---|
| `src/model/types.ts` | The row contract as types: flag, clause, evidence tier, action definition, Decision Record |
| `src/model/mockData.ts` | All seed data: sources, policies (with versions), matters, flags (open and every closed state), Decision Record, actions |
| `src/model/store.tsx` | Reducer: record a multi-action decision (both lanes), Do-lane actions, record an email review (and the rule it can wake), rule save / enable / retire, category save, commit (v1/v2), reject, dismissal and D-11 suppression, sweep, reply, lift suppression, browse |
| `src/model/derive.ts` | Deterministic ranking and grouping per lane, action rate, `unmappedClaims()`, `unreadTokens()` (the §0.3 wording check), `recordClassOf()`, and the decision plan: `decisionPlan`, `liveActions` (exclusions), step summaries and Next-steps drafts |
| `src/kit/Kit.tsx` · `KitView.tsx` | **Component kit** (one shape per verb) and its live reference page, including the decision plans |
| `src/wizard/DecisionWizard.tsx` | **The decision wizard**, both lanes: plan → steps, Skip, exclusions, Next steps, Confirm with the record class, per-item drafts, the discard check, and the read-only decided view with its status bar |
| `src/wizard/WizardFrame.tsx` · `FollowOnGrid.tsx` | Visual mirrors of the shared `WizardShell` (+ SprkModal nav), `ConfirmModal` (`DiscardDialog`) and `FollowOnGrid`. Not for porting; see HANDOFF §2 |
| `src/workspace/WorklistV3.tsx` | **v4 worklist**: Decide and Do lanes, per-lane count cards, the Do summary in the narrative, the Email Review aggregate row |
| `src/email/EmailReviewView.tsx` · `EmailWizard.tsx` | **Email Review** tab and its wizard (three panes: stepper, the email, the step) — HANDOFF §7 |
| `src/admin/AdminView.tsx` · `RulesAdmin.tsx` · `RuleWizard.tsx` · `catalog.ts` | **Ontology admin**: rules list and page, the rule wizard, classification, actions, suppression, health, access — and the simulated validator and dry run |
| `src/review/ReviewView.tsx` | v2 in-pane review (superseded): What was found → Your decision → Confirm |
| `src/workspace/WorklistV2.tsx` | v2 list: count filters, matter cards, Start review, closed and suppressed behind Disclosures |
| `src/workspace/FlagItem.tsx` | v1 row component (all shapes and states in one component) |
| `src/workspace/Evidence.tsx` | Evidence by tier and *Why this fired* |
| `src/decision/Gate.tsx` · `containers.tsx` | The gate model and body, and its five hosts |
| `src/assistant/script.ts` | Scripted answers. The Assistant explains, drafts and proposes, and never decides |
| `screenshots/v1/` · `v2/` · `v3/` · `v4/` | Captured by scripted walkthroughs (`scripts/walk-v2.cjs`, `walk-filters.cjs`, `walk-wizard.cjs`, `walk-v4.cjs`), light and dark |

Throwaway sandbox — no tests, no CI, invented data.
