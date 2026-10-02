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

## v2 — after the first review (2026-10-01)

**v2 is the default.** v1 stays available under **Prototype → Layout** for before/after comparison.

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
- [ ] Stakeholder review, round 2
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
- **A read-only Rules view** was added. Action rate, dormancy and versions need a home; authoring stays in the MDA.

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
| `src/model/store.tsx` | Reducer: commit, reject, dismiss and suppression, stage, sweep (Condition cleared), reply, lift suppression |
| `src/model/derive.ts` | Deterministic ranking and grouping, action rate, the gate host rule, `unmappedClaims()` |
| `src/kit/Kit.tsx` · `KitView.tsx` | **v2 component kit** (one shape per verb) and its live reference page |
| `src/review/ReviewView.tsx` | **v2 review process**: What was found → Your decision → Confirm |
| `src/workspace/WorklistV2.tsx` | v2 list: count filters, matter cards, Start review, closed and suppressed behind Disclosures |
| `src/workspace/FlagItem.tsx` | v1 row component (all shapes and states in one component) |
| `src/workspace/Evidence.tsx` | Evidence by tier and *Why this fired* |
| `src/decision/Gate.tsx` · `containers.tsx` | The gate model and body, and its five hosts |
| `src/assistant/script.ts` | Scripted answers. The Assistant explains, drafts and proposes, and never decides |
| `screenshots/v1/` · `screenshots/v2/` | Captured by scripted walkthroughs, light and dark |

Throwaway sandbox — no tests, no CI, invented data.
