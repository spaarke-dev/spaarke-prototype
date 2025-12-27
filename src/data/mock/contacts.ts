import type { Contact } from '@/types';

export const mockContacts: Contact[] = [
  {
    id: 'contact-1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@acmecorp.com',
    phone: '+1 (555) 123-4567',
    role: 'General Counsel',
    company: 'Acme Corporation',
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
