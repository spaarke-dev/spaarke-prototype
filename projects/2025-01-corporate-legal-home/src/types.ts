/**
 * Type definitions for Corporate Legal Home Page
 * Following ADR-021 Fluent UI v9 patterns
 */

import { tokens } from '@fluentui/react-components';

export type MatterStatus = 'onTrack' | 'warning' | 'critical';
export type ProjectStatus = 'planning' | 'active' | 'onHold' | 'completed';
export type ActionItemType = 'invoice' | 'budget' | 'proposal' | 'exception' | 'assignment';
export type ActivityType = 'document' | 'invoice' | 'status' | 'analysis';
export type PracticeArea = 'Litigation' | 'IP' | 'Corporate' | 'Employment' | 'Regulatory' | 'Real Estate' | 'Privacy' | 'Antitrust';
export type MatterHealthScore = 'excellent' | 'good' | 'fair' | 'poor';

/**
 * Represents a legal matter being managed
 */
export interface Matter {
  id: string;
  name: string;
  type: string; // e.g., "Patent Litigation", "M&A Due Diligence"
  practiceArea: PracticeArea;
  firm: string;
  budgetUsed: number; // Percentage 0-100
  status: MatterStatus;
  healthScore: MatterHealthScore;
  lastActivity: Date;
  nextCriticalDate?: CriticalDate;
}

/**
 * Represents a legal project being managed
 */
export interface Project {
  id: string;
  name: string;
  type: string; // e.g., "Contract Playbook", "Compliance Program", "Process Improvement"
  practiceArea: PracticeArea;
  owner: string; // Internal attorney or department
  budgetUsed: number; // Percentage 0-100
  status: ProjectStatus;
  healthScore: MatterHealthScore;
  startDate: Date;
  targetDate: Date;
  lastActivity: Date;
}

/**
 * Represents a critical deadline for a matter
 */
export interface CriticalDate {
  id: string;
  matterId: string;
  matterName: string;
  date: Date;
  type: string; // e.g., "Filing Deadline", "Statute of Limitations", "Hearing", "Discovery Cutoff"
  description: string;
  daysUntil: number;
  priority: 'high' | 'medium' | 'low';
}

/**
 * Represents an action item requiring user decision
 */
export interface ActionItem {
  id: string;
  type: ActionItemType;
  description: string;
  source: string; // Firm or system name
  ageInDays: number;
  matterId?: string; // Optional reference to related matter
  priority: 'high' | 'medium' | 'low';
}

/**
 * Represents a recent activity in the collaboration feed
 */
export interface Activity {
  id: string;
  type: ActivityType;
  description: string;
  matterName: string;
  actor: string;
  timestamp: Date;
  matterId: string;
}

/**
 * Represents a law firm
 */
export interface LawFirm {
  id: string;
  name: string;
  primaryContact?: string;
}

/**
 * Status labels and colors for matters
 */
export const MatterStatusConfig = {
  onTrack: {
    label: 'On Track',
    color: 'success' as const,
  },
  warning: {
    label: 'Warning',
    color: 'warning' as const,
  },
  critical: {
    label: 'Critical',
    color: 'danger' as const,
  },
};

/**
 * Status labels and colors for projects
 */
export const ProjectStatusConfig = {
  planning: {
    label: 'Planning',
    color: 'informative' as const,
  },
  active: {
    label: 'Active',
    color: 'success' as const,
  },
  onHold: {
    label: 'On Hold',
    color: 'warning' as const,
  },
  completed: {
    label: 'Completed',
    color: 'subtle' as const,
  },
};

/**
 * Health score configuration
 */
export const HealthScoreConfig = {
  excellent: {
    label: 'Excellent',
    score: 90,
    color: 'success' as const,
    icon: '●',
  },
  good: {
    label: 'Good',
    score: 75,
    color: 'success' as const,
    icon: '●',
  },
  fair: {
    label: 'Fair',
    score: 60,
    color: 'warning' as const,
    icon: '●',
  },
  poor: {
    label: 'Poor',
    score: 40,
    color: 'danger' as const,
    icon: '●',
  },
};

/**
 * Practice area colors
 */
export const PracticeAreaConfig: Record<PracticeArea, { color: string }> = {
  Litigation: { color: tokens.colorPaletteRedBackground2 },
  IP: { color: tokens.colorPalettePurpleBackground2 },
  Corporate: { color: tokens.colorPaletteBlueBackground2 },
  Employment: { color: tokens.colorPaletteGreenBackground2 },
  Regulatory: { color: tokens.colorPaletteOrangeBackground2 },
  'Real Estate': { color: tokens.colorPaletteTealBackground2 },
  Privacy: { color: tokens.colorPalettePinkBackground2 },
  Antitrust: { color: tokens.colorPaletteYellowBackground2 },
};

/**
 * Action item type icons and labels
 */
export const ActionItemTypeConfig = {
  invoice: {
    label: 'Invoice Review',
    icon: 'ReceiptMoney',
  },
  budget: {
    label: 'Budget Approval',
    icon: 'Money',
  },
  proposal: {
    label: 'Matter Proposal',
    icon: 'Document',
  },
  exception: {
    label: 'Exception Request',
    icon: 'Warning',
  },
  assignment: {
    label: 'Counsel Assignment',
    icon: 'Briefcase',
  },
};

/**
 * Activity type icons
 */
export const ActivityTypeConfig = {
  document: {
    icon: 'Document',
    color: 'brand' as const,
  },
  invoice: {
    icon: 'ReceiptMoney',
    color: 'success' as const,
  },
  status: {
    icon: 'Info',
    color: 'informative' as const,
  },
  analysis: {
    icon: 'Sparkle',
    color: 'important' as const,
  },
};
