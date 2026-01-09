/**
 * Validation error severity levels
 */
export enum ValidationSeverity {
  Error = 'error',
  Warning = 'warning',
  Info = 'info',
}

/**
 * Validation error for a specific field or node
 */
export interface ValidationError {
  id: string;
  nodeId?: string; // If error is specific to a node
  severity: ValidationSeverity;
  field?: string; // Specific field with error
  message: string;
  code: string; // Error code for programmatic handling
}

/**
 * Validation result for the entire playbook
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

/**
 * Validation rule codes
 */
export enum ValidationCode {
  // Required field errors
  MISSING_NAME = 'MISSING_NAME',
  MISSING_ACTION = 'MISSING_ACTION',
  MISSING_OUTPUT_VARIABLE = 'MISSING_OUTPUT_VARIABLE',
  MISSING_CONDITION = 'MISSING_CONDITION',

  // AI node specific
  MISSING_MODEL_DEPLOYMENT = 'MISSING_MODEL_DEPLOYMENT',
  NO_SCOPES_CONFIGURED = 'NO_SCOPES_CONFIGURED',

  // Output action specific
  MISSING_TASK_SUBJECT = 'MISSING_TASK_SUBJECT',
  MISSING_EMAIL_RECIPIENTS = 'MISSING_EMAIL_RECIPIENTS',
  MISSING_EMAIL_SUBJECT = 'MISSING_EMAIL_SUBJECT',

  // Graph structure
  CIRCULAR_DEPENDENCY = 'CIRCULAR_DEPENDENCY',
  INVALID_DEPENDENCY = 'INVALID_DEPENDENCY',
  ORPHANED_NODE = 'ORPHANED_NODE',
  NO_NODES = 'NO_NODES',

  // Variable references
  INVALID_VARIABLE_REFERENCE = 'INVALID_VARIABLE_REFERENCE',
  DUPLICATE_OUTPUT_VARIABLE = 'DUPLICATE_OUTPUT_VARIABLE',
  FORWARD_REFERENCE = 'FORWARD_REFERENCE',

  // Condition nodes
  INVALID_CONDITION_EXPRESSION = 'INVALID_CONDITION_EXPRESSION',
  MISSING_BRANCH_TARGET = 'MISSING_BRANCH_TARGET',
}
