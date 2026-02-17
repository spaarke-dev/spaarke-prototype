# Spaarke Navigation Icons - Experiment Design

## Purpose

Comprehensive icon management workflow for the Spaarke application. This experiment provides tooling to catalog, search, select, and prepare Fluent UI v2 icons for all entities, navigation items, and functional areas.

## Workflow Steps

### 1. Requirements Inventory
List all records, entities, and functions that require icons. Categorized by:
- **Navigation** - NavRail items, area switchers
- **Entity** - Record types (Matters, Projects, Contacts, etc.)
- **Action** - Toolbar and command bar actions (Add, Edit, Delete, etc.)
- **Status** - Status indicators and badges

### 2. Icon Search & Retrieval
Use the FluentUI Icons MCP server (`@keenmate/fluentui-icons-mcp`) to:
- Search icons by keyword with style/size filters
- Preview SVG content inline
- Compare Regular vs Filled variants
- Evaluate icons at different sizes (16, 20, 24, 28, 32, 48)

### 3. Icon Inventory
Visual catalog of all selected icons showing:
- Icon name and SVG preview
- Size variants available
- Style (Regular/Filled) assignments
- Usage context mapping

### 4. Selection & Approval
Interactive selection workflow:
- Side-by-side comparison of candidate icons
- Approve/reject per requirement
- Track selection status across all requirements

### 5. Dataverse Export Preparation
Generate export artifacts for Dataverse integration:
- SVG files organized by entity
- Icon mapping configuration (entity -> icon name)
- Web resource naming conventions
- Entity metadata association guide

### 6. Entity Association
Map selected icons to Dataverse entities:
- Entity logical name -> Icon SVG path
- Navigation icon assignments
- Ribbon/command bar icon assignments
- Status reason icon assignments

## Data Model

```typescript
interface IconRequirement {
  id: string;
  name: string;                    // e.g., "Matters", "Add New"
  category: 'Navigation' | 'Entity' | 'Action' | 'Status';
  description: string;             // What this icon represents
  currentIcon?: string;            // Currently assigned Fluent icon name
  currentSize?: number;            // Current size (16, 20, 24)
  candidates: IconCandidate[];     // Icons being considered
  selectedIcon?: string;           // Final selection
  status: 'needs-icon' | 'candidates' | 'selected' | 'exported' | 'associated';
}

interface IconCandidate {
  name: string;                    // Fluent icon name
  style: 'Regular' | 'Filled';
  size: number;
  svgContent?: string;             // Raw SVG from MCP
  notes?: string;
}

interface DataverseMapping {
  requirementId: string;
  entityLogicalName?: string;      // e.g., "spk_matter"
  webResourceName?: string;        // e.g., "spk_/icons/matter.svg"
  usageType: 'entity' | 'navigation' | 'command' | 'status';
}
```

## MCP Integration

The FluentUI Icons MCP server provides:
- `search_icons` - Search by name with style/size filters
- `get_icon_svg` - Fetch raw SVG content for a specific icon

These are used in the Browse tab to search and preview icons interactively.

## Technical Notes

- All icon data stored in local TypeScript data files (no backend)
- SVG content cached in data files after retrieval
- Export generates copy-paste ready artifacts
- Follows experiment conventions (Fluent UI v9 only, dark mode compatible)
