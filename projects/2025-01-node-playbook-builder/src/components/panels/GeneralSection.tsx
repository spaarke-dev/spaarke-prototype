import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Input,
  Label,
  Dropdown,
  Option,
  Badge,
} from '@fluentui/react-components';
import { usePlaybookStore } from '../../store/playbookStore';
import { ActionTypeLabels } from '../../types/enums';
import { getActionsByType } from '../../data/mockActions';
import type { PlaybookNode } from '../../types/playbook';

const useStyles = makeStyles({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  sectionTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    marginBottom: tokens.spacingVerticalS,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
});

interface GeneralSectionProps {
  node: PlaybookNode;
}

/**
 * General configuration section
 * Node name, action selection, action type display
 */
export const GeneralSection: React.FC<GeneralSectionProps> = ({ node }) => {
  const styles = useStyles();
  const updateNode = usePlaybookStore((state) => state.updateNode);

  const actions = getActionsByType(node.actionType);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNode(node.id, { name: e.target.value });
  };

  const handleActionChange = (_event: unknown, data: { optionValue?: string }) => {
    if (data.optionValue) {
      updateNode(node.id, { actionId: data.optionValue });
    }
  };

  return (
    <div className={styles.section}>
      <Text className={styles.sectionTitle}>General</Text>

      {/* Node name */}
      <div className={styles.field}>
        <Label htmlFor="node-name" required>
          Node Name
        </Label>
        <Input
          id="node-name"
          value={node.name}
          onChange={handleNameChange}
          placeholder="Enter node name"
        />
      </div>

      {/* Action type badge */}
      <div className={styles.field}>
        <Label>Action Type</Label>
        <Badge appearance="filled" color="brand" size="medium">
          {ActionTypeLabels[node.actionType]}
        </Badge>
      </div>

      {/* Action selection */}
      <div className={styles.field}>
        <Label htmlFor="node-action" required>
          Action
        </Label>
        <Dropdown
          id="node-action"
          placeholder="Select action"
          value={actions.find((a) => a.id === node.actionId)?.name || ''}
          selectedOptions={node.actionId ? [node.actionId] : []}
          onOptionSelect={handleActionChange}
        >
          {actions.map((action) => (
            <Option key={action.id} value={action.id} text={action.name}>
              {action.name}
            </Option>
          ))}
        </Dropdown>
      </div>
    </div>
  );
};
