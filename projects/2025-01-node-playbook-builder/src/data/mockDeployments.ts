import type { ModelDeployment } from '../types/playbook';

/**
 * Mock AI Model Deployments
 */
export const MODEL_DEPLOYMENTS: ModelDeployment[] = [
  {
    id: 'gpt-4o-prod',
    name: 'GPT-4o Production',
    description: 'High quality, general purpose (default)',
    provider: 'Azure OpenAI',
    model: 'gpt-4o',
    isDefault: true,
  },
  {
    id: 'gpt-4o-mini-fast',
    name: 'GPT-4o-mini Fast',
    description: 'Fast, cost-effective for simple tasks',
    provider: 'Azure OpenAI',
    model: 'gpt-4o-mini',
  },
  {
    id: 'gpt-4o-mini-batch',
    name: 'GPT-4o-mini Batch',
    description: 'Async batch processing, lowest cost',
    provider: 'Azure OpenAI',
    model: 'gpt-4o-mini',
  },
  {
    id: 'o1-preview',
    name: 'O1 Preview',
    description: 'Advanced reasoning tasks',
    provider: 'Azure OpenAI',
    model: 'o1-preview',
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    description: 'Strong analytical capabilities',
    provider: 'Anthropic',
    model: 'claude-3-5-sonnet',
  },
];

/**
 * Get default model deployment
 */
export const getDefaultDeployment = (): ModelDeployment => {
  return MODEL_DEPLOYMENTS.find((d) => d.isDefault) || MODEL_DEPLOYMENTS[0];
};

/**
 * Get deployment by ID
 */
export const getDeploymentById = (id: string): ModelDeployment | undefined => {
  return MODEL_DEPLOYMENTS.find((d) => d.id === id);
};
