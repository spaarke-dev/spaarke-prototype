# Spaarke Prototype UI System — Developer Guide

> **Audience**: Developers + AI agents working on any Spaarke UI project (Code Pages, shared components, widgets).
> **Last updated**: 2026-06-18
> **System branch**: `feature/uat-harness-framework` (until merged to `main`)

---

## What this system gives you

Sub-second visual iteration on Spaarke UI work, without the master-deploy cycle.

**Before**: every visual change to a widget or Code Page required: build → deploy to spaarkedev1 → wait for Power Apps cache → Ctrl+F5 → check. Round-trip ~30 minutes. This was the bottleneck behind smart-todo-r4 Wave D + Wave E rework loops.

**After**: every visual change to production source triggers Vite HMR in the prototype browser within ~200ms. Master-deploy becomes the FINAL gate, not the iteration loop.

---

## Worked example — iterating on smart-todo-r4 (read this first)

Concrete walkthrough for the most common case: you want to iterate on UI in a project that **already has a production codebase** (widget, Code Page, shared components live in a worktree).

### Setup (one-time per machine)

```powershell
git clone https://github.com/spaarke-dev/spaarke-prototype.git c:/code_files/spaarke-prototype
cd c:/code_files/spaarke-prototype
git checkout feature/uat-harness-framework
cd projects/smart-todo-r4-uat
npm install
```

That's it. `SPAARKE_REPO_ROOT` defaults to `c:/code_files/spaarke-wt-smart-todo-r4` — no env var to set.

### Daily loop — answering the 8 questions every developer asks

