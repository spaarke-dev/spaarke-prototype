import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Label,
  Dropdown,
  Option,
} from '@fluentui/react-components';
import { usePlaybookStore } from '../../store/playbookStore';
import { MODEL_DEPLOYMENTS, getDefaultDeployment } from '../../data/mockDeployments';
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

interface AiSettingsSectionProps {
  node: PlaybookNode;
}

/**
 * AI Settings configuration section (AI nodes only)
 * Model deployment selection
 */
export const AiSettingsSection: React.FC<AiSettingsSectionProps> = ({ node }) => {
  const styles = useStyles();
  const updateNode = usePlaybookStore((state) => state.updateNode);

  const currentDeploymentId = node.aiSettings?.modelDeploymentId || getDefaultDeployment().id;
  const currentDeployment = MODEL_DEPLOYMENTS.find((d) => d.id === currentDeploymentId);

  const handleModelChange = (_event: unknown, data: { optionValue?: string }) => {
    if (data.optionValue) {
      updateNode(node.id, {
        aiSettings: {
          ...node.aiSettings,
          modelDeploymentId: data.optionValue,
        },
      });
    }
  };

  return (
    <div className={styles.section}>
      <Text className={styles.sectionTitle}>AI Settings</Text>

      {/* Model deployment */}
      <div className={styles.field}>
        <Label htmlFor="node-model" required>
          Model Deployment
        </Label>
        <Dropdown
          id="node-model"
          placeholder="Select model"
          value={currentDeployment?.name || ''}
          selectedOptions={[currentDeploymentId]}
          onOptionSelect={handleModelChange}
        >
          {MODEL_DEPLOYMENTS.map((deployment) => (
            <Option key={deployment.id} value={deployment.id} text={deployment.name}>
              <div>
                <div>{deployment.name}</div>
                <Text className={styles.helpText}>{deployment.description}</Text>
              </div>
            </Option>
          ))}
        </Dropdown>
        <Text className={styles.helpText}>
          {currentDeployment?.provider} • {currentDeployment?.model}
        </Text>
      </div>
    </div>
  );
};
