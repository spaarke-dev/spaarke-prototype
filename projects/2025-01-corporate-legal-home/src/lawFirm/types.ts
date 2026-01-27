/**
 * Law Firm specific type definitions
 * Following ADR-021 Fluent UI v9 patterns
 *
 * Note: Law Firm workspace views the SAME data as Corporate workspace,
 * but from the outside counsel perspective
 */

import type { Matter, CriticalDate, PracticeArea, MatterHealthScore } from '../types';

/**
 * Extended Matter view from Law Firm perspective
 * Includes billing and team information
 */
export interface FirmMatter extends Matter {
  clientName: string;
  leadAttorney: string;
  billingAttorney: string;
  hoursBilled: number;
  hoursRemaining: number;
  budgetAmount: number;
  billedAmount: number;
  wipAmount: number; // Work in progress
  lastInvoiceDate?: Date;
  nextInvoiceDue?: Date;
  realization: number; // Percentage
}

/**
 * Time entry for billing
 */
export interface TimeEntry {
  id: string;
  matterId: string;
  matterName: string;
  clientName: string;
  attorney: string;
  date: Date;
  hours: number;
  rate: number;
  amount: number;
  description: string;
  status: 'draft' | 'submitted' | 'approved' | 'billed';
  billable: boolean;
}

/**
 * Attorney team member
 */
export interface Attorney {
  id: string;
  name: string;
  role: 'Partner' | 'Senior Associate' | 'Associate' | 'Paralegal';
  practiceAreas: PracticeArea[];
  utilizationRate: number; // Percentage
  billableHoursTarget: number;
  billableHoursActual: number;
  realizationRate: number;
  avatarUrl?: string;
}

/**
 * Client organization
 */
export interface Client {
  id: string;
  name: string;
  industry: string;
  relationshipPartner: string;
  activeMatters: number;
  totalBilled: number;
  outstandingAR: number; // Accounts receivable
  status: 'active' | 'inactive';
}

/**
 * Invoice for client billing
 */
export interface Invoice {
  id: string;
  invoiceNumber: string;
  matterId: string;
  matterName: string;
  clientId: string;
  clientName: string;
  issueDate: Date;
  dueDate: Date;
  amount: number;
  status: 'draft' | 'pending' | 'sent' | 'paid' | 'overdue';
  timeEntries: number;
  expenses: number;
}

/**
 * Client communication artifact
 * Focus on communication history (documents, emails, Teams chats)
 */
export interface ClientCommunication {
  id: string;
  matterId: string;
  matterName: string;
  clientName: string;
  type: 'document' | 'email' | 'teams-chat' | 'status-update';
  subject: string;
  from: string;
  date: Date;
  documentType?: 'brief' | 'contract' | 'correspondence' | 'memo' | 'filing' | 'other';
  documentUrl?: string;
  teamsThreadId?: string;
  hasAttachments?: boolean;
  isUnread?: boolean;
  preview?: string;
}