| # | Question | Answer for smart-todo-r4 |
|---|---|---|
| 1 | I want to iterate on the To Do app + widget — where do they live? | Both are production source in **your** worktree (`spaarke-wt-smart-todo-r4`). Widget: `src/client/shared/Spaarke.SmartTodo.Components/`. Code Page: `src/solutions/SmartTodo/`. |
| 2 | What's the first step? | `cd c:/code_files/spaarke-prototype/projects/smart-todo-r4-uat && npm run dev` → browser opens at `localhost:5173`. The harness is pre-built (smart-todo-r4 was the framework's first consumer). |
| 3 | New VS Code window? New project folder? | **Window**: optional — a 2nd VS Code at `c:/code_files/spaarke-prototype` only if you want to edit mocks / seed data. **Folder**: NO — `smart-todo-r4-uat/` already exists. (You'd only create a folder for a NEW project, e.g. `matter-form-uat/`.) |
| 4 | Anything to create in the dev project worktree? | **Nothing.** The worktree stays exactly as it is. The harness only VIEWS it via a Vite alias. |
| 5 | Run scripts / setup? | First time: `npm install` inside `smart-todo-r4-uat/`. After that: `npm run dev`. No build, no deploy, no migration. |
| 6 | Which Claude Code session for design prompts? | **The production-worktree session** (this one, `spaarke-wt-smart-todo-r4`). Files get EDITED here; the harness browser just shows the result via HMR. You'd only prompt in the prototype-repo session if you want to change the harness ITSELF (mocks, seed data, mount shell, new alias). |
| 7 | When design is ready, how do I "go to the dev project"? | **Trick question — it's already in the dev project the whole time.** No promote step. Just `git commit` from this worktree and open a PR like normal. |
| 8 | Shared UI components + Fluent — copied? | **No, never copied.** The Vite alias in `_infra/vite.shared-libs.ts` maps every `@spaarke/*` import to your worktree's source. Fluent + React come from the harness's own `node_modules` (one copy, deduped). When you bump Fluent in the worktree, bump it in the harness `package.json` too. |

### Mental model in one diagram

```
┌────────────────────────────────────────────────────────────────────────┐
│  spaarke-wt-smart-todo-r4   ◄── you EDIT here (Claude prompts here)    │
│  ├── src/client/shared/Spaarke.SmartTodo.Components/  (widget)         │
│  ├── src/client/shared/Spaarke.UI.Components/         (shared lib)     │
│  └── src/solutions/SmartTodo/src/SmartTodoApp.tsx     (Code Page)      │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Vite alias (one-way; no copy, no symlink, no npm link)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│  spaarke-prototype/projects/smart-todo-r4-uat   ◄── you VIEW here     │
│  ├── src/main.tsx    installMocks + ReactDOM.render                    │
│  └── src/App.tsx     tab-switches Widget ↔ Code Page                   │
│                                                                        │
│  → npm run dev → localhost:5173                                        │
│  → DevTools console shows mocked Xrm + auth + broadcast logs           │
└────────────────────────────────────────────────────────────────────────┘
```

### What you can iterate on (and what you can't)

**Visual / UX / interaction**: column tints, toolbar layout, button order, Fluent token usage, focus rings, multi-select behaviour, modal layout, drag-drop animations, empty/loading/error states, A11y — all sub-second HMR.

**Cannot iterate here** (master-deploy required): drag-drop **persistence** across browser refresh (mock store is in-memory), BroadcastChannel cross-tab refetch (single-tab harness), real OBO auth refresh, MDA chrome sizing inside the actual Custom Page iframe, Power Apps web-resource caching.

### Worked workflow for "make the Tomorrow column tint warmer"

```
1. In this Claude Code session (production worktree):
   You: "Update the Tomorrow column background tint to a warmer yellow in SmartTodoKanban.styles.ts"
   Claude: [Edits the styles file in spaarke-wt-smart-todo-r4]

2. Your browser at localhost:5173 reloads within ~200ms

3. You eyeball it. Not warm enough? "Make it a touch warmer."
   Loop until happy.

4. Standard git workflow IN THIS WORKTREE:
   git commit + push + PR + merge + master-deploy
   (NOT in the prototype repo — nothing changed there)
```

That's the whole loop. The 30-minute build-deploy-Ctrl-F5 cycle is gone for visual work.

---

## Coverage & limits — what the framework supports today

These are the questions that keep coming up. Read this once and you'll know whether the framework fits your use case.

### Can I prototype a NEW entity (e.g., semantic search Code Page)?

**Yes — one harness per consumer project.** The 6-step ceremony:

```powershell
# 1. Copy the template
cp -r c:/code_files/spaarke-prototype/projects/_templates/prod-component-harness `
      c:/code_files/spaarke-prototype/projects/semantic-search-uat
cd c:/code_files/spaarke-prototype/projects/semantic-search-uat

# 2. Set worktree env var (skip if same as default smart-todo-r4 worktree)
$env:SPAARKE_REPO_ROOT = "c:/code_files/spaarke-wt-semantic-search"

# 3. If your Code Page lives at a new path → add an alias in _infra/vite.shared-libs.ts
#    Example: "@spaarke/semantic-search-app" → "src/solutions/SemanticSearch/src/SemanticSearchApp.tsx"

# 4. If your entity (e.g., sprk_searchindex) isn't seeded → add a factory
#    in _infra/seed/factories/ + register a preset in _infra/seed/index.ts

# 5. Edit src/App.tsx to import + mount the component, src/main.tsx to pick the preset

# 6. npm install && npm run dev
```

This 6-step ceremony is what the proposed `prototype-harness-setup` skill (see `SKILLS-TO-BUILD.md`) automates. Without the skill: ~5 minutes manual; with the skill: ~30 seconds.

### Can I prototype PCF controls?

**Yes — the INNER React component.** Use the `pcfContext.ts` mock (added 2026-06):

```tsx
import { installMocks, makePcfContext, makeDatasetParameter } from "../../../_infra/mocks";
import { createSeed } from "../../../_infra/seed";
import { MyPcfReactComponent } from "@spaarke/my-pcf";

installMocks({ seed: createSeed("my-default") });

const ctx = makePcfContext({
  parameters: {
    gridConfigId: {
      raw: "config-001",
      type: "SingleLine.Text",
      error: false, errorMessage: "", formatted: "config-001",
      attributes: undefined, security: undefined,
    },
  },
});

<MyPcfReactComponent context={ctx} />
```

For **dataset PCFs** (`context.parameters.<name>.dataset`), use `makeDatasetParameter()`:

```tsx
const ctx = makePcfContext({
  parameters: {
    records: makeDatasetParameter({
      entityName: "sprk_todo",
      seedRecords: store.records.sprk_todo,
      columns: [
        { name: "sprk_name", displayName: "Title", dataType: "SingleLine.Text",
          alias: "sprk_name", order: 0, visualSizeFactor: 2, isPrimary: true },
        { name: "sprk_duedate", displayName: "Due", dataType: "DateAndTime.DateAndTime",
          alias: "sprk_duedate", order: 1, visualSizeFactor: 1, isPrimary: false },
      ],
    }),
  },
});
```

**What the PCF mock covers**: `parameters`, `webAPI`, `navigation`, `userSettings`, `factory`, `mode`, `formatting`, `resources`, `client`, `events`. See `_infra/mocks/pcfContext.ts` for the full surface.

**What the PCF mock does NOT cover**: PCF lifecycle (`init` / `updateView` / `getOutputs` / `destroy`) — that's the Power Apps host's job. For lifecycle testing, use Microsoft's built-in `pcf-start` (from `pcf-scripts`) OR deploy to spaarkedev1. The framework's PCF support is for **visual iteration on the React part**, not lifecycle bugs.

### Can I prototype Dataverse main forms?

**No, and that's intentional.** Main forms are **XML-defined**, not code — there's no source to alias or HMR-watch. They're configured in the Power Apps maker form designer.

What you CAN do:
- **Unit-test JS web-resource handlers** (`onLoad`, `onSave`, `onChange`) with Vitest — these are TS/JS modules, not visual prototyping
- **Prototype a Custom Page that REPLACES a main form** — this is actually the canonical Spaarke pattern (SmartTodo Code Page replaces what would otherwise be a sprk_todo main form). Build the Code Page; harness it here.

For pure main-form layout work (field placement, tabs, sections), the only tool is the **Power Apps maker form designer** pointed at a dev environment. The fast loop there is: designer → export → import → refresh (~2-5 min). The prototype repo doesn't replace it.

### Where do I do prototyping work for a brand-new entity?

**Two phases, two locations** — most important workflow rule:

```
┌────────────────────────────────────────────────────────────────┐
│  Phase 1: GREENFIELD (no production code exists yet)           │
│  Where: spaarke-prototype/projects/<your-project>/  (Mode 1)   │
│  What:  Standalone UX experiment with INVENTED mocks           │
│         No alias — nothing imports from /spaarke               │
│  Output: Screenshots + working prototype = visual contract     │
│          for the dev team to implement                         │
└─────────────────────────┬──────────────────────────────────────┘
                          │ Design signed off
                          ▼
     /design-to-spec → /project-pipeline → spaarke-wt-<x>
     Dev team implements production code in the worktree
                          │ First production code lands
                          ▼
┌────────────────────────────────────────────────────────────────┐
│  Phase 2: PRODUCTION ITERATION                                 │
│  Where: spaarke-prototype/projects/<x>-uat/  (Mode 2)          │
│  What:  Aliases real source from spaarke-wt-<x>                │
│         Iterates with HMR; catches chrome/UX issues pre-deploy │
│  Output: PRs against spaarke-wt-<x>; master-deploy when ready  │
└────────────────────────────────────────────────────────────────┘
```

**Worked example — brand-new semantic search**:
1. Now (no production code yet) → `spaarke-prototype/projects/semantic-search/` — design the layout with invented results, faceting, filters; iterate visually; share screenshots
2. Spec it with `/design-to-spec`
3. Implement in `spaarke-wt-semantic-search/` via `/project-pipeline`
4. Wire `spaarke-prototype/projects/semantic-search-uat/` to alias the real source — iterate on visual polish + UAT fixes via HMR
5. Master-deploy when ready

**Never** do prototyping work directly in `/spaarke/projects/` — that's where production-spec docs + task POMLs live. The prototype repo is the visual sandbox; the production worktree is the code source of truth; they cross-reference only via Vite alias.

---

## Interactive UI — wizards, modals, popovers

Spaarke UIs are interactive — wizards, hybrid modals, popovers, command bars, drag-drop, command palettes. **They all work in the harness** because the mocks cover what they need:

| Interactive element | Why it works | Example |
|---|---|---|
| **Dialog / modal** | Pure React + Fluent — no host integration needed | `<SmartTodoModal>`, any FluentUI `<Dialog>` |
| **Multi-step wizard** (e.g., CreateTodoWizard) | Uses `dataService` + `navigationService` which read mocked `window.Xrm.*`. The `authenticatedFetch` resolves to the mock at `_infra/mocks/auth.ts`. | `<CreateTodoWizard>` mounted in `smart-todo-r4-uat/src/App.tsx` — click "+ New" on the Widget tab |
| **Popover / menu** | Pure React + Fluent | Settings popover in widget |
| **Lookup picker** (Xrm dialog) | `Xrm.Navigation.openConfirmDialog` returns `{confirmed: true}` by default; `Xrm.Utility.lookupObjects` is stubbed | Override via `installMocks({ xrm: { ... } })` for specific scenarios |
| **Drag-drop** (@hello-pangea/dnd) | Pure React | SmartTodoKanban drag between columns; persistence calls `webApi.updateRecord` against the in-memory store (resets on browser refresh — see [limitations](#what-the-harness-cannot-test)) |
| **Form submission** | The wizard's final create calls `webApi.createRecord` against the in-memory store. The new record IS persisted in-session and visible via subsequent queries. | After wizard close, the harness calls the widget's `refetch()` so the new item appears in the kanban |

**Worked example — the CreateTodoWizard in smart-todo-r4-uat**:
1. `cd c:/code_files/spaarke-prototype/projects/smart-todo-r4-uat && npm run dev`
2. On the **Widget tab**, click "+ New" → CreateTodoWizard opens
3. Walk through: pick a regarding (or skip), enter title + due date, click Create
4. Wizard closes; widget refetches; new todo appears (likely in Today/Tomorrow bucket depending on due date)
5. Check DevTools console — you'll see the mocked `createRecord` call + the broadcast log

**Production-only paths** (these the harness can't fully simulate):
- BroadcastChannel **cross-tab** refetch (mocked but single-tab only)
- Real `Xrm.Navigation.openForm` (logged, not actually navigated)
- OBO auth refresh during long wizard flows (mock returns identical fake tokens forever)

For final UAT, deploy to spaarkedev1 to validate those.

---

## Seed data — what's available + how to add more

The harness comes seeded so you see realistic content immediately. You don't have to write data to "see the UI" — it's already there when `npm run dev` starts.

### What's seeded today (`smart-todo-default` preset)

| Entity | Records | Spread |
|---|---|---|
| `sprk_todo` | 15 | 5 Today (due in 1-13h), 5 Tomorrow (due in 25-37h), 5 Future (due 3-19 days out); mix of Open / In Progress; first record pinned; priority scores 30-90 |

Realistic legal-domain titles (sample): "Call client re: discovery deadlines", "Review draft motion to dismiss", "File response to interrogatories", "Quarterly conflict check sweep".

See `_infra/seed/factories/sprk_todo.ts` for the source.

### How to add a new entity to the seed

Three files to touch:

**1. Add a factory** at `_infra/seed/factories/sprk_<entity>.ts`:

```typescript
export function makeSprkMatter(overrides = {}): any {
  return {
    sprk_matterid: generateGuid(),
    sprk_name: "Sample Matter",
    sprk_status: "Open",
    sprk_clientname: "Acme Co.",
    sprk_openeddate: new Date().toISOString(),
    ...overrides,
  };
}

export function seedSprkMatters(count = 10): any[] {
  return Array.from({ length: count }, (_, i) =>
    makeSprkMatter({ sprk_name: `Sample Matter ${i + 1}` })
  );
}
```

**2. Add to a preset** at `_infra/seed/presets/<your-project>-default.ts`:

```typescript
import { seedSprkTodos } from "../factories/sprk_todo";
import { seedSprkMatters } from "../factories/sprk_matter";

export function yourProjectDefault() {
  return {
    records: {
      sprk_todo: seedSprkTodos(15),
      sprk_matter: seedSprkMatters(5),
    },
  };
}
```

**3. Register in `_infra/seed/index.ts`** — add a `case` to the `createSeed` switch returning your preset.

### How to override seed data at mount time

For a specific scenario (testing empty state, error state, single-record edge case) — no need to write a new preset. Override in `src/main.tsx`:

```tsx
installMocks({
  seed: {
    records: {
      sprk_todo: [],   // empty state — exercises "No To Dos" zero-state UI
    },
  },
  verbose: true,
});
```

OR for a single high-priority pinned record:

```tsx
import { makeSprkTodo } from "../../../_infra/seed/factories/sprk_todo";

installMocks({
  seed: {
    records: {
      sprk_todo: [
        makeSprkTodo({
          sprk_name: "URGENT: Court filing deadline 5pm",
          sprk_priorityscore: 100,
          sprk_pinned: true,
          sprk_duedate: new Date(Date.now() + 2 * 3600 * 1000).toISOString(),
        }),
      ],
    },
  },
});
```

Hot-reload picks up edits to `src/main.tsx` — no rebuild needed.

### How to mutate seed data live

The mock store IS mutable. Wizards + drag-drop persist to it. Calls visible in DevTools console (with `verbose: true`). On browser refresh, the store re-seeds from the preset — that's the boundary between "harness iteration" and "real persistence" (which requires master-deploy).

---

## Two modes — pick the right one for your work

| Mode | Use when | Where it lives |
|---|---|---|
| **1. Standalone UX experiment** (pre-existing — original prototype purpose) | Designing a NEW UI pattern that doesn't exist in production yet. Mocks are invented; nothing imports from production. | `projects/<your-project>/` — self-contained |
| **2. Production component harness** (NEW — 2026-06) | Iterating on EXISTING production UI (widget, Code Page, shared component). Production source is viewed via Vite alias; mocks fill in for Xrm + auth. | `projects/<your-project>-uat/` — wraps real source |

**Both modes coexist in this same repo. Same `npm run dev`, same Fluent v9 stack. Just different relationships to production code.**

---

## Mode 2 — Production Component Harness (the new piece)

### Mental model

```
┌────────────────────────────────────────────────────────────────────┐
│  Production worktree (c:\code_files\spaarke-wt-<project>\)         │
│  ├── src/client/shared/Spaarke.X.Components/src/...  ◄── EDIT HERE │
│  ├── src/solutions/X/src/...                                       │
│  └── package.json, vite.config.ts, etc.                            │
└──────────────────────────┬─────────────────────────────────────────┘
                           │  Vite alias (one-way, source-pointed)
                           │  No copy, no symlink, no npm link
                           ▼
┌────────────────────────────────────────────────────────────────────┐
│  Prototype repo (c:\code_files\spaarke-prototype\)                 │
│  ├── _infra/                            (shared mocks + seed)      │
│  │   ├── mocks/xrm.ts                   (Xrm.WebApi + Nav + ...)   │
│  │   ├── mocks/auth.ts                  (@spaarke/auth stubs)      │
│  │   ├── mocks/broadcast.ts             (BroadcastChannel logger)  │
│  │   ├── seed/factories/sprk_*.ts       (per-entity factories)     │
│  │   ├── seed/presets/*.ts              (named scenarios)          │
│  │   └── vite.shared-libs.ts            (@spaarke/* alias map)     │
│  └── projects/<your-project>-uat/                                  │
│      ├── package.json (own node_modules)                           │
│      ├── vite.config.ts (imports _infra/vite.shared-libs)          │
│      ├── src/main.tsx (installMocks + ReactDOM.render)             │
│      └── src/App.tsx (imports + mounts production component)       │
│                                                                    │
│  → npm run dev → localhost:5173 → component renders with mocks     │
└────────────────────────────────────────────────────────────────────┘
```

**Key insight**: the harness directory contains NO copy of production code. Only the mount shell + mocks. When you edit production source, the harness re-renders via HMR because Vite watches the aliased files.

### 5-minute setup for a new project

```bash
# 1. Clone the prototype repo (one-time per machine)
git clone https://github.com/spaarke-dev/spaarke-prototype.git c:/code_files/spaarke-prototype

# 2. Check out the framework branch (until merged to main)
cd c:/code_files/spaarke-prototype
git checkout feature/uat-harness-framework

# 3. Copy the harness template + rename
cp -r projects/_templates/prod-component-harness projects/<your-project>-uat
cd projects/<your-project>-uat

# 4. Tell vite where your production worktree lives (PowerShell)
$env:SPAARKE_REPO_ROOT = "c:/code_files/spaarke-wt-<your-project>"

# 5. Install deps + run
npm install
npm run dev   # opens http://localhost:5173
```

You now have a working harness. The template's `App.tsx` shows a placeholder; edit it to import + mount your real production component.

### Customizing the harness for your component

Two files to edit, both in `projects/<your-project>-uat/src/`:

**`src/App.tsx`** — mount your production component:

```tsx
import { YourWidget } from "@spaarke/your-package";

export function App(): React.ReactElement {
  const webApi = (window as any).Xrm.WebApi;  // installed by main.tsx
  return (
    <YourWidget
      webApi={webApi}
      userId="00000000-0000-0000-0000-000000000001"
      onAddRecord={() => console.log("onAddRecord")}
      onOpenRecord={(id) => console.log("onOpenRecord", id)}
    />
  );
}
```

**`src/main.tsx`** — pick or define a seed preset:

```tsx
import { installMocks } from "../../../_infra/mocks";
import { createSeed } from "../../../_infra/seed";

installMocks({
  seed: createSeed("smart-todo-default"),  // or your own preset
  verbose: true,                            // console-logs every Xrm/auth call
  broadcast: true,                          // wraps BroadcastChannel with logger
});
```

That's it. Save → browser auto-reloads.

### Adding a seed preset for your project

If your entity isn't covered by an existing factory:

**1. Add the factory** at `_infra/seed/factories/sprk_<your-entity>.ts`:

```typescript
export function makeSprkYourEntity(overrides = {}): any {
  return {
    sprk_yourentityid: generateGuid(),
    sprk_name: "Default name",
    statecode: 0,
    // ... real schema fields with sane defaults
    ...overrides,
  };
}

export function seedSprkYourEntities(count = 10): any[] {
  return Array.from({ length: count }, (_, i) =>
    makeSprkYourEntity({ sprk_name: `Sample ${i + 1}` })
  );
}
```

**2. Add a preset** at `_infra/seed/presets/<your-project>-default.ts`:

```typescript
import { seedSprkYourEntities } from "../factories/sprk_yourentity";

export function yourProjectDefault() {
  return {
    records: {
      sprk_yourentity: seedSprkYourEntities(10),
    },
  };
}
```

**3. Register in `_infra/seed/index.ts`** — add case to the `createSeed` switch.

Any future harness can now `createSeed('your-project-default')`.

### What's mocked

| API | Mock provides | Limitations |
|---|---|---|
| `Xrm.WebApi.retrieveMultipleRecords` | Filters via OData `$filter` mini-parser (eq, ne, lt, gt, le, ge, and, or); supports `$top`, `$orderby`, `$select` | Doesn't handle `contains`, `startswith`, lambdas — falls through with console.warn |
| `Xrm.WebApi.retrieveRecord` / `createRecord` / `updateRecord` / `deleteRecord` | Full CRUD against in-memory store; assigns GUID on create; updates modifiedon | Server-side business rules / plugins not run |
| `Xrm.Navigation.navigateTo` / `openForm` / `openConfirmDialog` / `openAlertDialog` / `openErrorDialog` | Logs to console; openConfirmDialog defaults to confirmed=true | Doesn't actually navigate; you're still in localhost:5173 |
| `Xrm.Utility.getGlobalContext` | Returns fake clientUrl, userId, organizationId | Hard-coded GUIDs; override via `installMocks({ xrm: { userId: '...' } })` |
| `Xrm.Page.data.entity.getIsDirty` / `setFormNotification` etc. | Stubbed (returns false / no-op) | Real form lifecycle not simulated |
| `@spaarke/auth` (`authenticatedFetch`, `useAuth`, `initAuth`, `resolveRuntimeConfig`) | All return predictable success; per-URL route handlers settable via `installMocks({ auth: { routes: {...} } })` | No real token / OBO / refresh |
| `BroadcastChannel` | Wraps native browser API + adds dev logging when `installMocks({ broadcast: true })` | Same-window only (single tab); real cross-tab needs deployed bits |

### What the harness CANNOT test

| Behaviour | Why | Where to test it |
|---|---|---|
| Real Dataverse schema validation (required fields, business rules, plugins) | Mock store accepts anything | spaarkedev1 after deploy |
| Drag-drop persistence across reloads | Mock store resets on browser refresh | spaarkedev1 after deploy |
| BroadcastChannel cross-tab communication | Single-tab harness | spaarkedev1 with two browser tabs |
| Auth refresh / OBO flow | Mock returns predictable tokens | spaarkedev1 with real MSAL |
| MDA chrome sizing (the widget inside a real Custom Page wrapper) | Custom Page iframe sizing not replicated | spaarkedev1 in the actual workspace |
| Power Apps web-resource caching | Different cache rules | spaarkedev1 with Ctrl+F5 + cache-bust |

**Master-deploy is still required for final UAT.** The harness catches ~80% of visual/UX issues; deploy catches the ~20% integration issues.

---

## Mode 1 — Standalone UX experiment (unchanged)

For greenfield design work (no production code exists yet):

```bash
cd c:/code_files/spaarke-prototype
git checkout main && git pull
git checkout -b experiment/<your-project>
mkdir -p projects/<your-project>/src
# Copy from a recent example like projects/2026-05-matter-form-redesign/
# Build standalone with invented mock data; reference _templates/experiment-*-template.tsx
npm run dev   # runs from prototype root; routes to your project via React Router or your own mount
```

These projects produce screenshots + working prototypes that serve as **visual contracts** for the AI agents who implement the production version later. Nothing flows back into the prototype from production.

---

## Daily workflow during implementation

### You're working on a UI feature in spaarke-wt-X

```
1. Have TWO terminals open:
   • Terminal 1: cd c:/code_files/spaarke-wt-X — your normal git workspace
   • Terminal 2: cd c:/code_files/spaarke-prototype/projects/X-uat — `npm run dev` running

2. Have your IDE open at the production worktree (spaarke-wt-X)
   • Edit files normally — Save triggers HMR in the prototype browser

3. Have ONE browser tab open at localhost:5173 (the harness)
   • Browser DevTools open to Console — verbose Xrm/auth/broadcast logs visible

4. Iterate visually:
   • Edit → save → see in browser (<1 sec)
   • Try edge cases by editing seed data in _infra/seed/factories/
   • Reload browser if you want a fresh seed run

5. When happy:
   • Standard git commit + push from spaarke-wt-X (NOT from prototype)
   • PR → merge → master-deploy → integration UAT on spaarkedev1
```

### Pre-PR sanity checklist (with harness)

Before opening a PR with chrome/UX changes, the harness gives you fast checks for:
- Component renders without errors (console clean of Xrm-mock warnings)
- Empty state, loading state, error state all visually correct
- All seed scenarios you care about (`createSeed('preset-a')`, `'preset-b')`, etc.)
- Responsive behaviour at narrow + wide viewports
- A11y: tab order, focus rings, ARIA labels visible in DevTools accessibility tree

These checks usually catch the things that drove the multi-round UAT loops in past projects.

---

## AI-agent workflow (per `claude.md` convention in prototype repo)

When an AI agent is asked to "iterate on widget X" or "fix UAT issue Y in app Z":

1. **Check if a harness exists**: look for `projects/<project>-uat/` in spaarke-prototype repo
2. **If absent**: copy `projects/_templates/prod-component-harness/` + rename; configure the alias env var; install + run
3. **Edit production source IN the production worktree** — agents have write access to `c:\code_files\spaarke-wt-*`; HMR reloads the harness
4. **Never** put production code in the harness (only mocks, seed data, mount shell)
5. **Standard git workflow**: changes commit/PR/deploy from the PRODUCTION worktree

Agents with `--chrome` integration can drive the harness browser to verify visual state before reporting "done" — converts the existing `<ui-tests>` POML block from "describe what should happen" to "verify it happened".

---

## Boundaries — what NOT to do

| ❌ Don't | Why |
|---|---|
| Copy production component source files INTO the harness | They live in the worktree; the alias views them. Duplication = drift. |
| Write project-specific mocks inside `projects/<project>-uat/src/` | They belong in `_infra/seed/factories/` so other harnesses reuse them |
| Use a different build system (Webpack, Parcel, etc.) | The framework's Vite alias config is the bridge — different bundlers won't work |
| Make production code conditional on `process.env.NODE_ENV === 'development'` to add mock paths | Mocks live in prototype repo, period. Production code stays clean. |
| `git commit` production component code from the prototype repo | Production code lives in the production worktree; commit there |
| Skip the master-deploy integration UAT round | The harness can't replicate everything; deploy is the final gate |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Cannot find module '@spaarke/X'` at startup | The alias in `_infra/vite.shared-libs.ts` doesn't map this package. Add an entry. |
| Component imports `Xrm` and crashes on render | `installMocks()` didn't run. Check `src/main.tsx` calls it BEFORE `ReactDOM.render`. |
| Component queries an entity that's not in the seed → empty list everywhere | Add an entity factory in `_infra/seed/factories/` + extend your preset |
| Vite watches the worktree files but HMR doesn't fire | Vite plugin-react `include` paths in `vite.config.ts` need to cover the worktree dir. Check `_infra/vite.shared-libs.ts`'s `transpileSharedLibPaths` array. |
| Two copies of React error / hooks not working | Check `vite.config.ts` `resolve.dedupe` array. Should include `react`, `react-dom`, `@fluentui/react-components`, `@hello-pangea/dnd`. Use `sharedLibsDedup` from `_infra/vite.shared-libs.ts`. |
| Build works but `npm run dev` shows blank page | Check browser console. Mocks fail silently if installed AFTER React render. Look for `getXrm() returned null` errors. |
| Seed data shows up but mock OData filter rejects everything | The `parseODataFilter` in `_infra/mocks/xrm.ts` falls through with `console.warn` on unsupported syntax. Look for warnings; extend the parser if needed. |

---

## Reference paths

| Path | Purpose |
|---|---|
| `c:/code_files/spaarke-prototype/` | Prototype repo root |
| `c:/code_files/spaarke-prototype/_infra/` | Shared mocks, seed, vite alias |
| `c:/code_files/spaarke-prototype/projects/_templates/prod-component-harness/` | Copy-able harness template |
| `c:/code_files/spaarke-prototype/projects/_framework-setup-2026-06/README.md` | Framework design + PH-01..PH-07 task list |
| `c:/code_files/spaarke-prototype/projects/smart-todo-r4-uat/` | First consumer (validates the framework) |
| `c:/code_files/spaarke-prototype/claude.md` | AI convention for harness usage |
| `c:/code_files/spaarke-wt-<project>/src/...` | Production source (edit here; harness views via alias) |

---

## Skills to build (recommended — see `tools-to-build.md`)

The framework benefits from at least one skill to automate the setup ceremony:

| Skill | Effort | Saves | Priority |
|---|---|---|---|
| `prototype-harness-setup` | ~4 hr | The 5-minute manual copy + rename + env-var + npm install + dev-server ceremony each time a new project needs a harness | HIGH |
| `prototype-harness-extend` | ~2 hr | Adding a new seed factory or preset for a new entity — boilerplate is identical each time | MEDIUM |
| `prototype-experiment-init` (Mode 1) | ~2 hr | Starting a new standalone UX experiment from a template | LOW (existing manual process works) |

See dedicated section below for the skill design.
