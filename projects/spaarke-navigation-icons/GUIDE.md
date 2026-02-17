# Spaarke Icon Manager — Complete Guide

## Overview

The Spaarke Icon Manager is a prototype tool for managing the lifecycle of Fluent UI icons used across the Spaarke application. It provides a visual workflow to catalog, review, approve, deploy, and track 93+ icons across four categories: Navigation, Entity, Action, and Status.

**Key capabilities:**
- Visual icon inventory with Fluent UI live thumbnails
- Status lifecycle management (Draft → Approved → Deployed → Rejected)
- Dataverse export artifact generation (web resources XML, sitemap XML)
- Manifest-based single source of truth with browser-persisted statuses
- Download updated manifest for permanent storage

---

## 1. Application Walkthrough

Access the Icon Manager at `http://localhost:5173/__experiments` → "Spaarke Navigation Icons".

### Requirements Tab

The primary workspace for managing icon statuses.

**Features:**
- **Filter by Category** — Navigation, Entity, Action, Status, or All
- **Filter by Status** — Draft, Approved, Deployed, Rejected, or All
- **Multi-select** — Click rows or checkboxes to select icons
- **Bulk actions** — Approve, Mark Deployed, Reject, or Reset to Draft
- **Stats cards** — Total, Draft, Approved, Deployed, Rejected counts
- **Live thumbnails** — Fluent UI icons rendered inline

**Status transitions:**
- Draft → Approved (icon reviewed and accepted)
- Approved → Deployed (icon pushed to Dataverse)
- Draft/Approved → Rejected (icon not accepted)
- Any status → Draft (reset for re-evaluation)

### Browse Tab

Search the Fluent UI icon library using the FluentUI Icons MCP server.

**How to use:**
1. Enter a keyword (e.g., "briefcase", "calendar", "person")
2. Filter by style (Regular/Filled) and size (16–48px)
3. Click an icon card to see details
4. Note the component name for use in the manifest

> The Browse tab demonstrates the MCP-assisted search workflow. For full functionality, use Claude Code with the FluentUI Icons MCP server (see Section 7).

### Inventory Tab

Visual catalog of all assigned icons.

**Views:**
- **Grid view** — Card layout with Regular and Filled variants side by side
- **Table view** — Compact list with icon, name, Fluent file, local path, category
- **Filter by category** — Narrow to specific icon types
- **Unassigned section** — Icons that still need a Fluent UI component assigned

### Dataverse Export Tab

Generate deployment artifacts and manage the manifest.

**Manifest Actions (top of tab):**
- **Download Manifest** — Save current `icon-manifest.json` with all status changes. This is how you permanently save your work.
- **Reset Cached Statuses** — Clear browser localStorage and revert to the manifest file's original statuses.

**Sub-tabs:**
- **Entity Mappings** — Table of all 93 icon-to-Dataverse mappings with thumbnails, logical names, web resource paths, usage types, and current status. Deployed rows appear dimmed.
- **Web Resources XML** — Generated XML for entity icon web resources. Only Approved icons included (Deployed excluded). Copy button available.
- **Sitemap XML** — Generated SubArea XML for navigation icons. Only Approved icons included. Copy button available.

---

## 2. Icon Lifecycle

```
┌───────┐     ┌──────────┐     ┌──────────┐
│ Draft │────▶│ Approved │────▶│ Deployed │
└───┬───┘     └────┬─────┘     └──────────┘
    │              │
    │              ▼
    │         ┌──────────┐
    └────────▶│ Rejected │
              └──────────┘
```

| Status | Meaning | Included in Export XML? |
|--------|---------|----------------------|
| **Draft** | New or proposed icon, under evaluation | No |
| **Approved** | Reviewed and accepted, ready for deployment | **Yes** |
| **Deployed** | Already pushed to Dataverse environment | No (already there) |
| **Rejected** | Not accepted for use | No |

**Workflow:**
1. New icons start as **Draft**
2. Review in the Requirements tab, select and **Approve**
3. Export XML or run deployment script to push to Dataverse
4. After successful deployment, mark as **Deployed**
5. Deployed icons are excluded from future exports to prevent re-deployment

---

## 3. Single Source of Truth — `icon-manifest.json`

All icon data lives in a single JSON file: `icon-manifest.json`.

### Where it lives

| Location | Purpose |
|----------|---------|
| `spaarke-prototype/projects/spaarke-navigation-icons/src/data/icon-manifest.json` | Working copy used by the app. Includes `status` field. |
| `spaarke-icons/icon-manifest.json` | Canonical copy in the icon library repo. Update by committing a downloaded manifest. |

