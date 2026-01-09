# Node-Based Playbook Builder

## Overview

A visual node-based graph editor for designing AI-powered playbooks. This experiment demonstrates how Business AI Analysts can visually design workflows that combine AI analysis, output actions, and conditional logic.

## Hypothesis

Visual graph editing with node-based workflows will be more intuitive for designing complex AI playbooks than text-based configuration or sequential step lists.

## Technology Stack

- **React Flow** - Node-based graph editor library
- **Zustand** - Lightweight state management
- **Fluent UI v9** - Microsoft design system
- **TypeScript** - Type safety

## Features (Phase 1 - MVP)

✅ **Implemented:**
- Add nodes from palette (AI Analysis, Create Task, Condition)
- Connect nodes with edges (dependencies)
- Move nodes on canvas
- Select nodes
- Delete nodes and edges
- Node type visualization with Fluent UI styling
- Dark mode compatible (uses Fluent tokens)
- Basic playbook metadata display
- Node statistics (count)

🔄 **Coming in later phases:**
- Node configuration panel (right side)
- Playbook metadata editing
- Validation system
- Export/Import JSON
- Additional node types (Send Email, Update Record, Wait)
- Template variables support
- Execution flow visualization

## Data Model

### ActionType Enum
```typescript
enum ActionType {
  AiAnalysis = 0,      // Analyze documents, extract entities, detect risks
  AiCompletion = 1,    // Generate text, custom prompts
  CreateTask = 20,     // Create Dataverse task
  SendEmail = 21,      // Send notification email
  UpdateRecord = 22,   // Update Dataverse entity
  Condition = 30,      // If/else branching
  Wait = 32,           // Human approval gate
}
```

### Core Types
- **Playbook** - Container for nodes and edges
- **PlaybookNode** - Individual action with scopes, dependencies, output variable
- **Edge** - Connection between nodes (dependency or conditional branch)
- **NodeScopes** - Skills, Tools, Knowledge attached to AI nodes
- **AiSettings** - Model deployment, timeout, retry settings

## Node Types

### AI Analysis Node (Blue)
- Displays: Skills, Tools, Knowledge counts
- Model deployment indicator
- Output variable name

### Create Task Node (Green)
- Displays: Task subject, assignee, due date offset
- Output variable name

### Condition Node (Gray)
- Displays: Condition expression
- Two output handles: True branch, False branch

## Architecture

```
NodePlaybookBuilder (main component)
├── Header (playbook name, version)
├── Left Panel
│   ├── Playbook Info (stats)
│   └── NodePalette (add nodes)
└── Canvas (React Flow)
    ├── Custom nodes (AiAnalysisNode, CreateTaskNode, ConditionNode)
    ├── Background (dots)
    ├── Controls (zoom, fit view)
    └── MiniMap
```

## State Management

Zustand store manages:
- Playbook data (nodes, edges, metadata)
- Selected node ID
- Validation errors
- Actions: addNode, updateNode, deleteNode, addEdge, deleteEdge, etc.

## Fluent UI Integration

All styling uses Fluent UI v9:
- `makeStyles` for component styles
- `tokens` for colors, spacing, typography
- Semantic tokens for dark mode compatibility
- Card-like node appearance with shadows
- Badge components for action type indicators
- Fluent icons from `@fluentui/react-icons`

## Usage

1. Navigate to `http://localhost:5173/__experiments`
2. Select "Node-Based Playbook Builder"
3. **Add nodes:** Click "AI Analysis" / "Create Task" / "Condition" buttons
4. **Move nodes:** Click and drag any node to reposition it
5. **Connect nodes:**
   - Look for the circular connection handles (colored circles) at top and bottom of each node
   - Click and drag from a **bottom handle** (output) to a **top handle** (input) of another node
   - Release to create the connection
   - The line shows the dependency flow between nodes
6. **Configure nodes:** Click a node to open the configuration panel on the right
7. **Edit properties:** Change name, select actions, add scopes, set output variables
8. **Close panel:** Click the X button or click the canvas background
9. **Delete:** Select a node or edge and press Delete key

## Known Limitations (Phase 2)

- ✅ Node configuration panel implemented (Phase 2)
- ✅ Can edit node properties (name, action, scopes) (Phase 2)
- ✅ Nodes are draggable and connectable (Fixed)
- ❌ No validation feedback
- ❌ No export/import functionality
- ❌ Limited node types (only 3 of 7 implemented)
- ❌ No template variable autocomplete
- ❌ Limited keyboard shortcuts (only Delete)

## Next Steps (Phase 2)

1. Implement NodeConfigPanel (right side, 360px)
2. Add configuration sections:
   - General (name, action dropdown)
   - Scopes (Skills, Tools, Knowledge multi-select)
   - Execution (dependencies, output variable)
   - AI Settings (model deployment)
3. Wire configuration panel to Zustand store
4. Show/hide panel based on selection

## Definition of Done (Phase 1)

- [x] Can add nodes to canvas
- [x] Can select/move nodes
- [x] Can connect nodes with edges
- [x] Can delete nodes (edges auto-delete)
- [x] Can delete edges independently
- [x] Basic Fluent UI styling applied
- [x] Dark mode compatible
- [x] Visible in Experiments Hub
- [x] No console errors

## Promotion Notes

If approved, extract reusable patterns to:
- `/src/components/ui/graph/` - Graph components
- `/src/layouts/` - Canvas layout pattern
- `/docs/patterns.md` - Document graph editing pattern

Key learnings:
- React Flow integrates well with Fluent UI v9
- Zustand provides clean state management for graph data
- Custom nodes need careful handling of Fluent tokens for dark mode
- Node type registry pattern works well for extensibility

## Screenshots

_(To be added after testing)_

## Dependencies Added

- `reactflow` (^11.11.4) - Node-based graph editor
- `zustand` (^5.0.9) - State management
- `nanoid` (^5.0.9) - ID generation

Documented in `/docs/decisions.md`
