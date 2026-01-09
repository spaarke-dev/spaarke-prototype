import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { ActionType, PlaybookMode } from '../types/enums';
import type { Playbook, PlaybookNode, Edge, NodeScopes } from '../types/playbook';
import type { ValidationError } from '../types/validation';

/**
 * Playbook store state interface
 */
interface PlaybookState {
  // Core data
  playbook: Playbook;
  selectedNodeId: string | null;
  validationErrors: ValidationError[];

  // Playbook-level actions
  setPlaybookMetadata: (metadata: Partial<Omit<Playbook, 'nodes' | 'edges'>>) => void;
  resetPlaybook: () => void;
  loadPlaybook: (playbook: Playbook) => void;

  // Node actions
  addNode: (
    actionType: ActionType,
    position: { x: number; y: number },
    defaults?: Partial<PlaybookNode>
  ) => string; // Returns new node ID
  updateNode: (nodeId: string, updates: Partial<PlaybookNode>) => void;
  deleteNode: (nodeId: string) => void;
  moveNode: (nodeId: string, position: { x: number; y: number }) => void;

  // Edge actions
  addEdge: (source: string, target: string, sourceHandle?: string) => string; // Returns edge ID
  deleteEdge: (edgeId: string) => void;

  // Selection
  setSelectedNode: (nodeId: string | null) => void;

  // Validation
  setValidationErrors: (errors: ValidationError[]) => void;
  clearValidationErrors: () => void;

  // Export/Import
  exportToJSON: () => string;
  importFromJSON: (json: string) => void;
}

/**
 * Create default empty playbook
 */
const createEmptyPlaybook = (): Playbook => ({
  id: nanoid(),
  name: 'Untitled Playbook',
  description: '',
  version: '1.0.0',
  tags: [],
  mode: PlaybookMode.NodeBased,
  nodes: [],
  edges: [],
  canvasViewport: {
    x: 0,
    y: 0,
    zoom: 1,
  },
});

/**
 * Create default node with required fields
 */
const createDefaultNode = (
  actionType: ActionType,
  position: { x: number; y: number },
  defaults?: Partial<PlaybookNode>
): PlaybookNode => {
  const id = nanoid();
  const defaultScopes: NodeScopes = {
    skills: [],
    tools: [],
    knowledge: [],
  };

  return {
    id,
    name: `New ${ActionType[actionType]} Node`,
    actionId: '', // Will be set from dropdown
    actionType,
    dependsOn: [],
    outputVariable: `output_${id.substring(0, 8)}`,
    scopes: defaultScopes,
    position,
    ...defaults,
  };
};

/**
 * Zustand store for playbook state management
 */
export const usePlaybookStore = create<PlaybookState>((set, get) => ({
  // Initial state
  playbook: createEmptyPlaybook(),
  selectedNodeId: null,
  validationErrors: [],

  // Playbook-level actions
  setPlaybookMetadata: (metadata) => {
    set((state) => ({
      playbook: {
        ...state.playbook,
        ...metadata,
      },
    }));
  },

  resetPlaybook: () => {
    set({
      playbook: createEmptyPlaybook(),
      selectedNodeId: null,
      validationErrors: [],
    });
  },

  loadPlaybook: (playbook) => {
    set({
      playbook,
      selectedNodeId: null,
      validationErrors: [],
    });
  },

  // Node actions
  addNode: (actionType, position, defaults) => {
    const newNode = createDefaultNode(actionType, position, defaults);

    set((state) => ({
      playbook: {
        ...state.playbook,
        nodes: [...state.playbook.nodes, newNode],
      },
      selectedNodeId: newNode.id, // Auto-select new node
    }));

    return newNode.id;
  },

  updateNode: (nodeId, updates) => {
    set((state) => ({
      playbook: {
        ...state.playbook,
        nodes: state.playbook.nodes.map((node) =>
          node.id === nodeId ? { ...node, ...updates } : node
        ),
      },
    }));
  },

  deleteNode: (nodeId) => {
    set((state) => ({
      playbook: {
        ...state.playbook,
        nodes: state.playbook.nodes.filter((node) => node.id !== nodeId),
        // Also delete edges connected to this node
        edges: state.playbook.edges.filter(
          (edge) => edge.source !== nodeId && edge.target !== nodeId
        ),
      },
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },

  moveNode: (nodeId, position) => {
    set((state) => ({
      playbook: {
        ...state.playbook,
        nodes: state.playbook.nodes.map((node) =>
          node.id === nodeId ? { ...node, position } : node
        ),
      },
    }));
  },

  // Edge actions
  addEdge: (source, target, sourceHandle) => {
    const edgeId = nanoid();
    const newEdge: Edge = {
      id: edgeId,
      source,
      target,
      sourceHandle,
    };

    set((state) => ({
      playbook: {
        ...state.playbook,
        edges: [...state.playbook.edges, newEdge],
      },
    }));

    return edgeId;
  },

  deleteEdge: (edgeId) => {
    set((state) => ({
      playbook: {
        ...state.playbook,
        edges: state.playbook.edges.filter((edge) => edge.id !== edgeId),
      },
    }));
  },

  // Selection
  setSelectedNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  // Validation
  setValidationErrors: (errors) => {
    set({ validationErrors: errors });
  },

  clearValidationErrors: () => {
    set({ validationErrors: [] });
  },

  // Export/Import
  exportToJSON: () => {
    const { playbook } = get();
    return JSON.stringify(playbook, null, 2);
  },

  importFromJSON: (json) => {
    try {
      const playbook = JSON.parse(json) as Playbook;
      set({
        playbook,
        selectedNodeId: null,
        validationErrors: [],
      });
    } catch (error) {
      console.error('Failed to import playbook:', error);
      throw new Error('Invalid JSON format');
    }
  },
}));
