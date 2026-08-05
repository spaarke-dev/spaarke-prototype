# Prod Component Harness — template

> **Template for: prototype harnesses that mount real Spaarke production components for visual UAT iteration.**
> See [`../../_framework-setup-2026-06/README.md`](../../_framework-setup-2026-06/README.md) for the full framework overview.

## Use this template — start a new harness in 5 minutes

1. Copy this directory to `projects/<your-project>-uat/`:
   ```bash
   cd c:/code_files/spaarke-prototype
   cp -r projects/_templates/prod-component-harness projects/my-project-uat
   ```
2. Edit `projects/<your-project>-uat/package.json` → set `name` field
3. Edit `projects/<your-project>-uat/src/App.tsx` → import + mount your production component
4. Edit `projects/<your-project>-uat/src/main.tsx` → `createSeed('your-preset')` or add a new preset in `_infra/seed/presets/`
5. Install + run:
   ```bash
   cd projects/<your-project>-uat
   npm install
   npm run dev
   # → http://localhost:5173 with your component + mock data, hot-reload on production source edits
   ```

## What's installed for you (by `src/main.tsx`)

- `window.Xrm` (full WebApi + Navigation + Utility + Page surface) — see `_infra/mocks/xrm.ts`
- `@spaarke/auth` exports (`authenticatedFetch`, `useAuth`, `initAuth`, `resolveRuntimeConfig`) — see `_infra/mocks/auth.ts`
- `BroadcastChannel` dev logger — see `_infra/mocks/broadcast.ts`
- Seed data injected into Xrm.WebApi store via `createSeed('preset-name')`
- Vite aliases for all `@spaarke/*` packages (resolve to production worktree sources) — see `_infra/vite.shared-libs.ts`

## What you'll edit (just two files for most cases)

- `src/App.tsx` — import + mount your production component
- `src/main.tsx` — pick or define a seed preset

## What you should NOT do

- ❌ Don't copy production component source files INTO the harness — they live in the production worktree and are aliased in. Edit the originals.
- ❌ Don't write mocks for new entities inside `src/` — add factories to `_infra/seed/factories/` so other harnesses can reuse them.
- ❌ Don't introduce a different build path / framework. This is Vite + React + Fluent v9 by convention.

## Switching which worktree the harness points at

Default is `c:/code_files/spaarke-wt-smart-todo-r4`. To point at a different worktree (or the main `c:/code_files/spaarke` repo):

```powershell
# PowerShell
$env:SPAARKE_REPO_ROOT = "c:/code_files/spaarke"
npm run dev
```

```bash
# bash
SPAARKE_REPO_ROOT=c:/code_files/spaarke npm run dev
```

## After visual iteration is done

Changes you made to production component source are ALREADY in the production worktree (the harness viewed them via alias; it never copied them). Standard PR workflow:

```bash
cd c:/code_files/spaarke-wt-<your-project>
git status                        # see what you edited
git add <files>
git commit -m "feat: ..."
git push
gh pr create ...
```

The harness directory itself doesn't need a commit unless you changed the seed preset or App.tsx mounting configuration.
