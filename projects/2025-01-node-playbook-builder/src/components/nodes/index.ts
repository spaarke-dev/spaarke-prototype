import { NodeTypes } from 'reactflow';
import { ActionType } from '../../types/enums';
import { AiAnalysisNode } from './AiAnalysisNode';
import { CreateTaskNode } from './CreateTaskNode';
import { ConditionNode } from './ConditionNode';

/**
 * React Flow node type registry
 * Maps ActionType to React component
 */
export const nodeTypes: NodeTypes = {
  [ActionType.AiAnalysis]: AiAnalysisNode,
  [ActionType.AiCompletion]: AiAnalysisNode, // Reuse AI Analysis for now
  [ActionType.CreateTask]: CreateTaskNode,
  [ActionType.SendEmail]: CreateTaskNode, // Reuse CreateTask for now
  [ActionType.UpdateRecord]: CreateTaskNode, // Reuse CreateTask for now
  [ActionType.CallWebhook]: CreateTaskNode, // Reuse CreateTask for now
  [ActionType.Condition]: ConditionNode,
  // Default fallback for other types
  default: AiAnalysisNode,
};

export { BaseNode } from './BaseNode';
export { AiAnalysisNode } from './AiAnalysisNode';
export { CreateTaskNode } from './CreateTaskNode';
export { ConditionNode } from './ConditionNode';
