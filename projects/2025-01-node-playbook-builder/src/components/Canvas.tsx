import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Connection,
  Edge,
  Node,
  NodeChange,
  EdgeChange,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { makeStyles, tokens } from '@fluentui/react-components';
import { usePlaybookStore } from '../store/playbookStore';
import { nodeTypes } from './nodes';
import type { PlaybookNode } from '../types/playbook';

const useStyles = makeStyles({
  wrapper: {
    width: '100%',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackground2,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
  },
});

/**
 * Canvas component wrapping React Flow
 * Manages node graph visualization and interactions
 */
export const Canvas: React.FC = () => {
  const styles = useStyles();

  // Get state from store
  const playbook = usePlaybookStore((state) => state.playbook);
  const selectedNodeId = usePlaybookStore((state) => state.selectedNodeId);
  const setSelectedNode = usePlaybookStore((state) => state.setSelectedNode);
  const moveNode = usePlaybookStore((state) => state.moveNode);
  const deleteNode = usePlaybookStore((state) => state.deleteNode);
  const deleteEdge = usePlaybookStore((state) => state.deleteEdge);
  const addEdgeToStore = usePlaybookStore((state) => state.addEdge);

  // Convert playbook nodes to React Flow nodes
  const nodes: Node<PlaybookNode>[] = playbook.nodes.map((node) => ({
    id: node.id,
    type: node.actionType.toString(), // Use ActionType enum value as type
    position: node.position,
    data: node,
    selected: node.id === selectedNodeId,
    style: {
      width: 380,
    },
  }));

  // Convert playbook edges to React Flow edges
  const edges: Edge[] = playbook.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    animated: edge.sourceHandle !== undefined, // Animate conditional branches
    style: {
      stroke: tokens.colorNeutralStroke2,
      strokeWidth: 2,
    },
  }));

  // Handle node changes (position, selection, etc.)
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      changes.forEach((change) => {
        if (change.type === 'position' && change.position) {
          // Update node position in store (including during drag for visual feedback)
          moveNode(change.id, change.position);
        } else if (change.type === 'remove') {
          // Delete node from store
          deleteNode(change.id);
        } else if (change.type === 'dimensions') {
          // Handle dimension changes from NodeResizer (currently not persisted to store)
          // Dimensions are handled by React Flow internally
          console.log('Node dimensions changed:', change);
        }
      });
    },
    [moveNode, deleteNode]
  );

  // Handle edge changes (selection, removal)
  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      changes.forEach((change) => {
        if (change.type === 'remove') {
          // Delete edge from store
          deleteEdge(change.id);
        }
      });
    },
    [deleteEdge]
  );

  // Handle new connection
  const onConnect = useCallback(
    (connection: Connection) => {
      if (connection.source && connection.target) {
        addEdgeToStore(connection.source, connection.target, connection.sourceHandle || undefined);
      }
    },
    [addEdgeToStore]
  );

  // Handle node click (selection)
  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  // Handle pane click (deselect)
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  return (
    <div className={styles.wrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        nodesFocusable={true}
        edgesFocusable={true}
        connectOnClick={false}
        attributionPosition="bottom-right"
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={16}
          size={1}
          color={tokens.colorNeutralStroke2}
        />
        <Controls
          style={{
            backgroundColor: tokens.colorNeutralBackground1,
            border: `1px solid ${tokens.colorNeutralStroke1}`,
            borderRadius: tokens.borderRadiusMedium,
          }}
        />
      </ReactFlow>
    </div>
  );
};
