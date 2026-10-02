# Current Task State — Spaarke Console prototype (2026-10)

> **Last Updated**: 2026-10-02 (checkpoint before `/compact`, corrected after the ontology project's `design.md` rev 4;
> the next session continues refining with the owner)
> **Recovery**: read **Quick Recovery**, then [`HANDOFF.md`](HANDOFF.md) (the UI contract), then
> [`README.md`](README.md) (the design log: v2 section first, then findings 1–17).

---

## Quick Recovery (READ THIS FIRST)

| Field | Value |
|---|---|
| **What** | Mode 1 UX prototype of the **Spaarke Console** (Assistant · Workspace · Context) for the ontology platform: worklist of rule-raised issues, review-and-decide process, Decision Record |
| **Phase** | Design iteration. **v2.1** is the candidate UI contract; **owner review round 2 pending** |
| **Work here** | **`c:\code_files\spaarke-prototype-wt-spaarke-console\projects\2026-10-spaarke-console`** — a git worktree |
| **Branch** | `feature/2026-10-spaarke-console` (from `origin/main`), pushed to `github.com/spaarke-dev/spaarke-prototype`. Prototype content commit **`b4af4e1`** (the commit `HANDOFF.md` pins) |
| **Run** | `npm install` (done in the worktree) → `npm run dev` → http://localhost:5176 |
| **Verify** | `npm run build` (clean) · `node scripts/walk-v2.cjs` (14 steps) · `node scripts/walk-filters.cjs` (7 steps). Last run: all pass, **0 console errors** |
| **Status** | In progress, no blockers |
| **Next action** | Ask the owner for round-2 feedback on v2.1, then refine. Candidate pieces are in **Open items** below |

### ⚠️ Things that will bite a fresh session