### Schema (v2.0.0)

```json
{
  "version": "2.0.0",
  "generatedAt": "2026-02-17",
  "totalIcons": 93,
  "categories": {
    "navigation": { "count": 15, "directory": "icons/nav/" },
    "entity": { "count": 33, "directory": "icons/entity/" },
    "command": { "count": 36, "directory": "icons/cmd/" },
    "status": { "count": 9, "directory": "icons/status/" }
  },
  "icons": [
    {
      "id": "nav-home",
      "name": "Home",
      "category": "Navigation",
      "description": "Home page / dashboard landing",
      "fluentComponent": "Home20Regular",
      "fluentSvgName": "ic_fluent_home_20_regular.svg",
      "localPath": "icons/nav/home.svg",
      "webResourceName": "sprk_/icons/nav/home.svg",
      "usageType": "navigation",
      "entityLogicalName": null,
      "status": "Approved"
    }
  ]
}
```

### How status persists

1. On app load: manifest JSON is imported at build time, then localStorage overrides are applied
2. On status change: React state updates AND localStorage is written
3. On page refresh: localStorage values are restored automatically
4. **To save permanently:** Click "Download Manifest" in the Export tab, then commit the downloaded file to the repo

### Updating the canonical copy

```bash
# After downloading manifest from the app:
cp ~/Downloads/icon-manifest.json c:\code_files\spaarke-icons\icon-manifest.json
cp ~/Downloads/icon-manifest.json c:\code_files\spaarke-prototype\projects\spaarke-navigation-icons\src\data\icon-manifest.json
git add icon-manifest.json && git commit -m "Update icon statuses"
```

---

## 4. Adding New Icons

### Step 1: Search with the FluentUI Icons MCP Server

Use Claude Code with the MCP server to find icons:

```
You: "Find a Fluent UI icon for a billing entity"

Claude Code will use mcp__fluentui-icons__search_icons to search
and mcp__fluentui-icons__get_icon_svg to retrieve SVG content.
```

### Step 2: Add to the manifest

Add a new entry to `icon-manifest.json`:

```json
{
  "id": "entity-billing",
  "name": "sprk_billing",
  "category": "Entity",
  "description": "Billing record type",
  "fluentComponent": "Money20Regular",
  "fluentSvgName": "ic_fluent_money_20_regular.svg",
  "localPath": "icons/entity/billing.svg",
  "webResourceName": "sprk_/icons/entity/billing.svg",
  "usageType": "entity",
  "entityLogicalName": "sprk_billing",
  "status": "Draft"
}
```

### Step 3: Save the SVG file

Save the SVG to both repos:
- `spaarke-icons/icons/entity/billing.svg`
- `spaarke-prototype/projects/spaarke-navigation-icons/src/assets/icons/entity/billing.svg`

### Step 4: Add to the thumbnail map

In `src/data/icon-thumbnail-map.tsx`, add the import and map entries:

```tsx
import { Money20Regular } from '@fluentui/react-icons';

// In iconThumbnailMap:
'Money20Regular': <Money20Regular />,

// In iconComponentMap:
'Money20Regular': { regular: <Money20Regular /> },
```

### Step 5: Review in the app

Run `npm run dev`, open the Icon Manager, and the new icon appears as Draft in the Requirements tab. Review and Approve when ready.

---

## 5. Deployment to Dataverse

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| PowerShell 7+ (`pwsh`) | 7.5+ | Script runtime |
| MSAL.PS module | Latest | OAuth2 authentication |
| PAC CLI | 1.46+ | Dataverse connection management |

### Install prerequisites

```bash
# Install PAC CLI (if not installed)
dotnet tool install --global Microsoft.PowerApps.CLI.Tool

# Install MSAL.PS (PowerShell 7)
pwsh -c "Install-Module MSAL.PS -Scope CurrentUser -Force -AcceptLicense"
```

### Authenticate with PAC CLI

```bash
# Create auth profile for your environment
pac auth create --name "SPAARKE DEV 1" --url https://spaarkedev1.crm.dynamics.com

# Verify connection
pac auth list
pac org who
```

### Run the deployment script

The script lives at `c:\code_files\spaarke-icons\deploy\Import-SpaarkeIcons.ps1`.

#### Preview mode (recommended first)

```bash
pwsh c:\code_files\spaarke-icons\deploy\Import-SpaarkeIcons.ps1 \
  -EnvironmentUrl "https://spaarkedev1.crm.dynamics.com" \
  -WhatIf
```

This shows what would be created without making changes.

#### Execute deployment

