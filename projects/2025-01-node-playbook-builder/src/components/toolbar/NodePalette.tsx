import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Button,
  Text,
} from '@fluentui/react-components';
import {
  ChevronDown20Regular,
  ChevronUp20Regular,
  BrainCircuit24Regular,
  TaskListAdd24Regular,
  BranchFork24Regular,
  DocumentBulletList24Regular,
  Mail24Regular,
  CalendarLtr24Regular,
  Stack24Regular,
  DataPie24Regular,
} from '@fluentui/react-icons';
import { usePlaybookStore } from '../../store/playbookStore';
import { ActionType, OutputType } from '../../types/enums';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '280px',
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    overflow: 'hidden',
  },
  section: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    ':last-child': {
      borderBottom: 'none',
    },
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingVerticalM,
    cursor: 'pointer',
    backgroundColor: tokens.colorNeutralBackground1,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  sectionTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  sectionContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalM,
  },
  nodeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingVerticalS,
    borderRadius: tokens.borderRadiusSmall,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    cursor: 'grab',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      borderColor: tokens.colorBrandStroke1,
    },
    ':active': {
      cursor: 'grabbing',
    },
  },
  nodeIcon: {
    flexShrink: 0,
  },
  nodeLabel: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground1,
  },
});

/**
 * Node palette for adding new nodes and output types to the canvas
 * Features two collapsible sections with drag/drop support
 */
export const NodePalette: React.FC = () => {
  const styles = useStyles();
  const addNode = usePlaybookStore((state) => state.addNode);
  const nodeCount = usePlaybookStore((state) => state.playbook.nodes.length);

  const [nodeTypesExpanded, setNodeTypesExpanded] = useState(true);
  const [outputTypesExpanded, setOutputTypesExpanded] = useState(true);

  // Calculate position for new node (stagger slightly)
  const getNewNodePosition = () => {
    const x = 100 + (nodeCount * 50) % 400;
    const y = 100 + Math.floor(nodeCount / 8) * 150;
    return { x, y };
  };

  const handleAddNode = (actionType: ActionType) => {
    const position = getNewNodePosition();
    addNode(actionType, position);
  };

  const handleAddOutputNode = (outputType: OutputType) => {
    // Map output type to corresponding action type
    let actionType: ActionType;
    switch (outputType) {
      case OutputType.Document:
        actionType = ActionType.UpdateRecord; // Placeholder
        break;
      case OutputType.Email:
        actionType = ActionType.SendEmail;
        break;
      case OutputType.Event:
        actionType = ActionType.CallWebhook;
        break;
      case OutputType.Queue:
        actionType = ActionType.CallWebhook; // Placeholder
        break;
      case OutputType.Record:
        actionType = ActionType.UpdateRecord;
        break;
      default:
        actionType = ActionType.UpdateRecord;
    }
    const position = getNewNodePosition();
    addNode(actionType, position);
  };

  const nodeTypes = [
    { type: ActionType.AiAnalysis, label: 'AI Analysis', icon: <BrainCircuit24Regular /> },
    { type: ActionType.AiCompletion, label: 'AI Completion', icon: <BrainCircuit24Regular /> },
    { type: ActionType.CreateTask, label: 'Create Task', icon: <TaskListAdd24Regular /> },
    { type: ActionType.Condition, label: 'Condition', icon: <BranchFork24Regular /> },
    { type: ActionType.SendEmail, label: 'Send Email', icon: <Mail24Regular /> },
    { type: ActionType.UpdateRecord, label: 'Update Record', icon: <DataPie24Regular /> },
  ];

  const outputTypes = [
    { type: OutputType.Document, label: 'Document', icon: <DocumentBulletList24Regular /> },
    { type: OutputType.Email, label: 'Email', icon: <Mail24Regular /> },
    { type: OutputType.Event, label: 'Event', icon: <CalendarLtr24Regular /> },
    { type: OutputType.Queue, label: 'Queue', icon: <Stack24Regular /> },
    { type: OutputType.Record, label: 'Record', icon: <DataPie24Regular /> },
  ];

  return (
    <div className={styles.container}>
      {/* Node Types Section */}
      <div className={styles.section}>
        <div
          className={styles.sectionHeader}
          onClick={() => setNodeTypesExpanded(!nodeTypesExpanded)}
        >
          <Text className={styles.sectionTitle}>Node Types</Text>
          {nodeTypesExpanded ? <ChevronUp20Regular /> : <ChevronDown20Regular />}
        </div>
        {nodeTypesExpanded && (
          <div className={styles.sectionContent}>
            {nodeTypes.map((node) => (
              <div
                key={node.type}
                className={styles.nodeItem}
                onClick={() => handleAddNode(node.type)}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/reactflow', JSON.stringify({
                    type: 'node',
                    actionType: node.type,
                  }));
                  e.dataTransfer.effectAllowed = 'move';
                }}
              >
                <div className={styles.nodeIcon}>{node.icon}</div>
                <Text className={styles.nodeLabel}>{node.label}</Text>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Output Types Section */}
      <div className={styles.section}>
        <div
          className={styles.sectionHeader}
          onClick={() => setOutputTypesExpanded(!outputTypesExpanded)}
        >
          <Text className={styles.sectionTitle}>Output Types</Text>
          {outputTypesExpanded ? <ChevronUp20Regular /> : <ChevronDown20Regular />}
        </div>
        {outputTypesExpanded && (
          <div className={styles.sectionContent}>
            {outputTypes.map((output) => (
              <div
                key={output.type}
                className={styles.nodeItem}
                onClick={() => handleAddOutputNode(output.type)}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/reactflow', JSON.stringify({
                    type: 'output',
                    outputType: output.type,
                  }));
                  e.dataTransfer.effectAllowed = 'move';
                }}
              >
                <div className={styles.nodeIcon}>{output.icon}</div>
                <Text className={styles.nodeLabel}>{output.label}</Text>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
