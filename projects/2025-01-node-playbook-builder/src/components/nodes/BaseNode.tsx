import React from 'react';
import { Handle, Position } from 'reactflow';
import { makeStyles, tokens, Badge, Text } from '@fluentui/react-components';
import {
  CheckmarkCircle20Filled,
  ErrorCircle20Filled,
} from '@fluentui/react-icons';
import { ActionType, ActionTypeLabels } from '../../types/enums';
import type { PlaybookNode } from '../../types/playbook';

const useStyles = makeStyles({
  node: {
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalM,
    minWidth: '220px',
    maxWidth: '280px',
    boxShadow: tokens.shadow4,
    ':hover': {
      boxShadow: tokens.shadow8,
      borderColor: tokens.colorNeutralStroke2,
    },
  },
  nodeSelected: {
    borderWidth: '2px',
    borderColor: tokens.colorBrandStroke1,
    boxShadow: tokens.shadow16,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalS,
  },
  nodeName: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  statusIcon: {
    flexShrink: 0,
  },
  badge: {
    marginBottom: tokens.spacingVerticalS,
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  metadata: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
  },
  outputVariable: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
    fontFamily: tokens.fontFamilyMonospace,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});

interface BaseNodeProps {
  data: PlaybookNode;
  selected: boolean;
  badgeColor?:
    | 'brand'
    | 'success'
    | 'warning'
    | 'danger'
    | 'important'
    | 'informative'
    | 'subtle';
  isValid?: boolean;
  children?: React.ReactNode;
}

/**
 * Base node component for all playbook nodes
 * Provides consistent Fluent UI styling and structure
 */
export const BaseNode: React.FC<BaseNodeProps> = ({
  data,
  selected,
  badgeColor = 'brand',
  isValid = true,
  children,
}) => {
  const styles = useStyles();

  return (
    <div className={`${styles.node} ${selected ? styles.nodeSelected : ''}`}>
      {/* Input handle (top) */}
      <Handle
        type="target"
        position={Position.Top}
        id="input"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorBrandBackground,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* Node header */}
      <div className={styles.header}>
        <Text className={styles.nodeName} title={data.name}>
          {data.name}
        </Text>
        <div className={styles.statusIcon}>
          {isValid ? (
            <CheckmarkCircle20Filled
              style={{ color: tokens.colorPaletteGreenForeground1 }}
            />
          ) : (
            <ErrorCircle20Filled
              style={{ color: tokens.colorPaletteRedForeground1 }}
            />
          )}
        </div>
      </div>

      {/* Action type badge */}
      <div className={styles.badge}>
        <Badge appearance="filled" color={badgeColor} size="small">
          {ActionTypeLabels[data.actionType]}
        </Badge>
      </div>

      {/* Custom content */}
      {children && <div className={styles.content}>{children}</div>}

      {/* Output variable */}
      {data.outputVariable && (
        <div className={styles.outputVariable} title={data.outputVariable}>
          Output: {data.outputVariable}
        </div>
      )}

      {/* Output handle (bottom) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="output"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorBrandBackground,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />
    </div>
  );
};
