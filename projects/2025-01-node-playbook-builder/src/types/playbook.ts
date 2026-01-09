import { ActionType, PlaybookMode } from './enums';

/**
 * Core playbook data model
 */
export interface Playbook {
  id: string;
  name: string;
  description: string;
  version: string;
  tags: string[];
  mode: PlaybookMode;
  nodes: PlaybookNode[];
  edges: Edge[];
  canvasViewport?: {
    x: number;
    y: number;
    zoom: number;
  };
}

/**
 * Playbook node representing an action in the workflow
 */
export interface PlaybookNode {
  id: string;
  name: string;
  actionId: string; // Reference to action from catalog
  actionType: ActionType;
  dependsOn: string[]; // Node IDs that must complete first
  outputVariable: string; // Name for downstream reference
  condition?: string; // Optional execution condition (e.g., "{{risks.highCount}} > 0")
  scopes: NodeScopes;
  aiSettings?: AiSettings; // For AI action types only
  position: { x: number; y: number }; // Canvas position
  config?: Record<string, unknown>; // Action-specific configuration
}

/**
 * Scopes for AI nodes (Skills, Tools, Knowledge)
 */
export interface NodeScopes {
  skills: string[];
  tools: ToolBinding[];
  knowledge: string[];
}

/**
 * Tool binding with parameters
 */
export interface ToolBinding {
  toolId: string;
  parameters?: Record<string, unknown>;
}

/**
 * AI-specific settings
 */
export interface AiSettings {
  modelDeploymentId: string;
  timeoutSeconds?: number;
  retryCount?: number;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Edge connecting two nodes (dependency or branch)
 */
export interface Edge {
  id: string;
  source: string; // Source node ID
  target: string; // Target node ID
  sourceHandle?: string; // For conditional branches: "true" | "false"
  label?: string;
}

/**
 * Action definition from catalog
 */
export interface ActionDefinition {
  id: string;
  name: string;
  actionType: ActionType;
  description: string;
  requiredFields?: string[];
  supportsScopes: boolean; // Whether this action supports Skills/Tools/Knowledge
  icon?: string;
}

/**
 * AI Model Deployment
 */
export interface ModelDeployment {
  id: string;
  name: string;
  description: string;
  provider: string; // e.g., "Azure OpenAI", "OpenAI"
  model: string; // e.g., "gpt-4o", "gpt-4o-mini"
  isDefault?: boolean;
}

/**
 * Skill definition
 */
export interface Skill {
  id: string;
  name: string;
  description: string;
  category?: string;
}

/**
 * Tool definition
 */
export interface Tool {
  id: string;
  name: string;
  description: string;
  handler: string; // Handler class name
  parameters?: ToolParameter[];
}

/**
 * Tool parameter definition
 */
export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object';
  required: boolean;
  description?: string;
  defaultValue?: unknown;
}

/**
 * Knowledge source definition
 */
export interface Knowledge {
  id: string;
  name: string;
  description: string;
  type: string; // e.g., "document", "database", "api"
}