1. **Two copies exist; edit only the worktree.** The main checkout `c:\code_files\spaarke-prototype\` still holds an
   **untracked, stale duplicate** at `projects/2026-10-spaarke-console`. It was the original working copy, has its own
   `node_modules`, and the owner had `HANDOFF.md` open from it. Delete it once the owner OKs.
   - The main checkout is on `feature/uat-harness-framework` with **158 unrelated dirty files** and **one unpushed commit
     that is not ours** (`a53832a`, spe-admin harness). **Never push that branch** on this project's behalf.
2. **This branch was created tracking `origin/main`.** The first push used `git push -u origin feature/2026-10-spaarke-console`.
   Before any later push, check `git status -sb` shows `...origin/feature/2026-10-spaarke-console`, never `origin/main`.
3. **Vite's watcher on Windows can miss edits made by scripts** (Python patch files). If the browser shows stale
   behaviour, `curl` the module (`/src/...`) to confirm, then restart the server with `npx vite --port 5176 --force`.
   **Stopping a background `npx vite` task orphans the child `node` process on port 5176.** Find it with
   `Get-NetTCPConnection -LocalPort 5176` and stop that PID (check its command line first).
4. **Griffel type errors:** CSS shorthands (`padding`, `margin`, `border*`, `borderStyle`, `all`) are rejected; use
   `shorthands.*`. Join class names with `mergeClasses`, never string concatenation (a console warning otherwise).
5. **Heredocs with mixed quotes broke in Git Bash.** For multi-replacement edits, write a Python patch script to the
   scratchpad and run it, or use the Edit tool.
6. **Nested radio groups.** Fields inside the chosen outcome card (e.g. dismissal reasons) are radios inside the
   outcome `RadioGroup`. `OutcomeGroup` ignores change values that aren't outcomes and stops propagation from the card
   body. Keep both guards; without them, choosing a reason crashes review.
7. **Playwright is not installed here.** The walkthrough scripts `require` it from
   `C:/code_files/spaarke-wt-email-communication-intelligence-r2/node_modules/playwright` (override with
   `PLAYWRIGHT_PATH`) and drive real Chrome (`channel: "chrome"`). Fluent's *alert* dialogs have role `alertdialog`,
   not `dialog`.
8. **Fixed "now"**: the mock clock is **Thu 1 Oct 2026 09:12** (`NOW` in `mockData.ts`). Date-only strings are parsed as
   local time (`format.ts`); don't undo that, or 22 Sep displays as 21 Sep.

---

## What exists

| Version | What it is | How to see it |
|---|---|---|
| **v2.1 (default, contract)** | Calm matter-card list · **count filter cards** split by *what has to be done* (Ask outside counsel / Approve or rebudget / Chase a reply) · **review process**: 1 What was found → 2 Your decision (outcome cards) → 3 Confirm (DecisionBar), auto-advance · progressive disclosure (*How this was determined*, record preview) · **component kit** with live page | Default layout · **Prototype → Component kit** |
| v1 (superseded) | Detailed rows, *Why this fired*, five decision hosts (Adaptive / Dialog / Side panel / Inline / Stage & commit), groupings by matter / flag / communication | **Prototype → Layout → v1** |

**Docs:** `HANDOFF.md` (UI contract: binding vs not, data needs, production landing, acceptance criteria) ·
`README.md` (hypotheses, D-3 recommendation, findings 1–17, v2 / v2.1 sections, walkthroughs) · `screenshots/v1`, `screenshots/v2`.

**Code map:** `src/kit/Kit.tsx` (the kit) · `src/kit/KitView.tsx` (kit page) · `src/review/ReviewView.tsx` (review) ·
`src/workspace/WorklistV2.tsx` (v2 list) · `src/decision/Gate.tsx` (`useGate`: statement, effects, record preview,
validity; shared by v1 and v2) · `src/model/store.tsx` (reducer: commit, reject, dismiss and suppression, review
open / move / advance, view filter, sweep, reply, lift suppression) · `src/model/mockData.ts` (all seed data, action
catalog with `workType`, `WORK_TYPES`) · `src/model/derive.ts` (rank, grouping, action rate, `unmappedClaims`,
`workTypeOf`, `isOverdue`).

**The ontology project has absorbed this prototype** — `design.md` **rev 4** (commit `963ed0774` in
`c:\code_files\spaarke-wt-spaarke-ontology-platform-r1`, branch `docs/ontology-platform-phase0`):
- It names this prototype **"the UI/UX contract for this project"** (header + §11): treat the **kit as settled**,
  the **row copy as draft**, until round 2 signs off.
- **D-3 settled** (reads signals, groups by matter; polymorphic subject + matter lookup). **Criterion 7 reconciled**
  (finding 9). **D-2** now carries findings 4 and BR-1 (nullable decision reference; 1:N decision → flags).
- `notes/daily-briefing-ontology-fit.md` (written in this session) is **accepted and committed**; its six proposals are
  scheduled as **BR-1..BR-6** in `design.md` §8.0b (BR-4: replace the Briefing tab once Decide **and** Do lanes exist;
  BR-5: each lane its own count filters).
- ⚠️ **Its pointer uses the stale path** `c:\code_files\spaarke-prototype\projects\2026-10-spaarke-console\` (the
  untracked duplicate, gotcha 1). It should cite **`HANDOFF.md` on branch `feature/2026-10-spaarke-console` at
  `b4af4e1`** (github.com/spaarke-dev/spaarke-prototype). That edit belongs to the ontology project; raise it with the
  owner, don't make it from here. **Do not delete the duplicate until that pointer is fixed.**

---

## Owner direction so far (2026-10-01)

1. Brief: Console UI on the three-pane layout; start from Daily Briefing but don't be bound by it; **show how users
   enter decisions and act**. Fluent v9 only, light and dark.
2. Round 1 feedback on v1: *too many words and buttons; the review/resolution process isn't clear; streamline but
   keep details reachable; are there reusable components with the same shape for the same actions?* → **v2**: one
   review process, calm list, progressive disclosure, closed kit.
3. Graphics: the *why-it-fired* timeline graphic was **not wanted**. Instead, **Daily-Briefing-style count cards
   used as filters** → **v2.1**. Cards split the list by what has to be done; a filter only narrows the view;
   filters are not remembered.
4. Asked whether Daily Briefing items (tasks, To Dos, matters, projects) belong in the worklist → answered **yes, as
   Decide / Do / Know lanes**. The ontology note was **accepted** (BR-1..BR-6, `design.md` rev 4). **Building the Do
   lane in this prototype has been offered but not explicitly approved** — though it now matches BR-2 and BR-5.
5. Commit, push, checkpoint (this file). Continue refining in a fresh session.

---

## Open items — candidates for the next session (none approved yet unless stated)

| Item | Notes |
|---|---|
| **Owner round-2 review of v2.1** | First thing to ask for |
| **Do lane** (Daily Briefing tasks) | Tasks / To Dos / work assignments via a Temporal rule; own count cards (*Overdue tasks*, *Due this week*); same review and outcome cards; resolution recorded on the task, no Decision Record (**BR-1**). First rules per **BR-2**: overdue task · due within 3 days · work assignment past response date. Lane order per **BR-5** |
| Know-lane promotion demo | *New matter with no budget after 5 days* → a Decide item (**BR-6**) |
| Focus after confirm in review | An acceptance criterion in `HANDOFF.md`, **not implemented** (`ReviewItem` remounts and focus is lost) |
| `design.md` prototype pointer | **Done by the ontology project in rev 4**, except the path (stale duplicate, see *What exists*). Ask the owner to repoint it to `HANDOFF.md` @ `b4af4e1` |
| PR to `main` for this branch | Not requested |
| Delete the stale duplicate in the main checkout | Needs the owner's OK, and only **after** `design.md`'s pointer is repointed (gotcha 1) |
| Shareable review page (artifact) with screenshots | Offered, not taken up |
| `walk-v1` script | Not saved. The default layout is now v2; a v1 walkthrough would switch layout first |
