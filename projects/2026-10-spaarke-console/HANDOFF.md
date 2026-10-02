# Spaarke Console — UI contract for the code project

> **For**: the ontology platform code project (`spaarke-wt-spaarke-ontology-platform-r1`), meaning the sessions running
> `/design-to-spec`, `/project-pipeline` and `task-execute`, and the developers implementing the Console worklist.
> **What this is**: the single entry point into this prototype. It says what is **binding** (the contract),
> what is **not** (throwaway prototype code), and where each piece lands in production.
> [`README.md`](README.md) is the design log: hypotheses, 17 findings, and history. Read it for the *why*.
> **Contract version**: **v2.1** (2026-10-01). v1 is superseded; it remains in the app only for comparison.
> **Sign-off**: ⏳ pending owner review, round 2. Until signed off, treat this as the candidate contract.
> **Source**: `github.com/spaarke-dev/spaarke-prototype` · `projects/2026-10-spaarke-console/` · branch `feature/2026-10-spaarke-console` · pinned commit **`b4af4e1`**

---

## 1. What is binding

### 1.1 The decision process — one process, three steps

Every decision on every worklist item goes through **review**, opened from *Start review*, from a list row, or from
an Assistant proposal:

1. **What was found** — the rule's sentence; the rule's display name, date raised and days open; evidence, one
   line per item; *How this was determined* collapsed.
2. **Your decision** — every possible action as the **same outcome card**: the rule's recommendation first, Dismiss
   always last. Choosing a card opens its fields, *What will happen when you confirm*, and a collapsed record preview.
3. **Confirm** — a pinned bar with the record note, **Decide later**, and one confirm button that names the action
   (*Send budget inquiry & record*).

Confirming records the decision and **moves straight to the next open issue**, showing *Recorded DR-… · View record*.
Nothing executes before Confirm. Closing without confirming records nothing.

Screens: `screenshots/v2/v2-03-review-step1.png` → `v2-05-outcome-chosen.png` → `v2-06-next-after-confirm.png` ·
dismissal `v2-07-dismiss.png` · finish screen `v21-04-filter-done.png`.

### 1.2 The list

- **One card per matter**, with one line per issue: a short **headline**, the rule's **display name**, and its age.
  The whole line opens review. **No buttons, rule codes, clause marks or badges in rows.**
- Uncertainty is two marks with tooltips: **◐** the issue rests on a *tested* AI interpretation; **⚠** a source is
  stale. Context-only interpretations do not mark the row.
- **Count filter cards** above the list, split by *what has to be done* (the work type of each issue's
  recommended action), so the counts add up to the total. Urgency is a line inside each card.
- Closed today, suppressed, and closed earlier sit behind Disclosures below the list.

Screens: `v21-01-cards.png` · `v21-02-filtered.png` · `v2-09-list-progress.png` · dark `v2-15-dark-list.png`.

### 1.3 The component kit — one shape per verb

Implemented in [`src/kit/Kit.tsx`](src/kit/Kit.tsx), shown live under **Prototype → Component kit**
(`v2-12-kit-top.png`, `v2-13-kit-outcomes.png`, `v21-07-kit.png`).

| Verb | Component | Rule |
|---|---|---|
| Decide | `OutcomeGroup` + `DecisionBar` | The only way anything is decided. Never a bare action button in a list, a menu or the Assistant |
| Open a thing | `ObjectLink` | Text link ending in › |
| Reveal detail | `Disclosure` | Chevron + label, closed by default. The only expander |
| Move through work | `ReviewNav` + `ReviewProgress` | Start review · ‹ › · Decide later |
| Filter a list | `CountFilters` | Counts always for the full list; one selected at a time |
| Show state | `StatusChip` | One chip shape for all 8 states: To decide · Acted · Dismissed · Cleared itself · Superseded · Rule retired · Authorized · Rejected |
| Show evidence | `EvidenceLine` | Fact / Interpretation n% / Missing + text; source on a quieter second line |
| List row | `MatterCard` + `IssueLine` | A matter and its issues |
| Record entry | `RecordRow` | One line; full entry behind a Disclosure; no edit or delete affordance |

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

**Decisions and records**
- [ ] Every confirm writes exactly one Decision Record. A dismissal requires a reason and writes one too. Closing without confirming writes nothing.
- [ ] One decision may resolve several issues on the same matter, but only those the user ticks under *Also resolve*.
- [ ] A condition that clears on its own closes as *Cleared itself*, with no person and no Decision Record, and never counts toward suppression.
- [ ] A *Wrong matter — misresolved* dismissal does not count toward suppression.
- [ ] The Decision Record is append-only. No edit or delete affordance exists anywhere in the UI.

**Panes and accessibility**
- [ ] The Context pane stays audit-only: no inputs, no action buttons.
- [ ] Light and dark both correct, Fluent v9 tokens only. Everything is keyboard-reachable. After a confirm, focus moves to the next issue *(not yet implemented in the prototype)*.

