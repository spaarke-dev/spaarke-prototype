# Skills to build for the Prototype UI System

> **Decision needed**: which of these skills to build, in what order. Recommendation: build `prototype-harness-setup` first.

## Why skills (vs. just docs)

The manual harness setup is **~5 minutes** end-to-end, but contains 7 distinct ceremonial steps (copy template → rename → edit package.json → set env var → `npm install` → edit `App.tsx` → edit `main.tsx`). Each step is a place where a developer (or AI agent) can drift from convention. A skill captures the convention as code + automates the boilerplate.

Spaarke already has a similar pattern: `task-execute`, `project-pipeline`, `dataverse-deploy` skills wrap multi-step ceremonies. The prototype work fits the same pattern.

## Proposed skills (3 candidates)

### 1. `prototype-harness-setup` (HIGH priority)

**Trigger phrases**: "set up prototype harness for X", "create a UAT harness", "stand up local dev for the X widget"

**Inputs**:
- Project name (e.g., `smart-todo-r4`, `matter-form`, etc.)
- Worktree path (e.g., `c:/code_files/spaarke-wt-smart-todo-r4`)
- Component(s) to mount (e.g., `@spaarke/smart-todo-components/SmartTodoWidget`)
- Optional seed preset name (defaults to scaffolding a new one)

**Steps the skill executes**:
1. Verify spaarke-prototype repo exists at `c:/code_files/spaarke-prototype` (or clone if missing)
2. Verify branch `feature/uat-harness-framework` is checked out (or main if merged)
3. Verify the worktree path exists + is a git repo
4. Copy `projects/_templates/prod-component-harness/` → `projects/<project>-uat/`
5. Update `package.json` `name` field
6. Generate a starter `src/App.tsx` that imports + mounts the named component with sensible default props
7. Generate a starter `src/main.tsx` that uses `installMocks({ seed: createSeed('<project>-default'), verbose: true })`
8. If preset doesn't exist: scaffold `_infra/seed/factories/sprk_<inferred-entity>.ts` + `_infra/seed/presets/<project>-default.ts` + register in `_infra/seed/index.ts`
9. Set env var via instruction (PowerShell + bash) + run `npm install`
10. Verify build: `npx vite build`
11. Output: "Run `npm run dev` from `projects/<project>-uat/` to launch the harness"

**Effort to build**: ~4 hours
**Frequency of use**: every new UI project = once setup; teams iterate harness over project lifetime
**Output**: a working harness in <5 minutes (was ~5 min manual + room for error)

### 2. `prototype-harness-extend` (MEDIUM priority)

**Trigger phrases**: "add an entity to the prototype seed", "I need a sprk_X factory for the harness", "extend the harness with..."

**Inputs**:
- Entity logical name (e.g., `sprk_matter`)
- Field list (or derive from Dataverse schema via MCP — see below)
- Optional preset name to add this entity to

**Steps**:
1. Detect schema via MCP `mcp__dataverse__describe_table` if Dataverse MCP is available; else prompt user for field list
2. Scaffold `_infra/seed/factories/<entityname>.ts` with `make<EntityName>()` + `seed<EntityName>(count)` functions
3. Add factory to `_infra/seed/index.ts` exports
4. If a preset is specified: extend it (or scaffold a new one) to include this entity
5. Output: factory ready; show example import statement

**Effort**: ~2 hours
**Frequency**: as new projects bring new entities

### 3. `prototype-experiment-init` (LOW priority)

**Trigger phrases**: "start a UX experiment for X", "design a new prototype for X"

This is for Mode 1 (standalone UX experiments). The existing manual process works fine for these — the templates exist, the convention is clear. A skill would save a small amount of ceremony but isn't load-bearing.

**Recommendation**: defer until someone asks for it.

## Recommended skill structure (follows existing Spaarke convention)

Per `.claude/skills/` precedent (`task-execute`, `project-pipeline`, etc.):

```
.claude/skills/prototype-harness-setup/
└── SKILL.md      ← Frontmatter + Purpose + When to Use + Workflow + Failure Modes
```

Lives in the **main `spaarke` repo's `.claude/skills/`** so it's available from any spaarke worktree session (not just smart-todo-r4-wave2). Skill body references files in `c:/code_files/spaarke-prototype/` (cross-repo by absolute path, which is the established Spaarke pattern for tooling that spans repos).

## Decision

| Option | Pros | Cons |
|---|---|---|
| **A. Build `prototype-harness-setup` now (Recommended)** | High-frequency use case; encodes convention; AI agents can self-invoke when asked for UAT work | ~4 hr to build |
| **B. Defer all skills; rely on the guide doc** | Zero effort now; the doc is enough | Every dev/agent re-derives the ceremony; risk of convention drift |
| **C. Build all 3 skills** | Complete automation | ~8 hr; #3 isn't load-bearing |

**Recommendation**: A. Build `prototype-harness-setup` only. Defer #2 + #3 until a real-world ask makes the need concrete.

## How a developer would invoke the skill (preview)

```
User: "set up the prototype harness for the matter-form project"

Agent: [invokes prototype-harness-setup with project=matter-form, worktree=auto-detect-from-cwd]
       [scaffolds projects/matter-form-uat/ in prototype repo]
       [generates App.tsx mounting the matter form component]
       [installs deps, verifies build]
       [outputs: "Harness ready. Run: cd c:/code_files/spaarke-prototype/projects/matter-form-uat && npm run dev"]
```

5-minute manual ceremony → ~30-second skill invocation.
