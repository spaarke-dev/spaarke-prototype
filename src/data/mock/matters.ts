import type { Matter } from '@/types';

export const mockMatters: Matter[] = [
  {
    id: 'matter-1',
    name: 'Acme Corp v. Widget Inc',
    clientName: 'Acme Corporation',
    status: 'active',
    practiceArea: 'Litigation',
    responsibleAttorney: 'John Smith',
    openDate: '2024-01-15',
  },
  {
    id: 'matter-2',
    name: 'TechStartup Series A Financing',
    clientName: 'TechStartup Inc.',
    status: 'active',
    practiceArea: 'Corporate',
    responsibleAttorney: 'Jane Doe',
    openDate: '2024-02-20',
  },
  {
    id: 'matter-3',
    name: 'Global Finance Merger',
    clientName: 'Global Finance Ltd.',
    status: 'pending',
    practiceArea: 'M&A',
    responsibleAttorney: 'Robert Brown',
    openDate: '2024-03-10',
  },
  {
    id: 'matter-4',
    name: 'Wilson Estate Planning',
    clientName: 'James Wilson',
    status: 'closed',
    practiceArea: 'Estates',
    responsibleAttorney: 'Mary Johnson',
    openDate: '2023-11-05',
  },
];
