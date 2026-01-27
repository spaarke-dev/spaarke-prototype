/**
 * Mock data for Corporate Legal Home Page
 * Realistic test data for prototype demonstration
 */

import type { Matter, Project, ActionItem, Activity, LawFirm, CriticalDate } from '../types';

/**
 * Law firms used across the system
 */
export const mockFirms: LawFirm[] = [
  { id: 'firm-1', name: 'Smith & Co LLP', primaryContact: 'John Smith' },
  { id: 'firm-2', name: 'Jones LLP', primaryContact: 'Sarah Jones' },
  { id: 'firm-3', name: 'Williams Law', primaryContact: 'Robert Williams' },
  { id: 'firm-4', name: 'Davis Legal', primaryContact: 'Michael Davis' },
  { id: 'firm-5', name: 'Thompson Partners', primaryContact: 'Emily Thompson' },
  { id: 'firm-6', name: 'Chen & Associates', primaryContact: 'David Chen' },
];

/**
 * Active matters with budget and status tracking
 */
export const mockMatters: Matter[] = [
  {
    id: 'matter-1',
    name: 'Patent Litigation',
    type: 'Patent Litigation',
    practiceArea: 'IP',
    firm: 'Smith & Co LLP',
    budgetUsed: 85,
    status: 'warning',
    healthScore: 'fair',
    lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    nextCriticalDate: {
      id: 'date-1',
      matterId: 'matter-1',
      matterName: 'Patent Litigation',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      type: 'Filing Deadline',
      description: 'Patent Office response deadline',
      daysUntil: 7,
      priority: 'high',
    },
  },
  {
    id: 'matter-2',
    name: 'M&A Due Diligence',
    type: 'M&A Due Diligence',
    practiceArea: 'Corporate',
    firm: 'Jones LLP',
    budgetUsed: 52,
    status: 'onTrack',
    healthScore: 'good',
    lastActivity: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    nextCriticalDate: {
      id: 'date-2',
      matterId: 'matter-2',
      matterName: 'M&A Due Diligence',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
      type: 'Deal Close',
      description: 'Scheduled closing date',
      daysUntil: 14,
      priority: 'medium',
    },
  },
  {
    id: 'matter-3',
    name: 'Employment Investigation',
    type: 'Employment Investigation',
    practiceArea: 'Employment',
    firm: 'Williams Law',
    budgetUsed: 18,
    status: 'onTrack',
    healthScore: 'excellent',
    lastActivity: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
  },
  {
    id: 'matter-4',
    name: 'Regulatory Compliance Review',
    type: 'Regulatory Compliance Review',
    practiceArea: 'Regulatory',
    firm: 'Davis Legal',
    budgetUsed: 71,
    status: 'onTrack',
    healthScore: 'good',
    lastActivity: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    nextCriticalDate: {
      id: 'date-3',
      matterId: 'matter-4',
      matterName: 'Regulatory Compliance Review',
      date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
      type: 'Compliance Deadline',
      description: 'Regulatory filing due date',
      daysUntil: 21,
      priority: 'medium',
    },
  },
  {
    id: 'matter-5',
    name: 'Contract Dispute',
    type: 'Contract Litigation',
    practiceArea: 'Litigation',
    firm: 'Smith & Co LLP',
    budgetUsed: 93,
    status: 'critical',
    healthScore: 'poor',
    lastActivity: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    nextCriticalDate: {
      id: 'date-4',
      matterId: 'matter-5',
      matterName: 'Contract Dispute',
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      type: 'Hearing',
      description: 'Motion hearing in District Court',
      daysUntil: 3,
      priority: 'high',
    },
  },
  {
    id: 'matter-6',
    name: 'Real Estate Acquisition',
    type: 'Real Estate Transaction',
    practiceArea: 'Real Estate',
    firm: 'Thompson Partners',
    budgetUsed: 34,
    status: 'onTrack',
    healthScore: 'excellent',
    lastActivity: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    nextCriticalDate: {
      id: 'date-5',
      matterId: 'matter-6',
      matterName: 'Real Estate Acquisition',
      date: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 days from now
      type: 'Closing Date',
      description: 'Property closing scheduled',
      daysUntil: 28,
      priority: 'low',
    },
  },
  {
    id: 'matter-7',
    name: 'Data Privacy Assessment',
    type: 'Privacy Assessment',
    practiceArea: 'Privacy',
    firm: 'Chen & Associates',
    budgetUsed: 45,
    status: 'onTrack',
    healthScore: 'excellent',
    lastActivity: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
  },
  {
    id: 'matter-8',
    name: 'Antitrust Review',
    type: 'Antitrust Review',
    practiceArea: 'Antitrust',
    firm: 'Jones LLP',
    budgetUsed: 67,
    status: 'warning',
    healthScore: 'fair',
    lastActivity: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    nextCriticalDate: {
      id: 'date-6',
      matterId: 'matter-8',
      matterName: 'Antitrust Review',
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      type: 'Regulatory Review',
      description: 'DOJ review period ends',
      daysUntil: 10,
      priority: 'high',
    },
  },
];

