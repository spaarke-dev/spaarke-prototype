import React from 'react';
import { makeStyles, tokens, Text, Button, Divider } from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { usePlaybookStore } from '../store/playbookStore';
import { useSelectedNode } from '../store/selectors';
import { GeneralSection } from './panels/GeneralSection';
import { ScopesSection } from './panels/ScopesSection';
import { ExecutionSection } from './panels/ExecutionSection';
import { AiSettingsSection } from './panels/AiSettingsSection';
import { ActionType } from '../types/enums';

const useStyles = makeStyles({
  panel: {
    width: '360px',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackground1,
    borderLeft: `1px solid ${tokens.colorNeutralStroke1}`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingVerticalM,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  title: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  content: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: tokens.spacingVerticalM,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
});

/**
 * Node configuration panel (right side)
 * Shows configuration options for the selected node
 */
export const NodeConfigPanel: React.FC = () => {
  const styles = useStyles();
  const selectedNode = useSelectedNode();
  const setSelectedNode = usePlaybookStore((state) => state.setSelectedNode);

  if (!selectedNode) {
    return null;
  }

  const handleClose = () => {
    setSelectedNode(null);
  };

  const isAiNode =
    selectedNode.actionType === ActionType.AiAnalysis ||
    selectedNode.actionType === ActionType.AiCompletion;

  return (
    <div className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <Text className={styles.title}>Node Configuration</Text>
        <Button
          appearance="subtle"
          icon={<Dismiss24Regular />}
          onClick={handleClose}
          aria-label="Close panel"
        />
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* General section */}
        <GeneralSection node={selectedNode} />

        <Divider />

        {/* Scopes section (AI nodes only) */}
        {isAiNode && (
          <>
            <ScopesSection node={selectedNode} />
            <Divider />
          </>
        )}

        {/* Execution section */}
        <ExecutionSection node={selectedNode} />

        <Divider />

        {/* AI Settings section (AI nodes only) */}
        {isAiNode && (
          <>
            <AiSettingsSection node={selectedNode} />
            <Divider />
          </>
        )}
      </div>
    </div>
  );
};
