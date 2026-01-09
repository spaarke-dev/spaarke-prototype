import React from 'react';
import { ReactFlowProvider } from 'reactflow';
import { makeStyles, tokens, Text } from '@fluentui/react-components';
import { Canvas } from './components/Canvas';
import { NodePalette } from './components/toolbar/NodePalette';
import { usePlaybookStore } from './store/playbookStore';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '100%',
    backgroundColor: tokens.colorNeutralBackground1,
    gap: tokens.spacingVerticalM,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingVerticalM,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    gap: tokens.spacingHorizontalL,
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  title: {
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  subtitle: {
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground2,
  },
  headerRight: {
    display: 'flex',
    gap: tokens.spacingHorizontalL,
    alignItems: 'center',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalXXS,
  },
  statValue: {
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
  },
  statLabel: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
  },
  main: {
    display: 'flex',
    flex: 1,
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingVerticalM,
    overflow: 'hidden',
  },
  canvasContainer: {
    flex: 1,
    minWidth: 0,
  },
  rightPanel: {
    flexShrink: 0,
  },
});

/**
 * Main component for Node-Based Playbook Builder
 * Rectangular nodes with inline configuration editing
 */
export const NodePlaybookBuilder: React.FC = () => {
  const styles = useStyles();

  const playbook = usePlaybookStore((state) => state.playbook);
  const nodeCount = playbook.nodes.length;
  const edgeCount = playbook.edges.length;
  const outputCount = playbook.nodes.filter(n => n.outputVariable).length;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Text className={styles.title}>{playbook.name}</Text>
          <Text className={styles.subtitle}>
            Visual node-based playbook builder • Version {playbook.version}
          </Text>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.stat}>
            <Text className={styles.statValue}>{nodeCount}</Text>
            <Text className={styles.statLabel}>Nodes</Text>
          </div>
          <div className={styles.stat}>
            <Text className={styles.statValue}>{edgeCount}</Text>
            <Text className={styles.statLabel}>Edges</Text>
          </div>
          <div className={styles.stat}>
            <Text className={styles.statValue}>{outputCount}</Text>
            <Text className={styles.statLabel}>Outputs</Text>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={styles.main}>
        {/* Canvas */}
        <div className={styles.canvasContainer}>
          <ReactFlowProvider>
            <Canvas />
          </ReactFlowProvider>
        </div>

        {/* Right panel - Node palette */}
        <div className={styles.rightPanel}>
          <NodePalette />
        </div>
      </div>
    </div>
  );
};
