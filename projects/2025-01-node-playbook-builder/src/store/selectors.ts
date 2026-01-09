import { usePlaybookStore } from './playbookStore';
import type { PlaybookNode, Edge } from '../types/playbook';
import { ActionType } from '../types/enums';

/**
 * Selector hooks for derived state
 */

/**
 * Get the currently selected node
 */
export const useSelectedNode = (): PlaybookNode | null => {
  return usePlaybookStore((state) => {
    const { selectedNodeId, playbook } = state;
    if (!selectedNodeId) return null;
    return playbook.nodes.find((node) => node.id === selectedNodeId) || null;
  });
};

/**
 * Get all nodes of a specific action type
 */
export const useNodesByType = (actionType: ActionType): PlaybookNode[] => {
  return usePlaybookStore((state) =>
    state.playbook.nodes.filter((node) => node.actionType === actionType)
  );
};

/**
 * Get incoming edges for a node
 */
export const useIncomingEdges = (nodeId: string): Edge[] => {
  return usePlaybookStore((state) =>
    state.playbook.edges.filter((edge) => edge.target === nodeId)
  );
};

/**
 * Get outgoing edges for a node
 */
export const useOutgoingEdges = (nodeId: string): Edge[] => {
  return usePlaybookStore((state) =>
    state.playbook.edges.filter((edge) => edge.source === nodeId)
  );
};

/**
 * Get nodes that depend on the given node (children)
 */
export const useDependentNodes = (nodeId: string): PlaybookNode[] => {
  return usePlaybookStore((state) => {
    const outgoingEdges = state.playbook.edges.filter((edge) => edge.source === nodeId);
    const targetIds = outgoingEdges.map((edge) => edge.target);
    return state.playbook.nodes.filter((node) => targetIds.includes(node.id));
  });
};

/**
 * Get nodes that the given node depends on (parents)
 */
export const useDependencyNodes = (nodeId: string): PlaybookNode[] => {
  return usePlaybookStore((state) => {
    const node = state.playbook.nodes.find((n) => n.id === nodeId);
    if (!node) return [];
    return state.playbook.nodes.filter((n) => node.dependsOn.includes(n.id));
  });
};

/**
 * Check if playbook has any nodes
 */
export const useHasNodes = (): boolean => {
  return usePlaybookStore((state) => state.playbook.nodes.length > 0);
};

/**
 * Get validation errors for a specific node
 */
export const useNodeValidationErrors = (nodeId: string) => {
  return usePlaybookStore((state) =>
    state.validationErrors.filter((error) => error.nodeId === nodeId)
  );
};

/**
 * Get playbook-level validation errors (not specific to any node)
 */
export const usePlaybookValidationErrors = () => {
  return usePlaybookStore((state) =>
    state.validationErrors.filter((error) => !error.nodeId)
  );
};
