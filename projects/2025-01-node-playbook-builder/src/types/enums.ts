/**
 * Action types for playbook nodes
 * Aligned with V2 design specification
 */
export enum ActionType {
  // AI Actions (0-9)
  AiAnalysis = 0,
  AiCompletion = 1,
  AiEmbedding = 2,

  // Rule & Data Actions (10-19)
  RuleEngine = 10,
  Calculation = 11,
  DataTransform = 12,

  // Output Actions (20-29)
  CreateTask = 20,
  SendEmail = 21,
  UpdateRecord = 22,
  CallWebhook = 23,

  // Control Flow (30-39)
  Condition = 30,
  Parallel = 31,
  Wait = 32,
}

/**
 * Human-readable labels for action types
 */
export const ActionTypeLabels: Record<ActionType, string> = {
  [ActionType.AiAnalysis]: 'AI Analysis',
  [ActionType.AiCompletion]: 'AI Completion',
  [ActionType.AiEmbedding]: 'AI Embedding',
  [ActionType.RuleEngine]: 'Rule Engine',
  [ActionType.Calculation]: 'Calculation',
  [ActionType.DataTransform]: 'Data Transform',
  [ActionType.CreateTask]: 'Create Task',
  [ActionType.SendEmail]: 'Send Email',
  [ActionType.UpdateRecord]: 'Update Record',
  [ActionType.CallWebhook]: 'Call Webhook',
  [ActionType.Condition]: 'Condition',
  [ActionType.Parallel]: 'Parallel',
  [ActionType.Wait]: 'Wait',
};

/**
 * Playbook execution mode
 */
export enum PlaybookMode {
  Legacy = 'Legacy',
  NodeBased = 'NodeBased',
}

/**
 * Output types for playbook nodes
 * Defines what kind of output a node produces
 */
export enum OutputType {
  Document = 0,
  Email = 1,
  Event = 2,
  Queue = 3,
  Record = 4,
}

/**
 * Human-readable labels for output types
 */
export const OutputTypeLabels: Record<OutputType, string> = {
  [OutputType.Document]: 'Document',
  [OutputType.Email]: 'Email',
  [OutputType.Event]: 'Event',
  [OutputType.Queue]: 'Queue',
  [OutputType.Record]: 'Record',
};
