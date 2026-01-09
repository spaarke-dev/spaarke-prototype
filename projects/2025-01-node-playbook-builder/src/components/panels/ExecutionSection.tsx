import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Input,
  Label,
  Textarea,
  Dropdown,
  Option,
} from '@fluentui/react-components';
import { usePlaybookStore } from '../../store/playbookStore';
import { ActionType } from '../../types/enums';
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
  helpText: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
});

interface ExecutionSectionProps {
  node: PlaybookNode;
}

/**
 * Execution configuration section
 * Dependencies, output variable, condition
 */
export const ExecutionSection: React.FC<ExecutionSectionProps> = ({ node }) => {
  const styles = useStyles();
  const updateNode = usePlaybookStore((state) => state.updateNode);
  const playbook = usePlaybookStore((state) => state.playbook);

  // Get available nodes for dependencies (excluding self)
  const availableNodes = playbook.nodes.filter((n) => n.id !== node.id);

  const handleOutputVariableChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNode(node.id, { outputVariable: e.target.value });
  };

  const handleDependenciesChange = (_event: unknown, data: { selectedOptions: string[] }) => {
    updateNode(node.id, { dependsOn: data.selectedOptions });
  };

  const handleConditionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateNode(node.id, { condition: e.target.value });
  };

  const isConditionNode = node.actionType === ActionType.Condition;

  return (
    <div className={styles.section}>
      <Text className={styles.sectionTitle}>Execution</Text>

      {/* Output variable */}
      <div className={styles.field}>
        <Label htmlFor="node-output" required>
          Output Variable
        </Label>
        <Input
          id="node-output"
          value={node.outputVariable}
          onChange={handleOutputVariableChange}
          placeholder="e.g., risks, entities, taskId"
        />
        <Text className={styles.helpText}>
          Variable name for referencing this node's output
        </Text>
      </div>

      {/* Dependencies */}
      <div className={styles.field}>
        <Label htmlFor="node-dependencies">Depends On</Label>
        <Dropdown
          id="node-dependencies"
          placeholder="Select dependencies"
          multiselect
          selectedOptions={node.dependsOn}
          onOptionSelect={handleDependenciesChange}
        >
          {availableNodes.map((n) => (
            <Option key={n.id} value={n.id} text={n.name}>
              {n.name}
            </Option>
          ))}
        </Dropdown>
        <Text className={styles.helpText}>
          Nodes that must complete before this node executes
        </Text>
      </div>

      {/* Condition (for Condition nodes) */}
      {isConditionNode && (
        <div className={styles.field}>
          <Label htmlFor="node-condition" required>
            Condition Expression
          </Label>
          <Textarea
            id="node-condition"
            value={node.condition || ''}
            onChange={handleConditionChange}
            placeholder="e.g., {{risks.highCount}} > 0"
            rows={3}
          />
          <Text className={styles.helpText}>
            Expression evaluated to determine true/false branch
          </Text>
        </div>
      )}
    </div>
  );
};
