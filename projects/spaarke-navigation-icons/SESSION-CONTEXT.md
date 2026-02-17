# Session Context — Spaarke Navigation Icons

> **Last updated:** 2026-02-16
> **Purpose:** Preserve working context across Claude Code session restarts.
> **To resume:** Ask Claude to read this file first.

---

## What This Project Is

An experiment at `projects/spaarke-navigation-icons/` for managing the complete icon set for the Spaarke application. It provides a workflow to catalog, search, select, and export Fluent UI v2 icons for all Dataverse entities, navigation items, and functional areas.

## MCP Server — FluentUI Icons

**Configured and connected:** `@keenmate/fluentui-icons-mcp`
- Source: https://github.com/KeenMate/fluentui-icons-mcp
- Added via: `claude mcp add fluentui-icons -- npx @keenmate/fluentui-icons-mcp`
- Stored in: `~/.claude.json` (project-scoped to spaarke-prototype)
- Tools available:
  - `search_icons` — Search icons by name, optional style/size filters
  - `get_icon_svg` — Fetch raw SVG content for a specific icon

**After restart, verify with:** `claude mcp list` — should show `fluentui-icons: ✓ Connected`

## Files Created This Session

```
projects/spaarke-navigation-icons/
├── design.md                              # Full design document
├── SESSION-CONTEXT.md                     # This file
└── src/
    ├── index.ts                           # ExperimentDefinition (registered in registry)
    ├── IconWorkflow.tsx                   # Main component — 4-tab layout
    ├── data/
    │   ├── types.ts                       # TypeScript interfaces
    │   ├── icon-requirements.ts           # 70+ icon requirements (pre-populated)
    │   └── dataverse-mappings.ts          # Dataverse entity→web resource mappings
    └── components/
        ├── RequirementsTab.tsx             # Step 1: Requirements inventory
        ├── BrowseTab.tsx                  # Step 2: Icon search (MCP integration)
        ├── InventoryTab.tsx               # Step 3-4: Visual catalog + selection
        └── ExportTab.tsx                  # Step 5-6: Dataverse export + association
```

**Modified canonical file:**
- `src/experiments/registry.ts` — added `import navigationIcons` and registered it

## Data Sources

Icon requirements were sourced from **two codebases**:

### 1. Prototype (`c:\code_files\spaarke-prototype`)
- NavRail items from `src/components/NavRail.tsx`
- Entity types from `src/types/index.ts`
- All icon imports from `@fluentui/react-icons` across the codebase

### 2. Real Application (`c:\code_files\spaarke`)
- Custom entities: `sprk_matter`, `sprk_project`, `sprk_invoice`, `sprk_document`, `sprk_container`, `sprk_client`, `sprk_kpiassessment`, `sprk_gridconfiguration`, `sprk_analysisplaybook`, `sprk_playbooknode`
- Standard entities: `account`, `contact`, `email`, `task`, `appointment`, `annotation`
- Existing custom SVG icons in `src/client/assets/icons/`: `sprk_OpenInDesktopIcon.svg`, `sprk_OpenInWebIcon.svg`, `sprk_RefreshIcon.svg`, `sprk_ThemeAuto16.svg`, `sprk_ThemeDark16.svg`, `sprk_ThemeLight16.svg`, `sprk_ThemeMenu16.svg`, `sprk_ThemeMenu32.svg`, `sprk_UpdateRelated.svg`
- 21 PCF controls identified
- API functional areas: Document Management, Matter Management, AI & Analysis, Email Integration, Events, Office Add-in, Scorecard/KPI

## Current Status

| Category | Count | Status |
|----------|-------|--------|
| Navigation icons | 15 | 12 selected, 3 needs-icon |
| Entity icons | 16 | 7 candidates, 9 needs-icon |
| Action icons | 21 | 12 selected, 4 candidates, 5 needs-icon |
| Status icons | 9 | 1 candidates, 8 needs-icon |
| Theme/UI icons | 5 | 1 selected, 4 candidates |
| PCF control icons | 5 | 5 needs-icon |
| **Total** | **~71** | **~25 selected, ~16 candidates, ~30 needs-icon** |

## What's Done

- [x] MCP server configured and verified
- [x] Project folder scaffolded
- [x] Data models created (types, requirements, Dataverse mappings)
- [x] All 4 workflow tabs built (Requirements, Browse, Inventory, Export)
- [x] Experiment registered in `src/experiments/registry.ts`
- [x] TypeScript compiles clean (no errors in our project)
- [x] Dev server starts successfully
- [x] Viewable at `/__experiments` → "Spaarke Navigation Icons"

## What's Next (Suggested)

1. **Use the MCP to search for icons** for all `needs-icon` items — start with entities (`sprk_container`, `sprk_client`, `sprk_kpiassessment`, `sprk_analysisplaybook`, `sprk_playbooknode`, `task`, `appointment`, `annotation`)
2. **Retrieve SVGs** via `get_icon_svg` for selected icons
3. **Update `icon-requirements.ts`** with candidates and final selections
4. **Evaluate existing custom SVGs** from `c:\code_files\spaarke\src\client\assets\icons\` — decide if they should be replaced with Fluent icons or kept
5. **Generate final export artifacts** — web resource XML, sitemap XML
6. **Consider adding** Budget entity (exists in prototype types but not in real app entities — clarify if needed)

## Key Architecture Decisions

- **Prototype only** — follows experiment conventions, no backend
- **Data in TypeScript files** — `icon-requirements.ts` and `dataverse-mappings.ts` are the source of truth; updated by hand or by Claude during sessions
- **MCP integration** — Browse tab shows instructions; actual icon search/retrieval happens through Claude's MCP tools during a session, not via runtime API calls
- **Dataverse naming** — web resources follow `sprk_/icons/{type}/{name}.svg` pattern (e.g., `sprk_/icons/entity/matter.svg`, `sprk_/icons/nav/home.svg`, `sprk_/icons/cmd/add.svg`)
- **Entity prefix** — real app uses `sprk_` (not `spk_`) per actual codebase
