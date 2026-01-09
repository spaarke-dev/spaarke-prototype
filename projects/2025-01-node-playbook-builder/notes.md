# Implementation Notes - Node-Based Playbook Builder

## Date: 2025-01-07

## Phase 1: MVP Implementation

### Decisions Made

1. **Graph Library Selection: React Flow**
   - **Rationale:** Mature library with good TypeScript support, active development, extensive customization options
   - **Alternatives considered:** D3.js (too low-level), Cytoscape.js (overkill for this use case)
   - **Integration:** Works well with Fluent UI v9 styling through makeStyles

2. **State Management: Zustand**
   - **Rationale:** Lightweight, minimal boilerplate, good TypeScript support, easy to test
   - **Alternatives considered:** React Context (sufficient but less ergonomic), Redux (overkill)
   - **Store structure:** Single store with playbook, nodes, edges, selectedNodeId, validation errors

3. **Node Type Registry Pattern**
   - Mapped ActionType enum values to React components
   - Extensible pattern for adding new node types
   - BaseNode component provides consistent styling and structure

4. **Color Mapping Strategy**
   - Used Fluent UI Badge component with semantic color names
   - AI nodes: brand (blue)
   - Output actions: success (green)
   - Conditions: subtle (gray)
   - Ensures dark mode compatibility

5. **ID Generation: nanoid**
   - Small library, cryptographically secure
   - Avoids collisions in distributed scenarios
   - Better than UUID (shorter IDs)

### Challenges Encountered

1. **React Flow + Zustand Sync**
   - Challenge: Keeping React Flow's internal state in sync with Zustand
   - Solution: Convert Zustand state to React Flow format on each render, use callbacks to update Zustand
   - Result: Single source of truth in Zustand, React Flow is a "view"

2. **Condition Node with Multiple Handles**
   - Challenge: Condition nodes need two output handles (true/false branches)
   - Solution: Custom handle positioning with `style={{ left: '33%' }}` and `style={{ left: '67%' }}`
   - Result: Visually distinct true/false paths

3. **Dark Mode for React Flow**
   - Challenge: React Flow has default light theme styles
   - Solution: Wrap components and override with Fluent tokens in makeStyles
   - Result: Background, controls, minimap all adapt to theme

4. **Node Selection State**
   - Challenge: React Flow selection vs Zustand selectedNodeId
   - Solution: Pass selected prop to custom nodes based on Zustand state, use onNodeClick to update Zustand
   - Result: Consistent selection across UI

### Technical Architecture

```
Data Flow:
Zustand Store (source of truth)
    ↓
NodePlaybookBuilder (converts to React Flow format)
    ↓
Canvas (React Flow wrapper)
    ↓
Custom Nodes (AiAnalysisNode, CreateTaskNode, ConditionNode)
    ↓
User Interactions (drag, click, connect)
    ↓
Zustand Actions (updateNode, addEdge, setSelectedNode)
    ↓
Store Updated
```

### File Organization

- `/src/types/` - TypeScript definitions (enums, playbook, validation)
- `/src/store/` - Zustand store and selectors
- `/src/data/` - Mock catalogs (actions, deployments, skills, tools, knowledge)
- `/src/components/nodes/` - Custom node components
- `/src/components/toolbar/` - Node palette
- `/src/components/Canvas.tsx` - React Flow wrapper
- `/src/NodePlaybookBuilder.tsx` - Main orchestration component

### Performance Considerations

- Node rendering: React.memo not yet needed (< 50 nodes in Phase 1)
- Validation: Will debounce in Phase 4 (300ms delay)
- Edge updates: React Flow handles efficiently with internal virtualization

### Next Steps (Phase 2)

1. **NodeConfigPanel Implementation**
   - 360px fixed width, right side
   - Show/hide based on selectedNodeId
   - Collapsible sections with Accordion
   - Real-time updates to Zustand store

2. **Configuration Sections**
   - GeneralSection: Name (Input), Action (Dropdown), ActionType (Badge)
   - ScopesSection: Skills/Tools/Knowledge (Combobox multi-select)
   - ExecutionSection: Dependencies (Dropdown), OutputVariable (Input), Condition (Textarea)
   - AiSettingsSection: Model Deployment (Dropdown), Timeout, Retries

3. **Form State Management**
   - Use controlled inputs with Zustand store
   - Optimistic updates (no save button, real-time sync)
   - Validation on blur for required fields

### Observations

- Fluent UI v9 Badge and Text components work well for node content
- makeStyles with tokens provides excellent dark mode support
- React Flow's Handle component is flexible for custom connection points
- Zustand's simple API makes state updates straightforward

### Questions for Future Phases

1. Should we implement undo/redo? (Zustand middleware available)
2. Auto-layout algorithm for organizing nodes? (React Flow has built-in)
3. Node templates/snippets for common patterns?
4. Real-time collaboration support? (Would need backend)
5. Export to multiple formats? (JSON, YAML, XML)

### Dependencies Added

- `reactflow` (^11.11.4)
- `zustand` (^5.0.9)
- `nanoid` (^5.0.9)

Total bundle impact: ~500KB (acceptable for prototype)

### Known Issues

- None yet (Phase 1 MVP)

### Testing Checklist (Phase 1)

- [x] Can add AI Analysis node
- [x] Can add Create Task node
- [x] Can add Condition node
- [x] Can connect nodes with edges
- [x] Can move nodes
- [x] Can select node (blue border)
- [x] Can deselect (click background)
- [x] Can delete node (edges auto-delete)
- [x] Can delete edge
- [x] Dark mode toggle works
- [x] No console errors
- [x] Visible in Experiments Hub

## References

- React Flow docs: https://reactflow.dev/
- Zustand docs: https://zustand.docs.pmnd.rs/
- Fluent UI v9 docs: https://react.fluentui.dev/