```bash
pwsh c:\code_files\spaarke-icons\deploy\Import-SpaarkeIcons.ps1 \
  -EnvironmentUrl "https://spaarkedev1.crm.dynamics.com"
```

#### Authentication flow

The script uses **OAuth2 device code flow**:

1. Script displays a URL and a code
2. Open the URL in your browser
3. Enter the code and sign in with your Dataverse credentials
4. Return to the terminal — script continues automatically

#### What the script does

1. **Reads `icon-manifest.json`** — loads all 93 icons
2. **Creates/updates web resources** — uploads SVGs as base64-encoded web resources via Dataverse Web API
3. **Associates entity icons** — sets `IconSmallName`, `IconMediumName`, `IconLargeName`, and `IconVectorName` on entity metadata
4. **Publishes customizations** — calls `PublishAllXml` to make changes visible

#### Script parameters

| Parameter | Required | Default | Description |
|-----------|----------|---------|-------------|
| `-EnvironmentUrl` | Yes | — | Dataverse org URL (e.g., `https://orgname.crm.dynamics.com`) |
| `-SolutionUniqueName` | No | `SpaarkeCore` | Target solution |
| `-IconsPath` | No | `../icons` | Path to SVG files |
| `-ManifestPath` | No | `../icon-manifest.json` | Path to manifest |
| `-WhatIf` | No | `$false` | Preview mode |

### After deployment

1. Open the Icon Manager in the prototype
2. Select all successfully deployed icons in the Requirements tab
3. Click "Mark Deployed"
4. Click "Download Manifest" in the Export tab
5. Commit the updated manifest to both repos

---

## 6. Known Deployment Limitations

### Standard Dataverse entities

Microsoft does not allow changing icons on standard entities (`account`, `contact`, `email`, `task`, `appointment`, `annotation`) via the Web API. The script will report **400 Bad Request** for these. This is expected — these icons are available as web resources but cannot be associated with the standard entity metadata.

### Custom entities that don't exist yet

If a custom entity (e.g., `sprk_client`) hasn't been created in the target environment, the script reports **404 Not Found**. The web resource is still created — the entity association will succeed once the entity is created and the script is re-run.

### Sitemap navigation icons

Navigation icons must be manually set in the Power Apps sitemap editor or by modifying the sitemap XML in the solution. The deployment script creates the web resources but does **not** modify the sitemap.

---

## 7. Using Claude Code to Orchestrate

Claude Code can manage the entire icon workflow when this guide is available as context.

### Prompt patterns

**Add new icons:**
```
"Add Fluent UI icons for these new entities: sprk_billing, sprk_timeentry.
Search for appropriate icons, add them to icon-manifest.json, save SVGs,
and update the thumbnail map."
```

**Review and approve icons:**
```
"Open the Icon Manager and approve all Draft icons that look correct.
Mark any that need replacement as Rejected."
```

**Deploy icons:**
```
"Deploy all Approved icons to SPAARKE DEV 1 using the PowerShell script.
After deployment, mark successful ones as Deployed and download the
updated manifest."
```

**Update manifest after deployment:**
```
"Update icon-manifest.json to mark these icons as Deployed:
nav-home, nav-matters, entity-matter, entity-project.
Then commit to both repos."
```

**Search for a specific icon:**
```
"Search the FluentUI Icons MCP for icons related to 'calendar'.
Show me the Regular 20px variants."
```

### Claude Code MCP tools available

| Tool | Purpose |
|------|---------|
| `mcp__fluentui-icons__search_icons` | Search Fluent UI icons by keyword, style, size |
| `mcp__fluentui-icons__get_icon_svg` | Retrieve raw SVG content for a specific icon |

---

## 8. FluentUI Icons MCP Server

The Icon Manager integrates with the FluentUI Icons MCP server for icon search and retrieval.

### What it does

- Searches the Microsoft Fluent UI System Icons library (~4,000 icons)
- Filters by style (Regular/Filled) and size (16/20/24/28/32/48px)
- Returns icon names, preview URLs, and download URLs
- Retrieves raw SVG content for individual icons

### Configuration

The MCP server is configured in the Claude Code settings. It provides two tools:

**`search_icons`** — Search by keyword
```json
{
  "query": "briefcase",
  "style": "regular",
  "size": "20",
  "limit": 10
}
```

**`get_icon_svg`** — Get SVG content
```json
{
  "url": "/icons/regular/ic_fluent_briefcase_20_regular.svg"
}
```

### Using in the Browse tab

The Browse tab in the Icon Manager provides a visual interface for searching icons. It currently uses mock data to demonstrate the workflow. For real searches, use Claude Code with the MCP server directly.

---