/**
 * Active projects with tracking
 */
export const mockProjects: Project[] = [
  {
    id: 'project-1',
    name: 'Contract Playbook Development',
    type: 'Process Improvement',
    practiceArea: 'Corporate',
    owner: 'Sarah Mitchell',
    budgetUsed: 45,
    status: 'active',
    healthScore: 'good',
    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
    targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
    lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    id: 'project-2',
    name: 'GDPR Compliance Program',
    type: 'Compliance Program',
    practiceArea: 'Privacy',
    owner: 'David Chen',
    budgetUsed: 78,
    status: 'active',
    healthScore: 'fair',
    startDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000), // 120 days ago
    targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    lastActivity: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
  },
  {
    id: 'project-3',
    name: 'IP Portfolio Review',
    type: 'Strategic Initiative',
    practiceArea: 'IP',
    owner: 'Jennifer Lee',
    budgetUsed: 30,
    status: 'planning',
    healthScore: 'excellent',
    startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
    targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 180 days from now
    lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  },
  {
    id: 'project-4',
    name: 'Litigation Hold Process Redesign',
    type: 'Process Improvement',
    practiceArea: 'Litigation',
    owner: 'Michael Rodriguez',
    budgetUsed: 92,
    status: 'active',
    healthScore: 'poor',
    startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
    targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    lastActivity: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
  },
  {
    id: 'project-5',
    name: 'Employment Handbook Update',
    type: 'Document Update',
    practiceArea: 'Employment',
    owner: 'Lisa Anderson',
    budgetUsed: 65,
    status: 'active',
    healthScore: 'good',
    startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
    targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    lastActivity: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  },
  {
    id: 'project-6',
    name: 'Vendor Contract Standardization',
    type: 'Process Improvement',
    practiceArea: 'Corporate',
    owner: 'Robert Taylor',
    budgetUsed: 55,
    status: 'active',
    healthScore: 'good',
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    targetDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), // 120 days from now
    lastActivity: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
  },
  {
    id: 'project-7',
    name: 'Antitrust Training Program',
    type: 'Training Initiative',
    practiceArea: 'Antitrust',
    owner: 'Patricia Brown',
    budgetUsed: 40,
    status: 'planning',
    healthScore: 'excellent',
    startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
    targetDate: new Date(Date.now() + 150 * 24 * 60 * 60 * 1000), // 150 days from now
    lastActivity: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
  },
  {
    id: 'project-8',
    name: 'Real Estate Lease Database',
    type: 'System Implementation',
    practiceArea: 'Real Estate',
    owner: 'James Wilson',
    budgetUsed: 85,
    status: 'onHold',
    healthScore: 'fair',
    startDate: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000), // 75 days ago
    targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
    lastActivity: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 days ago
  },
];

/**
 * Pending action items requiring user decision
 */
export const mockActionItems: ActionItem[] = [
  {
    id: 'action-assign-1',
    type: 'assignment',
    description: 'Assign new employment discrimination matter to outside counsel',
    source: 'HR Department',
    ageInDays: 1,
    priority: 'high',
  },
  {
    id: 'action-assign-2',
    type: 'assignment',
    description: 'Assign GDPR compliance project to privacy law specialist',
    source: 'IT Compliance Team',
    ageInDays: 2,
    priority: 'high',
  },
  {
    id: 'action-1',
    type: 'invoice',
    description: 'Invoice #INV-2025-0127 for $45,250 requires review',
    source: 'Smith & Co LLP',
    ageInDays: 2,
    matterId: 'matter-1',
    priority: 'high',
  },
  {
    id: 'action-2',
    type: 'budget',
    description: 'Budget increase request for additional discovery work',
    source: 'Smith & Co LLP',
    ageInDays: 1,
    matterId: 'matter-5',
    priority: 'high',
  },
  {
    id: 'action-3',
    type: 'proposal',
    description: 'New matter proposal: International Trade Compliance',
    source: 'Jones LLP',
    ageInDays: 3,
    priority: 'medium',
  },
  {
    id: 'action-4',
    type: 'exception',
    description: 'Rate guideline exception request for senior partner time',
    source: 'Williams Law',
    ageInDays: 1,
    matterId: 'matter-3',
    priority: 'medium',
  },
  {
    id: 'action-5',
    type: 'invoice',
    description: 'Invoice #INV-2025-0124 for $12,800 pending approval',
    source: 'Thompson Partners',
    ageInDays: 4,
    matterId: 'matter-6',
    priority: 'low',
  },
  {
    id: 'action-6',
    type: 'budget',
    description: 'Quarterly budget review and reallocation request',
    source: 'Davis Legal',
    ageInDays: 2,
    matterId: 'matter-4',
    priority: 'medium',
  },
];