---

## 2. What is NOT binding

| In the prototype | Status |
|---|---|
| `src/model/store.tsx` (reducer), `mockData.ts`, `src/assistant/script.ts`, **Prototype → Scenarios** | Simulations of the evaluator, gate, record writer and Assistant. **Rewrite, don't port** |
| Mock values (matters, firms, amounts, IDs, dates) | Invented |
| v1 layout (*Prototype → Layout → v1*), the five decision hosts, Stage & commit, `FlagItem.tsx` | **Superseded** by v2 review. Kept for comparison only |
| Exact spacing and pixel sizes | Indicative; Fluent tokens govern |
| Field names in `src/model/types.ts` | A **draft** of what the UI needs (§3), not the Dataverse schema. The real schema comes from `/design-to-spec` |

---

## 3. What the UI needs from the data — draft, for `/design-to-spec`

| Entity | Fields the UI reads | Notes |
|---|---|---|
| **`sprk_signal`** | polymorphic **subject** · **matter lookup** (grouping key, always populated) · policy + version · severity · raised / evaluated dates · **status / resolution type** (Open · Acted · Dismissed · ConditionCleared · Superseded · PolicyRetired) · closed by / at · **resolving decision** (nullable) | README findings 4, 5, 10. Part of the deferred `sprk_signal` shape decision (`design.md` §5) |
| Signal **sentence and headline** | clause-tagged segments for both | Findings 1, 14 |
| Signal **evidence** | per item: tier (Fact / Observation / Gap), text, detail, quote, confidence, source + as-of, **the clause it tested** (or none) | Findings 2, 3: clause-keyed witness references |
| **`sprk_policy` / `sprk_policyversion`** | code · **display name** · version · in force from · `messageTemplate` + **`headlineTemplate`** · **`proposedAction`** (required) · suppression (window, max dismissals, re-raise condition) · status (in force / dormant / retired) + dormant reason | Findings 14–16 |
| **Action** definitions | label · **work type** (drives the count cards) · risk tier · parameters (kind, required, options, drafted-by-Assistant) · deterministic effect lines | Count filters; gate preview |
| **`sprk_decisionrecord`** | kind (Authorized / Dismissed / Rejected) · **resolved signal IDs (1..N)** · proposed · because · policy + version · gate tier · decided by + role · outcome · reason · nullable action reference · **fact snapshot** | D-2. Findings 4, 6 |
| Sources | name · mode · last sync · cadence · freshness | Freshness and "Missing" rendering |

---

## 4. Where it lands in production

| Prototype piece | Production home |
|---|---|
| Worklist (list + review) | A new **workspace widget** in SpaarkeAi, registered through `WorkspaceWidgetRegistry` / `registerWorkspaceWidget` the way `registerComposeWidget.ts` does. It sits where the *Daily Briefing* tab sits today (see `notes/daily-briefing-ontology-fit.md`) |
| Kit components (`src/kit/Kit.tsx`) | **Port** to `Spaarke.UI.Components` next to `PaneHeader`, `SprkModal`, `ThreePaneLayout`. Already Fluent v9 + tokens. Replace `useConsole()` with props and callbacks |
| Gate model (`useGate` in `src/decision/Gate.tsx`) | Its *shape* (statement, effects, record preview, validity) is the contract. The values come from the action definition and `ConfirmationPolicyEngine` |
| Context pane matter dossier | A context widget through `ContextWidgetRegistry` / `registerContextWidget`. Audit-only |
| Assistant *why / why not / draft* | Assistant tools that read the evaluation log and the Decision Record. The Assistant proposes; review decides |
| Policy authoring, Rules view | Matter Management model-driven forms. The Console's Rules view is read-only |

**Scope consequence for `design.md`:** success criterion 7 (*"worklist renders from a `sprk_gridconfiguration` row
with zero new UI code"*) does not hold. The production DataGrid has per-cell renderers but no expandable or detail
rows, and review is new UI. Membership can still be a grid-configuration view over open signals. See README finding 9.

---

## 5. Running it

```
cd projects/2026-10-spaarke-console
npm install
npm run dev        # http://localhost:5176
```

- **Prototype → Component kit**: the kit, live.
- **Prototype → Layout**: v2 (contract) or v1 (superseded).
- **Prototype → Scenarios**: a re-evaluation sweep (a flag clears itself), a reply arriving, reset.
- Five-minute walkthrough: README → *Five-minute walkthrough (v2)*.

## 6. After production code exists — the Mode 2 harness

Use `/prototype-harness-setup` to mount the real worklist widget in this repo with mocked Xrm, for fast UAT polish.
Port the seven scenarios in `src/model/mockData.ts` to a seed preset with `/prototype-harness-extend`:
cross-source, threshold, SLA, stale source, suppressed, every closed state, and the sweep. That way the real
component is checked against the same cases this contract was designed on.