## 9. Troubleshooting

### Common deployment errors

| Error | Cause | Fix |
|-------|-------|-----|
| **401 Unauthorized** | Token expired or invalid | Re-run the script to trigger new device code auth |
| **400 Bad Request** on entity association | Standard entity (account, contact, etc.) | Expected — Microsoft prevents icon changes on standard entities |
| **404 Not Found** on entity association | Custom entity doesn't exist in target environment | Create the entity first, then re-run the script |
| **405 Method Not Allowed** | Wrong HTTP method for entity metadata | Script should use `PUT` (not `PATCH`) with `@odata.type` header |
| **MSAL Interactive auth failed** | Browser popup blocked (e.g., in Claude Code terminal) | Use device code flow (`-DeviceCode` parameter) |
| **PowerShell 5.1 missing Install-Module** | Using Windows PowerShell instead of PowerShell 7 | Run with `pwsh` (not `powershell`) |

### App issues

| Issue | Cause | Fix |
|-------|-------|-----|
| Status changes lost on refresh | localStorage cleared or disabled | Use "Download Manifest" to save permanently |
| Icon thumbnail not showing | Missing entry in `icon-thumbnail-map.tsx` | Add the import and map entry for the new icon component |
| Build error after adding icon | TypeScript can't find the Fluent icon import | Verify the component name exists in `@fluentui/react-icons` |

---

## 10. Architecture

### Data flow

```
icon-manifest.json (single source of truth)
        │
        ├── Build time: imported as JSON module by Vite
        │
        ▼
   IconWorkflow.tsx (root state)
        │
        ├── loadManifestWithPersistedStatuses()
        │   merges localStorage overrides
        │
        ├── manifestEntryToRequirement()
        │   transforms to IconRequirement[]
        │
        ├── manifestEntryToMapping()
        │   transforms to DataverseMapping[]
        │
        ├──▶ RequirementsTab (requirements, onUpdateStatuses)
        ├──▶ BrowseTab (standalone)
        ├──▶ InventoryTab (requirements)
        └──▶ ExportTab (requirements, mappings, onDownloadManifest, onResetStatuses)

   On status change:
        │
        ├── React state updated
        └── persistStatuses() writes to localStorage
```

### File locations

```
spaarke-prototype/projects/spaarke-navigation-icons/
├── GUIDE.md                          ← This file
├── src/
│   ├── IconWorkflow.tsx              ← Root component, state management
│   ├── components/
│   │   ├── RequirementsTab.tsx       ← Status workflow UI
│   │   ├── BrowseTab.tsx             ← Icon search (MCP demo)
│   │   ├── InventoryTab.tsx          ← Visual catalog
│   │   └── ExportTab.tsx             ← Deployment artifacts + manifest download
│   ├── data/
│   │   ├── icon-manifest.json        ← Single source of truth (93 icons)
│   │   ├── types.ts                  ← TypeScript interfaces
│   │   ├── manifest-adapter.ts       ← Manifest → component shape transforms
│   │   ├── manifest-persistence.ts   ← localStorage read/write/clear
│   │   ├── manifest-export.ts        ← Download manifest function
│   │   └── icon-thumbnail-map.tsx    ← Shared Fluent icon component maps
│   └── assets/icons/                 ← SVG files (nav/, entity/, cmd/, status/)
└── design.md                         ← Original experiment design

spaarke-icons/
├── icon-manifest.json                ← Canonical manifest (sync from prototype)
├── icons/                            ← SVG files (nav/, entity/, cmd/, status/)
├── deploy/
│   ├── Import-SpaarkeIcons.ps1       ← PowerShell deployment script
│   ├── web-resources.xml             ← Web resource definitions
│   ├── entity-icons.xml              ← Entity icon associations
│   └── sitemap-icons.xml             ← Sitemap SubArea definitions
└── README.md                         ← Icon library documentation
```

### Repository relationship

```
spaarke-prototype (UX prototype)          spaarke-icons (icon library)
┌─────────────────────────────┐          ┌────────────────────────────┐
│ Icon Manager experiment     │          │ Canonical SVGs             │
│ icon-manifest.json (working)│ ◄─sync─► │ icon-manifest.json (canon) │
│ Status management UI        │          │ Deployment scripts         │
│ Export artifacts             │          │ Deploy XML artifacts       │
└─────────────────────────────┘          └────────────────────────────┘
                                                    │
                                                    ▼
                                         Dataverse Environment
                                         ┌────────────────────┐
                                         │ Web resources (SVG) │
                                         │ Entity icon metadata│
                                         │ Sitemap references  │
                                         └────────────────────┘
```