/**
 * Recent activity feed showing collaboration events
 */
export const mockActivities: Activity[] = [
  {
    id: 'activity-1',
    type: 'document',
    description: 'Expert Report - Dr. Johnson Analysis.pdf uploaded',
    matterName: 'Patent Litigation',
    actor: 'John Smith (Smith & Co LLP)',
    timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
    matterId: 'matter-1',
  },
  {
    id: 'activity-2',
    type: 'invoice',
    description: 'Invoice INV-2025-0127 submitted for review',
    matterName: 'Contract Dispute',
    actor: 'Sarah Jones (Jones LLP)',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    matterId: 'matter-5',
  },
  {
    id: 'activity-3',
    type: 'analysis',
    description: 'AI contract review completed - 23 issues identified',
    matterName: 'M&A Due Diligence',
    actor: 'System',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    matterId: 'matter-2',
  },
  {
    id: 'activity-4',
    type: 'status',
    description: 'Matter status changed to Warning (budget 85%)',
    matterName: 'Patent Litigation',
    actor: 'System',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    matterId: 'matter-1',
  },
  {
    id: 'activity-5',
    type: 'document',
    description: 'Settlement Agreement - Draft v3.docx uploaded',
    matterName: 'Employment Investigation',
    actor: 'Robert Williams (Williams Law)',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    matterId: 'matter-3',
  },
  {
    id: 'activity-6',
    type: 'document',
    description: 'Compliance Audit Report Q4 2024.pdf uploaded',
    matterName: 'Regulatory Compliance Review',
    actor: 'Michael Davis (Davis Legal)',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    matterId: 'matter-4',
  },
  {
    id: 'activity-7',
    type: 'status',
    description: 'Matter status changed to Critical (budget 93%)',
    matterName: 'Contract Dispute',
    actor: 'System',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    matterId: 'matter-5',
  },
  {
    id: 'activity-8',
    type: 'invoice',
    description: 'Invoice INV-2025-0124 submitted for approval',
    matterName: 'Real Estate Acquisition',
    actor: 'Emily Thompson (Thompson Partners)',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    matterId: 'matter-6',
  },
  {
    id: 'activity-9',
    type: 'document',
    description: 'Privacy Impact Assessment.xlsx uploaded',
    matterName: 'Data Privacy Assessment',
    actor: 'David Chen (Chen & Associates)',
    timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
    matterId: 'matter-7',
  },
  {
    id: 'activity-10',
    type: 'analysis',
    description: 'AI document classification completed - 45 documents processed',
    matterName: 'Antitrust Review',
    actor: 'System',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    matterId: 'matter-8',
  },
  {
    id: 'activity-11',
    type: 'document',
    description: 'Motion to Dismiss - Final Draft.pdf uploaded',
    matterName: 'Contract Dispute',
    actor: 'John Smith (Smith & Co LLP)',
    timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000), // 14 hours ago
    matterId: 'matter-5',
  },
  {
    id: 'activity-12',
    type: 'invoice',
    description: 'Invoice INV-2025-0122 paid',
    matterName: 'M&A Due Diligence',
    actor: 'Finance Department',
    timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 hours ago
    matterId: 'matter-2',
  },
  {
    id: 'activity-13',
    type: 'status',
    description: 'Budget review scheduled for next week',
    matterName: 'Antitrust Review',
    actor: 'Sarah Jones (Jones LLP)',
    timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000), // 20 hours ago
    matterId: 'matter-8',
  },
  {
    id: 'activity-14',
    type: 'document',
    description: 'Witness Interview Notes - Batch 2.docx uploaded',
    matterName: 'Employment Investigation',
    actor: 'Robert Williams (Williams Law)',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours ago
    matterId: 'matter-3',
  },
  {
    id: 'activity-15',
    type: 'analysis',
    description: 'AI risk assessment completed - Low risk identified',
    matterName: 'Real Estate Acquisition',
    actor: 'System',
    timestamp: new Date(Date.now() - 30 * 60 * 60 * 1000), // 30 hours ago
    matterId: 'matter-6',
  },
];

