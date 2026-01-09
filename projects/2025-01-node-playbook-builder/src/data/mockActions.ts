import { ActionType } from '../types/enums';
import type { ActionDefinition } from '../types/playbook';

/**
 * AI Analysis Actions
 */
export const AI_ANALYSIS_ACTIONS: ActionDefinition[] = [
  {
    id: 'extract-entities',
    name: 'Extract Entities',
    actionType: ActionType.AiAnalysis,
    description: 'Extract key entities from document',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
  {
    id: 'analyze-clauses',
    name: 'Analyze Clauses',
    actionType: ActionType.AiAnalysis,
    description: 'Identify and analyze contract clauses',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
  {
    id: 'detect-risks',
    name: 'Detect Risks',
    actionType: ActionType.AiAnalysis,
    description: 'Identify risks and issues in document',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
  {
    id: 'generate-summary',
    name: 'Generate Summary',
    actionType: ActionType.AiAnalysis,
    description: 'Create document summary',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
  {
    id: 'compare-standards',
    name: 'Compare to Standards',
    actionType: ActionType.AiAnalysis,
    description: 'Compare against reference positions',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
];

/**
 * AI Completion Actions
 */
export const AI_COMPLETION_ACTIONS: ActionDefinition[] = [
  {
    id: 'custom-prompt',
    name: 'Custom AI Prompt',
    actionType: ActionType.AiCompletion,
    description: 'Raw LLM call with custom template',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
  {
    id: 'generate-text',
    name: 'Generate Text',
    actionType: ActionType.AiCompletion,
    description: 'Generate formatted text response',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: true,
  },
];

/**
 * Output Actions
 */
export const CREATE_TASK_ACTIONS: ActionDefinition[] = [
  {
    id: 'create-task',
    name: 'Create Task',
    actionType: ActionType.CreateTask,
    description: 'Create Dataverse task record',
    requiredFields: ['name', 'outputVariable', 'subject'],
    supportsScopes: false,
  },
];

export const SEND_EMAIL_ACTIONS: ActionDefinition[] = [
  {
    id: 'send-email',
    name: 'Send Email',
    actionType: ActionType.SendEmail,
    description: 'Send notification email',
    requiredFields: ['name', 'outputVariable', 'recipients', 'subject'],
    supportsScopes: false,
  },
];

export const UPDATE_RECORD_ACTIONS: ActionDefinition[] = [
  {
    id: 'update-record',
    name: 'Update Record',
    actionType: ActionType.UpdateRecord,
    description: 'Update Dataverse entity',
    requiredFields: ['name', 'outputVariable', 'entityType', 'recordId'],
    supportsScopes: false,
  },
];

/**
 * Control Flow Actions
 */
export const CONDITION_ACTIONS: ActionDefinition[] = [
  {
    id: 'condition',
    name: 'Condition',
    actionType: ActionType.Condition,
    description: 'If/else branching logic',
    requiredFields: ['name', 'outputVariable', 'condition'],
    supportsScopes: false,
  },
];

export const WAIT_ACTIONS: ActionDefinition[] = [
  {
    id: 'wait-approval',
    name: 'Wait for Approval',
    actionType: ActionType.Wait,
    description: 'Human approval gate',
    requiredFields: ['name', 'outputVariable'],
    supportsScopes: false,
  },
];

/**
 * Get all actions by action type
 */
export const ACTION_CATALOG: Record<ActionType, ActionDefinition[]> = {
  [ActionType.AiAnalysis]: AI_ANALYSIS_ACTIONS,
  [ActionType.AiCompletion]: AI_COMPLETION_ACTIONS,
  [ActionType.AiEmbedding]: [],
  [ActionType.RuleEngine]: [],
  [ActionType.Calculation]: [],
  [ActionType.DataTransform]: [],
  [ActionType.CreateTask]: CREATE_TASK_ACTIONS,
  [ActionType.SendEmail]: SEND_EMAIL_ACTIONS,
  [ActionType.UpdateRecord]: UPDATE_RECORD_ACTIONS,
  [ActionType.CallWebhook]: [],
  [ActionType.Condition]: CONDITION_ACTIONS,
  [ActionType.Parallel]: [],
  [ActionType.Wait]: WAIT_ACTIONS,
};

/**
 * Get actions for a specific action type
 */
export const getActionsByType = (actionType: ActionType): ActionDefinition[] => {
  return ACTION_CATALOG[actionType] || [];
};

/**
 * Get action definition by ID
 */
export const getActionById = (actionId: string): ActionDefinition | undefined => {
  return Object.values(ACTION_CATALOG)
    .flat()
    .find((action) => action.id === actionId);
};

/**
 * Get all actions (flattened)
 */
export const getAllActions = (): ActionDefinition[] => {
  return Object.values(ACTION_CATALOG).flat();
};
