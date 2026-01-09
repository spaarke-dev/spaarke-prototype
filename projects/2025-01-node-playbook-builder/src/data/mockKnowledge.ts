import type { Knowledge } from '../types/playbook';

/**
 * Mock Knowledge Sources Library
 */
export const KNOWLEDGE_SOURCES: Knowledge[] = [
  {
    id: 'risk-taxonomy',
    name: 'Risk Taxonomy',
    description: 'Comprehensive risk classification system',
    type: 'document',
  },
  {
    id: 'standard-licenses',
    name: 'Standard Software License Positions',
    description: 'Approved software license terms and positions',
    type: 'document',
  },
  {
    id: 'security-checklist',
    name: 'Security Requirements Checklist',
    description: 'Security and privacy requirements',
    type: 'document',
  },
  {
    id: 'oss-policy',
    name: 'Open Source Policy',
    description: 'Organization open source usage policy',
    type: 'document',
  },
  {
    id: 'regulatory-db',
    name: 'Regulatory Requirements Database',
    description: 'Industry regulatory compliance requirements',
    type: 'database',
  },
  {
    id: 'contract-templates',
    name: 'Contract Template Library',
    description: 'Standard contract templates and clauses',
    type: 'document',
  },
  {
    id: 'vendor-guidelines',
    name: 'Vendor Guidelines',
    description: 'Approved vendor terms and conditions',
    type: 'document',
  },
  {
    id: 'legal-precedents',
    name: 'Legal Precedents',
    description: 'Historical legal decisions and outcomes',
    type: 'database',
  },
];

/**
 * Get knowledge source by ID
 */
export const getKnowledgeById = (id: string): Knowledge | undefined => {
  return KNOWLEDGE_SOURCES.find((k) => k.id === id);
};

/**
 * Get knowledge sources by type
 */
export const getKnowledgeByType = (type: string): Knowledge[] => {
  return KNOWLEDGE_SOURCES.filter((k) => k.type === type);
};
