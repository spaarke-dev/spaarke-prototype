// Shared TypeScript types for Spaarke UX Prototype
import type { JSX } from 'react';

export interface NavItem {
  id: string;
  label: string;
  icon: JSX.Element;
  path: string;
}

export interface SidePane {
  id: string;
  title: string;
  icon: JSX.Element;
  component: React.ComponentType<SidePaneProps>;
  data?: Record<string, unknown>;
}

export interface SidePaneProps {
  onClose: () => void;
  onOpenDialog?: (dialogId: string, data?: Record<string, unknown>) => void;
}

export interface PaneManagerState {
  panes: SidePane[];
  activePane: string | null;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  company: string;
}

export interface Matter {
  id: string;
  matterNumber: string;
  matterTitle: string;
  name: string;
  description: string;
  clientName: string;
  clientId: string;
  status: 'active' | 'pending' | 'closed';
  practiceArea: string;
  responsibleAttorney: string;
  attorney2: string;
  openDate: string;
  createdOn: string;
  modifiedBy: string;
  modifiedOn: string;
  owner: string;
}

export interface Project {
  id: string;
  name: string;
  matterId: string;
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold';
  dueDate: string;
  assignee: string;
}

export interface Document {
  id: string;
  name: string;
  status: 'Active' | 'Draft' | 'Final';
  versionTag?: string;
  matterId: string;
  createdOn: string;
  modifiedDate: string;
  author: string;
}

export interface Email {
  id: string;
  subject: string;
  from: string;
  to: string;
  regarding: string;
  regardingId?: string;
  priority: 'Low' | 'Normal' | 'High';
  statusReason: 'Draft' | 'Sent' | 'Received' | 'Pending Send';
  modifiedOn: string;
  matterId: string;
}

export interface Budget {
  id: string;
  matterId: string;
  totalAmount: number;
  usedAmount: number;
  status: 'active' | 'exceeded' | 'complete';
}

export interface Invoice {
  id: string;
  matterId: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  dueDate: string;
  invoiceNumber: string;
}

export interface Account {
  id: string;
  name: string;
  mainPhone: string;
  city: string;
  primaryContact: string;
  primaryContactEmail: string;
  status: 'active' | 'inactive';
}
