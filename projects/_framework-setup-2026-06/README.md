# UAT Harness Framework — 2026-06

> **Purpose**: Make it possible to run real Spaarke production components (widgets + Code Pages) inside the spaarke-prototype sandbox with sub-second hot-reload iteration — without ever building or deploying.
> **Driver**: post-Wave-E retro on smart-todo-r4 surfaced the cost of using master-only-deploy as the visual-iteration loop (~30 min per Ctrl+F5 cycle).
> **Branch**: `feature/uat-harness-framework`

## What this framework provides

```
spaarke-prototype/
├── _infra/                          ← shared mocks + seed data + alias config
│   ├── mocks/
│   │   ├── xrm.ts                   ← Xrm.WebApi + Navigation + Utility + Page
│   │   ├── auth.ts                  ← @spaarke/auth stubs (authenticatedFetch, useAuth)
│   │   ├── broadcast.ts             ← BroadcastChannel dev wrapper (logs events)
│   │   └── index.ts                 ← installMocks(seed?) one-call setup
│   ├── seed/
│   │   ├── factories/sprk_*.ts      ← per-entity factories (faker-style)
│   │   ├── presets/*.ts             ← named scenarios ("smart-todo-default", etc.)
│   │   └── index.ts                 ← createSeed(presetName)
│   └── vite.shared-libs.ts          ← Vite alias map for all @spaarke/* packages
│                                       (points to spaarke-wt-* worktrees or
│                                       a configurable SPAARKE_REPO_ROOT)
└── projects/
    ├── _templates/prod-component-harness/  ← copy-able template
    │   ├── package.json
    │   ├── vite.config.ts                  (imports _infra/vite.shared-libs)
    │   ├── tsconfig.json
    │   ├── index.html
    │   ├── README.md
    │   └── src/
    │       ├── main.tsx                    (installs mocks; mounts App)
    │       └── App.tsx                     (template: mounts a single component
    │                                        with placeholder; user swaps in real one)
    └── smart-todo-r4-uat/                  ← first consumer (proves the pattern)
        └── (copy of template, seeded with sprk_todo data, mounts widget + app)
```

## How a developer uses it

```bash
# Bring up the harness for whatever component you're iterating on
cd c:/code_files/spaarke-prototype
git checkout main
git pull
git checkout -b harness/{your-project}
cp -r projects/_templates/prod-component-harness projects/{your-project}-uat
cd projects/{your-project}-uat
# Edit src/App.tsx to import + mount your production component
# Edit src/main.tsx to install mocks with your seed preset
npm install
npm run dev
# → localhost:5173 with your component mounted, hot-reload on production source edits
```

## How an AI agent uses it (per claude.md convention)

- Look for `projects/{project}-uat/` directory in spaarke-prototype
- If absent: copy `_templates/prod-component-harness/` and rename
- Edit production component sources in their REAL worktree (e.g. `c:\code_files\spaarke-wt-*\src\client\shared\...`); the harness sees the changes via the Vite alias
- Never put production code in the harness

## Tasks in this framework setup

| ID | Status | Description | Effort |
|---|---|---|---|
| PH-01 | 🔄 | `_infra/mocks/xrm.ts` — Xrm.WebApi + Navigation + Utility + Page mocks | 3-4 hr |
| PH-02 | 🔲 | `_infra/mocks/auth.ts` + `broadcast.ts` — @spaarke/auth stub + BroadcastChannel dev wrapper | 2 hr |
| PH-03 | 🔲 | `_infra/seed/` — entity factories + named presets (start: sprk_todo) | 3 hr |
| PH-04 | 🔲 | `_infra/vite.shared-libs.ts` — alias map for @spaarke/* | 1 hr |
| PH-05 | 🔲 | `projects/_templates/prod-component-harness/` template | 2 hr |
| PH-06 | 🔲 | `claude.md` + README "Production Component Harnesses" section | 1-2 hr |
| PH-07 | 🔲 | `projects/smart-todo-r4-uat/` — first consumer (validates framework + immediate R4 value) | 1-2 hr |

**Total**: ~12-16 hr = ~1.5-2 days

## Project-process insertion (where this fits)

```
design-to-spec       →  spec.md
/project-pipeline    →  POMLs + branch
   ◆ NEW STEP (~30 min): copy _templates/prod-component-harness/
                          → projects/{project}-uat/ in spaarke-prototype
                          → npm run dev
task-execute         →  code in production worktree
                          ◆ Harness HMR-reloads on every save
                          ◆ Visual iteration happens here, not on deployed bits
pre-deploy review    →  walk through harness; catch chrome/UX issues
master-deploy        →  spaarkedev1 (integration UAT only)
integration UAT      →  real Xrm, Dataverse, auth, Power Apps chrome
merge-to-master      →  release
```

## Boundaries — what the harness does NOT replace

| Still needed | Why |
|---|---|
| Real master-deploy | Tests actual Xrm.WebApi writes, Dataverse schema constraints, auth scopes, Power Apps chrome sizing |
| Integration UAT | Drag-drop column-mutation persistence, BroadcastChannel cross-tab, auth token refresh, MDA-specific behaviors |
| Automated UI tests (R4-093 pattern) | The harness is for human review; automated UI tests still run against deployed bits (or via Playwright against the harness as future enhancement) |

The harness catches the ~80% of visual/UX issues at ~0 cycle cost; deploy catches the remaining ~20% of integration issues. **We stop using deploy as the visual-iteration loop.**
