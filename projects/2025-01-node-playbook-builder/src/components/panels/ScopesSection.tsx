import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Label,
  Dropdown,
  Option,
  Tag,
  TagGroup,
} from '@fluentui/react-components';
import { Dismiss12Regular } from '@fluentui/react-icons';
import { usePlaybookStore } from '../../store/playbookStore';
import { SKILLS } from '../../data/mockSkills';
import { TOOLS } from '../../data/mockTools';
import { KNOWLEDGE_SOURCES } from '../../data/mockKnowledge';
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
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalXS,
  },
});

interface ScopesSectionProps {
  node: PlaybookNode;
}

/**
 * Scopes configuration section (AI nodes only)
 * Skills, Tools, Knowledge multi-select
 */
export const ScopesSection: React.FC<ScopesSectionProps> = ({ node }) => {
  const styles = useStyles();
  const updateNode = usePlaybookStore((state) => state.updateNode);

  const handleSkillsChange = (_event: unknown, data: { selectedOptions: string[] }) => {
    updateNode(node.id, {
      scopes: {
        ...node.scopes,
        skills: data.selectedOptions,
      },
    });
  };

  const handleToolsChange = (_event: unknown, data: { selectedOptions: string[] }) => {
    updateNode(node.id, {
      scopes: {
        ...node.scopes,
        tools: data.selectedOptions.map((toolId) => ({ toolId })),
      },
    });
  };

  const handleKnowledgeChange = (_event: unknown, data: { selectedOptions: string[] }) => {
    updateNode(node.id, {
      scopes: {
        ...node.scopes,
        knowledge: data.selectedOptions,
      },
    });
  };

  const handleRemoveSkill = (skillId: string) => {
    updateNode(node.id, {
      scopes: {
        ...node.scopes,
        skills: node.scopes.skills.filter((s) => s !== skillId),
      },
    });
  };

  const handleRemoveTool = (toolId: string) => {
    updateNode(node.id, {
      scopes: {
        ...node.scopes,
        tools: node.scopes.tools.filter((t) => t.toolId !== toolId),
      },
    });
  };

  const handleRemoveKnowledge = (knowledgeId: string) => {
    updateNode(node.id, {
      scopes: {
        ...node.scopes,
        knowledge: node.scopes.knowledge.filter((k) => k !== knowledgeId),
      },
    });
  };

  return (
    <div className={styles.section}>
      <Text className={styles.sectionTitle}>Scopes</Text>

      {/* Skills */}
      <div className={styles.field}>
        <Label htmlFor="node-skills">Skills</Label>
        <Dropdown
          id="node-skills"
          placeholder="Select skills"
          multiselect
          selectedOptions={node.scopes.skills}
          onOptionSelect={handleSkillsChange}
        >
          {SKILLS.map((skill) => (
            <Option key={skill.id} value={skill.id} text={skill.name}>
              {skill.name}
            </Option>
          ))}
        </Dropdown>
        {node.scopes.skills.length > 0 && (
          <TagGroup className={styles.tags}>
            {node.scopes.skills.map((skillId) => {
              const skill = SKILLS.find((s) => s.id === skillId);
              return (
                <Tag
                  key={skillId}
                  dismissible
                  dismissIcon={{ onClick: () => handleRemoveSkill(skillId) }}
                  size="small"
                >
                  {skill?.name || skillId}
                </Tag>
              );
            })}
          </TagGroup>
        )}
      </div>

      {/* Tools */}
      <div className={styles.field}>
        <Label htmlFor="node-tools">Tools</Label>
        <Dropdown
          id="node-tools"
          placeholder="Select tools"
          multiselect
          selectedOptions={node.scopes.tools.map((t) => t.toolId)}
          onOptionSelect={handleToolsChange}
        >
          {TOOLS.map((tool) => (
            <Option key={tool.id} value={tool.id} text={tool.name}>
              {tool.name}
            </Option>
          ))}
        </Dropdown>
        {node.scopes.tools.length > 0 && (
          <TagGroup className={styles.tags}>
            {node.scopes.tools.map((toolBinding) => {
              const tool = TOOLS.find((t) => t.id === toolBinding.toolId);
              return (
                <Tag
                  key={toolBinding.toolId}
                  dismissible
                  dismissIcon={{ onClick: () => handleRemoveTool(toolBinding.toolId) }}
                  size="small"
                >
                  {tool?.name || toolBinding.toolId}
                </Tag>
              );
            })}
          </TagGroup>
        )}
      </div>

      {/* Knowledge */}
      <div className={styles.field}>
        <Label htmlFor="node-knowledge">Knowledge</Label>
        <Dropdown
          id="node-knowledge"
          placeholder="Select knowledge sources"
          multiselect
          selectedOptions={node.scopes.knowledge}
          onOptionSelect={handleKnowledgeChange}
        >
          {KNOWLEDGE_SOURCES.map((knowledge) => (
            <Option key={knowledge.id} value={knowledge.id} text={knowledge.name}>
              {knowledge.name}
            </Option>
          ))}
        </Dropdown>
        {node.scopes.knowledge.length > 0 && (
          <TagGroup className={styles.tags}>
            {node.scopes.knowledge.map((knowledgeId) => {
              const knowledge = KNOWLEDGE_SOURCES.find((k) => k.id === knowledgeId);
              return (
                <Tag
                  key={knowledgeId}
                  dismissible
                  dismissIcon={{ onClick: () => handleRemoveKnowledge(knowledgeId) }}
                  size="small"
                >
                  {knowledge?.name || knowledgeId}
                </Tag>
              );
            })}
          </TagGroup>
        )}
      </div>
    </div>
  );
};
