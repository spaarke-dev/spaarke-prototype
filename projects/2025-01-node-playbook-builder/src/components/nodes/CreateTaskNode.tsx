import React from 'react';
import { NodeProps, Handle, Position, NodeResizer } from 'reactflow';
import {
  makeStyles,
  tokens,
  Text,
  Badge,
  Input,
  Label,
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
    border: `2px solid ${tokens.colorPaletteGreenBorder1}`,
    borderRadius: tokens.borderRadiusSmall,
    boxShadow: tokens.shadow8,
  },
  nodeSelected: {
    borderColor: tokens.colorPaletteGreenBorder2,
    boxShadow: tokens.shadow16,
  },
  header: {
    backgroundColor: tokens.colorPaletteGreenBackground2,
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
});

/**
 * Create Task node for playbook builder
 * Rectangular design with inline task configuration
 */
export const CreateTaskNode: React.FC<NodeProps<PlaybookNode>> = ({ data, selected }) => {
  const styles = useStyles();
  const updateNode = usePlaybookStore((state) => state.updateNode);

  const actions = getActionsByType(data.actionType);
  const currentAction = actions.find((a) => a.id === data.actionId);

  // Get task-specific config values
  const subject = (data.config?.subject as string) || '';
  const assignTo = (data.config?.assignTo as string) || '';
  const dueDaysOffset = (data.config?.dueDaysOffset as number) || 0;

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

  const handleSubjectChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNode(data.id, {
      config: { ...data.config, subject: e.target.value },
    });
  };

  const handleAssignToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNode(data.id, {
      config: { ...data.config, assignTo: e.target.value },
    });
  };

  const handleDueDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    updateNode(data.id, {
      config: { ...data.config, dueDaysOffset: isNaN(value) ? 0 : value },
    });
  };

  return (
    <div className={`${styles.node} ${selected ? styles.nodeSelected : ''}`}>
      {/* Node Resizer */}
      <NodeResizer
        isVisible={selected}
        minWidth={320}
        minHeight={200}
        color={tokens.colorPaletteGreenBorder1}
      />

      {/* Top handle */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteGreenBackground2,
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
          backgroundColor: tokens.colorPaletteGreenBackground2,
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
          backgroundColor: tokens.colorPaletteGreenBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* Header */}
      <div className={styles.header}>
        <Text className={styles.headerTitle}>{data.name}</Text>
        <Badge appearance="filled" color="success" size="small" className={styles.badge}>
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
            placeholder="e.g., taskId"
          />
        </div>

        {/* Task Subject */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Subject</Label>
          <Input
            size="small"
            value={subject}
            onChange={handleSubjectChange}
            placeholder="Task subject"
          />
        </div>

        {/* Assign To */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Assign To</Label>
          <Input
            size="small"
            value={assignTo}
            onChange={handleAssignToChange}
            placeholder="User or team"
          />
        </div>

        {/* Due Days Offset */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Due in Days</Label>
          <Input
            size="small"
            type="number"
            value={dueDaysOffset.toString()}
            onChange={handleDueDaysChange}
            placeholder="0"
          />
        </div>
      </div>

      {/* Bottom handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorPaletteGreenBackground2,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />
    </div>
  );
};
