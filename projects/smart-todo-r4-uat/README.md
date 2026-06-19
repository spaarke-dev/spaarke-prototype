# Smart To Do R4 — UAT Harness

> **Purpose**: Sub-second visual UAT iteration on the SmartTodoWidget (and eventually the SmartTodoApp Code Page) from the smart-todo-r4 project, without the master-deploy cycle.
> **First consumer of the prod-component-harness framework.** See [`../_framework-setup-2026-06/README.md`](../_framework-setup-2026-06/README.md) for the full framework design.

## Quick start

```bash
cd c:/code_files/spaarke-prototype/projects/smart-todo-r4-uat
npm install
npm run dev
# → http://localhost:5173
```

The widget renders with 15 mock todos spread across Today/Tomorrow/Future buckets.

## What you can iterate on

- **Production widget source**: `c:\code_files\spaarke-wt-smart-todo-r4\src\client\shared\Spaarke.SmartTodo.Components\src\widgets\SmartTodoWidget\` — edit anything there, browser HMR updates instantly
- **Hoisted Kanban + KanbanCard** (R4-102): `src\client\shared\Spaarke.SmartTodo.Components\src\components\{SmartTodoKanban,KanbanCard}\` in the worktree
- **useKanbanColumns hook** (R4-101, label generation + bucketing): `src\client\shared\Spaarke.SmartTodo.Components\src\hooks\useKanbanColumns.ts`
- **Widget seed data**: edit `_infra/seed/factories/sprk_todo.ts` in the prototype repo (titles, due-date spread, status mix)

## What's NOT yet wired

- **SmartTodoApp Code Page** — not yet mounted in this harness. To add: import `@/path/to/SmartTodoApp` via a new shared-libs alias entry pointing at `src/solutions/SmartTodo/src/SmartTodoApp.tsx`. The App has its own ContextProvider tree + initAuth call which the auth mock handles via `_infra/mocks/auth.ts`.
- **Cross-frame modal** (R4-040) — the modal uses iframe + postMessage; in the harness it would just open a fake panel (or be deferred entirely).
- **Drag-drop persistence verification** — the mock's `updateRecord` updates the in-memory store; reload resets. For full drag-persistence testing, deploy to spaarkedev1.

## What you see in the console

The harness installs all mocks in verbose mode. Every Xrm.WebApi call, `authenticatedFetch`, and BroadcastChannel `postMessage` is logged. Useful for:
- Confirming the widget queries the right OData filters
- Seeing what data shape `createRecord` would produce for QuickAdd
- Tracing pin / drag-drop column updates

## Workflow

1. Notice a visual issue (column spacing too wide, wrong color shade, label cut off, etc.)
2. Edit the widget source in the smart-todo-r4 worktree (your normal IDE)
3. Save → browser refreshes instantly
4. Repeat until visually right
5. Commit + push from the smart-todo-r4 worktree (the harness directory itself doesn't need a commit)
6. PR / merge / master-deploy = final integration UAT only (catches Xrm + drag-persist + auth issues the harness can't)

## Extending the seed data

Need a specific scenario (e.g., "what if there's a 0-todos empty state" or "what if all 15 are Today")? Two ways:

### Quick (one-off): edit main.tsx

```typescript
// projects/smart-todo-r4-uat/src/main.tsx
import { seedSprkTodos, makeSprkTodo } from "../../../_infra/seed";

const customSeed = {
  records: {
    sprk_todo: [
      makeSprkTodo({ sprk_name: "Pinned hero todo", sprk_pinned: true }),
      ...seedSprkTodos(5),
    ],
  },
};
installMocks({ seed: customSeed, verbose: true, broadcast: true });
```

### Reusable (worth keeping): add a preset

1. Create `_infra/seed/presets/smart-todo-empty.ts` (or any name)
2. Add it to the `createSeed` switch in `_infra/seed/index.ts`
3. Use it: `installMocks({ seed: createSeed('smart-todo-empty'), ... })`
