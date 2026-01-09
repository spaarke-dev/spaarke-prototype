import React, { useState } from 'react';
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
  Button,
} from '@fluentui/react-components';
import { ChevronDown20Regular, ChevronUp20Regular } from '@fluentui/react-icons';
import type { PlaybookNode } from '../../types/playbook';
import { ActionTypeLabels } from '../../types/enums';
import { usePlaybookStore } from '../../store/playbookStore';
import { getActionsByType } from '../../data/mockActions';
import { MODEL_DEPLOYMENTS } from '../../data/mockDeployments';
import { SKILLS } from '../../data/mockSkills';
import { TOOLS } from '../../data/mockTools';
import { KNOWLEDGE_SOURCES } from '../../data/mockKnowledge';

const useStyles = makeStyles({
  node: {
    backgroundColor: tokens.colorNeutralBackground1,
    border: `2px solid ${tokens.colorBrandStroke1}`,
    borderRadius: tokens.borderRadiusSmall,
    boxShadow: tokens.shadow8,
  },
  nodeSelected: {
    borderColor: tokens.colorBrandStroke2,
    boxShadow: tokens.shadow16,
  },
  header: {
    backgroundColor: tokens.colorBrandBackground,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
  },
  headerTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForegroundOnBrand,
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
  expandButton: {
    width: '100%',
    justifyContent: 'space-between',
  },
  section: {
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    paddingTop: tokens.spacingVerticalS,
  },
  badge: {
    flexShrink: 0,
  },
});

export const AiAnalysisNode: React.FC<NodeProps<PlaybookNode>> = ({ data, selected }) => {
  const styles = useStyles();
  const [expanded, setExpanded] = useState(false);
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

  const handleModelChange = (_event: unknown, option: { optionValue?: string }) => {
    if (option.optionValue) {
      updateNode(data.id, {
        aiSettings: { ...data.aiSettings, modelDeploymentId: option.optionValue },
      });
    }
  };

  const handleSkillsChange = (_event: unknown, option: { selectedOptions: string[] }) => {
    updateNode(data.id, {
      scopes: { ...data.scopes, skills: option.selectedOptions },
    });
  };

  const handleToolsChange = (_event: unknown, option: { selectedOptions: string[] }) => {
    updateNode(data.id, {
      scopes: {
        ...data.scopes,
        tools: option.selectedOptions.map((toolId) => ({ toolId })),
      },
    });
  };

  const handleKnowledgeChange = (_event: unknown, option: { selectedOptions: string[] }) => {
    updateNode(data.id, {
      scopes: { ...data.scopes, knowledge: option.selectedOptions },
    });
  };

  const currentModel = MODEL_DEPLOYMENTS.find(
    (d) => d.id === data.aiSettings?.modelDeploymentId
  );

  return (
    <div className={`${styles.node} ${selected ? styles.nodeSelected : ''}`}>
      {/* Node Resizer */}
      <NodeResizer
        isVisible={selected}
        minWidth={320}
        minHeight={200}
        color={tokens.colorBrandStroke1}
      />

      {/* Top handle */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{
          width: '14px',
          height: '14px',
          backgroundColor: tokens.colorBrandBackground,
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
          backgroundColor: tokens.colorBrandBackground,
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
          backgroundColor: tokens.colorBrandBackground,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />

      {/* Header */}
      <div className={styles.header}>
        <Text className={styles.headerTitle}>{data.name}</Text>
        <Badge appearance="filled" color="brand" size="small" className={styles.badge}>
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
            placeholder="e.g., results"
          />
        </div>

        {/* Model */}
        <div className={styles.field}>
          <Label className={styles.fieldLabel}>Model</Label>
          <Dropdown
            size="small"
            placeholder="Select model"
            value={currentModel?.name || ''}
            selectedOptions={data.aiSettings?.modelDeploymentId ? [data.aiSettings.modelDeploymentId] : []}
            onOptionSelect={handleModelChange}
          >
            {MODEL_DEPLOYMENTS.map((deployment) => (
              <Option key={deployment.id} value={deployment.id}>
                {deployment.name}
              </Option>
            ))}
          </Dropdown>
        </div>

        {/* Expandable Scopes Section */}
        <div className={styles.section}>
          <Button
            appearance="subtle"
            size="small"
            icon={expanded ? <ChevronUp20Regular /> : <ChevronDown20Regular />}
            iconPosition="after"
            onClick={() => setExpanded(!expanded)}
            className={styles.expandButton}
          >
            Scopes (Skills: {data.scopes.skills.length}, Tools: {data.scopes.tools.length}, Knowledge: {data.scopes.knowledge.length})
          </Button>

          {expanded && (
            <>
              <div className={styles.field} style={{ marginTop: tokens.spacingVerticalS }}>
                <Label className={styles.fieldLabel}>Skills</Label>
                <Dropdown
                  size="small"
                  multiselect
                  placeholder="Select skills"
                  selectedOptions={data.scopes.skills}
                  onOptionSelect={handleSkillsChange}
                >
                  {SKILLS.map((skill) => (
                    <Option key={skill.id} value={skill.id}>
                      {skill.name}
                    </Option>
                  ))}
                </Dropdown>
              </div>

              <div className={styles.field}>
                <Label className={styles.fieldLabel}>Tools</Label>
                <Dropdown
                  size="small"
                  multiselect
                  placeholder="Select tools"
                  selectedOptions={data.scopes.tools.map((t) => t.toolId)}
                  onOptionSelect={handleToolsChange}
                >
                  {TOOLS.map((tool) => (
                    <Option key={tool.id} value={tool.id}>
                      {tool.name}
                    </Option>
                  ))}
                </Dropdown>
              </div>

              <div className={styles.field}>
                <Label className={styles.fieldLabel}>Knowledge</Label>
                <Dropdown
                  size="small"
                  multiselect
                  placeholder="Select knowledge"
                  selectedOptions={data.scopes.knowledge}
                  onOptionSelect={handleKnowledgeChange}
                >
                  {KNOWLEDGE_SOURCES.map((knowledge) => (
                    <Option key={knowledge.id} value={knowledge.id}>
                      {knowledge.name}
                    </Option>
                  ))}
                </Dropdown>
              </div>
            </>
          )}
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
          backgroundColor: tokens.colorBrandBackground,
          border: `3px solid ${tokens.colorNeutralBackground1}`,
          cursor: 'crosshair',
        }}
      />
    </div>
  );
};
