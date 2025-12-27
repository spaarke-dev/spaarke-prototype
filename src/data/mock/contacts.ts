import type { Contact, Account } from '@/types';

export const mockContacts: Contact[] = [
  {
    id: 'contact-1',
    name: 'Jonathan Smith',
    email: 'jonathan.smith@spaarke.com',
    phone: '+1 (555) 123-4567',
    role: 'Attorney',
    company: 'Spaarke Inc',
  },
  {
    id: 'contact-2',
    name: 'Michael Chen',
    email: 'mchen@techstartup.io',
    phone: '+1 (555) 234-5678',
    role: 'CEO',
    company: 'TechStartup Inc.',
  },
  {
    id: 'contact-3',
    name: 'Emily Rodriguez',
    email: 'emily.r@globalfinance.com',
    phone: '+1 (555) 345-6789',
    role: 'CFO',
    company: 'Global Finance Ltd.',
  },
  {
    id: 'contact-4',
    name: 'James Wilson',
    email: 'jwilson@lawfirm.com',
    phone: '+1 (555) 456-7890',
    role: 'Partner',
    company: 'Wilson & Associates',
  },
];

export const mockAccounts: Account[] = [
  {
    id: 'account-1',
    name: 'Spaarke Inc',
    mainPhone: '+1 (555) 100-0001',
    city: 'San Francisco',
    primaryContact: 'Jonathan Smith',
    primaryContactEmail: 'jonathan.smith@spaarke.com',
    status: 'active',
  },
  {
    id: 'account-2',
    name: 'TechStartup Inc.',
    mainPhone: '+1 (555) 200-0002',
    city: 'Austin',
    primaryContact: 'Michael Chen',
    primaryContactEmail: 'mchen@techstartup.io',
    status: 'active',
  },
  {
    id: 'account-3',
    name: 'Global Finance Ltd.',
    mainPhone: '+1 (555) 300-0003',
    city: 'New York',
    primaryContact: 'Emily Rodriguez',
    primaryContactEmail: 'emily.r@globalfinance.com',
    status: 'active',
  },
];
