import React from 'react';
import { NodeProps, Handle, Position, NodeResizer } from 'reactflow';
import {
  makeStyles,
  tokens,
  Text,
  Badge,
  Input,
  Label,
  Textarea,
  Dropdown,
  Option,
} from '@fluentui/react-components';
import type { PlaybookNode } from '../../types/playbook';
import { ActionTypeLabels } from '../../types/enums';
import { usePlaybookStore } from '../../store/playbookStore';
import { getActionsByType } from '../../data/mockActions';

const useStyles = makeStyles({
  node: {
    backgroundColor: tokens.colorNeutralBackground1,
    border: `2px solid ${tokens.colorPaletteYellowBorder1}`,
    borderRadius: tokens.borderRadiusSmall,
    boxShadow: tokens.shadow8,
  },
  nodeSelected: {
    borderColor: tokens.colorPaletteYellowBorder2,
    boxShadow: tokens.shadow16,
  },
  header: {
    backgroundColor: tokens.colorPaletteYellowBackground2,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
  },
  headerTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    flex: 1,
  },
  content: {
    padding: tokens.spacingVerticalM,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  fieldLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  },
  badge: {
    flexShrink: 0,
  },
  branches: {
    display: 'flex',
    justifyContent: 'space-around',
    gap: tokens.spacingHorizontalM,
    marginTop: tokens.spacingVerticalS,
    paddingTop: tokens.spacingVerticalS,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  branchLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  },
});

/**
 * Condition node for playbook builder
 * Rectangular design with inline condition editor and true/false branches
 */
export const ConditionNode: React.FC<NodeProps<PlaybookNode>> = ({ data, selected }) => {
  const styles = useStyles();
  const updateNode = usePlaybookStore((state) => state.updateNode);

  const actions = getActionsByType(data.actionType);
  const currentAction = actions.find((a) => a.id === data.actionId);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNode(data.id, { name: e.target.value });
  };

  const handleActionChange = (_event: unknown, option: { optionValue?: string }) => {
    if (option.optionValue) {
      updateNode(data.id, { actionId: option.optionValue });
    }
  };

  const handleOutputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNode(data.id, { outputVariable: e.target.value });
  };

  const handleConditionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNode(data.id, { condition: e.target.value });
  };

  return (
    <div className={`${styles.node} ${selected ? styles.nodeSelected : ''}`}>
      {/* Node Resizer */}
      <NodeResizer
        isVisible={selected}
        minWidth={320}
        minHeight={200}
        color={tokens.colorPaletteYellowBorder1}
      />

      {/* Top handle */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteYellowBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* Left handle */}
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteYellowBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* Right handle */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteYellowBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* Header */}
      <div className={styles.header}>
        <Text className={styles.headerTitle}>{data.name}</Text>
        <Badge appearance="filled" color="warning" size="small" className={styles.badge}>
          {ActionTypeLabels[data.actionType]}
        </Badge>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Node Name */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Name</Label>
          <Input
            size="small"
            value={data.name}
            onChange={handleNameChange}
            placeholder="Node name"
          />
        </div>

        {/* Action Selection */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Action</Label>
          <Dropdown
            size="small"
            placeholder="Select action"
            value={currentAction?.name || ''}
            selectedOptions={data.actionId ? [data.actionId] : []}
            onOptionSelect={handleActionChange}
          >
            {actions.map((action) => (
              <Option key={action.id} value={action.id}>
                {action.name}
              </Option>
            ))}
          </Dropdown>
        </div>

        {/* Output Variable */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Output Variable</Label>
          <Input
            size="small"
            value={data.outputVariable}
            onChange={handleOutputChange}
            placeholder="e.g., branchResult"
          />
        </div>

        {/* Condition Expression */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Condition Expression</Label>
          <Textarea
            size="small"
            value={data.condition || ''}
            onChange={handleConditionChange}
            placeholder="e.g., {{risks.highCount}} > 0"
            rows={3}
          />
        </div>

        {/* Branch labels */}
        <div className={styles.branches}>
          <Text className={styles.branchLabel}>✓ True</Text>
          <Text className={styles.branchLabel}>✗ False</Text>
        </div>
      </div>

      {/* True branch handle (bottom left) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        style={{
          left: '33%',
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteGreenBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* False branch handle (bottom right) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        style={{
          left: '67%',
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteRedBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />
    </div>
  );
};