/**
 * Critical dates across all matters (sorted by date ascending)
 */
export const mockCriticalDates: CriticalDate[] = [
  {
    id: 'date-4',
    matterId: 'matter-5',
    matterName: 'Contract Dispute',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    type: 'Hearing',
    description: 'Motion hearing in District Court',
    daysUntil: 3,
    priority: 'high',
  },
  {
    id: 'date-1',
    matterId: 'matter-1',
    matterName: 'Patent Litigation',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    type: 'Filing Deadline',
    description: 'Patent Office response deadline',
    daysUntil: 7,
    priority: 'high',
  },
  {
    id: 'date-6',
    matterId: 'matter-8',
    matterName: 'Antitrust Review',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    type: 'Regulatory Review',
    description: 'DOJ review period ends',
    daysUntil: 10,
    priority: 'high',
  },
  {
    id: 'date-2',
    matterId: 'matter-2',
    matterName: 'M&A Due Diligence',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    type: 'Deal Close',
    description: 'Scheduled closing date',
    daysUntil: 14,
    priority: 'medium',
  },
  {
    id: 'date-3',
    matterId: 'matter-4',
    matterName: 'Regulatory Compliance Review',
    date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
    type: 'Compliance Deadline',
    description: 'Regulatory filing due date',
    daysUntil: 21,
    priority: 'medium',
  },
  {
    id: 'date-5',
    matterId: 'matter-6',
    matterName: 'Real Estate Acquisition',
    date: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 days from now
    type: 'Closing Date',
    description: 'Property closing scheduled',
    daysUntil: 28,
    priority: 'low',
  },
  {
    id: 'date-7',
    matterId: 'matter-3',
    matterName: 'Employment Investigation',
    date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days
    type: 'Investigation Report',
    description: 'Internal investigation findings due',
    daysUntil: 35,
    priority: 'medium',
  },
  {
    id: 'date-8',
    matterId: 'matter-7',
    matterName: 'Privacy Compliance',
    date: new Date(Date.now() + 42 * 24 * 60 * 60 * 1000), // 42 days
    type: 'Audit',
    description: 'Data privacy audit scheduled',
    daysUntil: 42,
    priority: 'low',
  },
  {
    id: 'date-9',
    matterId: 'matter-1',
    matterName: 'Patent Litigation',
    date: new Date(Date.now() + 49 * 24 * 60 * 60 * 1000), // 49 days
    type: 'Discovery Cutoff',
    description: 'Final discovery deadline',
    daysUntil: 49,
    priority: 'high',
  },
  {
    id: 'date-10',
    matterId: 'matter-4',
    matterName: 'Regulatory Compliance Review',
    date: new Date(Date.now() + 56 * 24 * 60 * 60 * 1000), // 56 days
    type: 'Regulatory Meeting',
    description: 'Meeting with regulatory body',
    daysUntil: 56,
    priority: 'medium',
  },
  {
    id: 'date-11',
    matterId: 'matter-2',
    matterName: 'M&A Due Diligence',
    date: new Date(Date.now() + 63 * 24 * 60 * 60 * 1000), // 63 days
    type: 'Board Approval',
    description: 'Board meeting for merger approval',
    daysUntil: 63,
    priority: 'high',
  },
  {
    id: 'date-12',
    matterId: 'matter-5',
    matterName: 'Contract Dispute',
    date: new Date(Date.now() + 70 * 24 * 60 * 60 * 1000), // 70 days
    type: 'Mediation',
    description: 'Settlement mediation session',
    daysUntil: 70,
    priority: 'medium',
  },
  {
    id: 'date-13',
    matterId: 'matter-8',
    matterName: 'Antitrust Review',
    date: new Date(Date.now() + 77 * 24 * 60 * 60 * 1000), // 77 days
    type: 'Response Filing',
    description: 'Response to DOJ inquiry due',
    daysUntil: 77,
    priority: 'high',
  },
  {
    id: 'date-14',
    matterId: 'matter-3',
    matterName: 'Employment Investigation',
    date: new Date(Date.now() + 84 * 24 * 60 * 60 * 1000), // 84 days
    type: 'Final Hearing',
    description: 'EEOC hearing scheduled',
    daysUntil: 84,
    priority: 'low',
  },
];
