import type { Skill } from '../types/playbook';

/**
 * Mock Skills Library
 */
export const SKILLS: Skill[] = [
  {
    id: 'risk-detection',
    name: 'Risk Detection Heuristics',
    description: 'Pattern-based risk identification rules',
    category: 'Analysis',
  },
  {
    id: 'risk-severity',
    name: 'Risk Severity Rubric',
    description: 'Severity classification framework',
    category: 'Analysis',
  },
  {
    id: 'non-inference',
    name: 'Non-Inference / Evidence Rule',
    description: 'Ground conclusions in evidence',
    category: 'Reasoning',
  },
  {
    id: 'contract-structure',
    name: 'Contract Structure Recognition',
    description: 'Identify contract sections and clauses',
    category: 'Document',
  },
  {
    id: 'regulatory-compliance',
    name: 'Regulatory Compliance Rules',
    description: 'Compliance checking framework',
    category: 'Legal',
  },
  {
    id: 'license-analysis',
    name: 'Software License Analysis',
    description: 'Identify and analyze software licenses',
    category: 'Legal',
  },
  {
    id: 'financial-terms',
    name: 'Financial Terms Extraction',
    description: 'Extract monetary values and payment terms',
    category: 'Finance',
  },
  {
    id: 'party-identification',
    name: 'Party Identification',
    description: 'Identify contracting parties and roles',
    category: 'Document',
  },
];

/**
 * Get skill by ID
 */
export const getSkillById = (id: string): Skill | undefined => {
  return SKILLS.find((s) => s.id === id);
};

/**
 * Get skills by category
 */
export const getSkillsByCategory = (category: string): Skill[] => {
  return SKILLS.filter((s) => s.category === category);
};
