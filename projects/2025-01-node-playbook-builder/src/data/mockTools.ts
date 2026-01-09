import type { Tool, ToolParameter } from '../types/playbook';

/**
 * Mock Tools Library
 */
export const TOOLS: Tool[] = [
  {
    id: 'entity-extractor',
    name: 'EntityExtractorHandler',
    description: 'Extracts named entities from text',
    handler: 'Spaarke.Tools.EntityExtractorHandler',
    parameters: [
      {
        name: 'entityTypes',
        type: 'string',
        required: false,
        description: 'Comma-separated entity types to extract',
      },
    ],
  },
  {
    id: 'clause-analyzer',
    name: 'ClauseAnalyzerHandler',
    description: 'Analyzes contract clauses',
    handler: 'Spaarke.Tools.ClauseAnalyzerHandler',
    parameters: [
      {
        name: 'clauseTypes',
        type: 'string',
        required: false,
        description: 'Specific clause types to focus on',
      },
    ],
  },
  {
    id: 'risk-detector',
    name: 'RiskDetectorHandler',
    description: 'Detects risks in documents',
    handler: 'Spaarke.Tools.RiskDetectorHandler',
    parameters: [
      {
        name: 'riskCategories',
        type: 'string',
        required: false,
        description: 'Categories of risk to detect',
      },
      {
        name: 'threshold',
        type: 'number',
        required: false,
        description: 'Confidence threshold (0-1)',
        defaultValue: 0.7,
      },
    ],
  },
  {
    id: 'clause-comparison',
    name: 'ClauseComparisonHandler',
    description: 'Compares clauses against standards',
    handler: 'Spaarke.Tools.ClauseComparisonHandler',
  },
  {
    id: 'summary-handler',
    name: 'SummaryHandler',
    description: 'Generates document summaries',
    handler: 'Spaarke.Tools.SummaryHandler',
    parameters: [
      {
        name: 'maxLength',
        type: 'number',
        required: false,
        description: 'Maximum summary length in words',
        defaultValue: 250,
      },
    ],
  },
  {
    id: 'date-extractor',
    name: 'DateExtractorHandler',
    description: 'Extracts dates from text',
    handler: 'Spaarke.Tools.DateExtractorHandler',
  },
  {
    id: 'doc-classifier',
    name: 'DocumentClassifierHandler',
    description: 'Classifies document types',
    handler: 'Spaarke.Tools.DocumentClassifierHandler',
  },
];

/**
 * Get tool by ID
 */
export const getToolById = (id: string): Tool | undefined => {
  return TOOLS.find((t) => t.id === id);
};
