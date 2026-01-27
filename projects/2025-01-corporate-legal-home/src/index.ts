import type { ExperimentDefinition } from '../../../src/experiments/contracts';
import { CorporateLegalHome } from './CorporateLegalHome';
import { TabNavigationVariant } from './TabNavigationVariant';
import { LawFirmVariant } from './LawFirmVariant';

const experiment: ExperimentDefinition = {
  id: 'corporate-legal-home',
  name: 'Corporate Legal Home Page',
  description: 'Process-centric operational workspace for corporate counsel with action items, matter tracking, activity feed, and quick actions',
  created: '2025-01-27',
  status: 'Draft',
  type: 'Page',
  variants: [
    {
      id: 'default',
      name: 'Default - 4 Section Layout',
      Component: CorporateLegalHome,
    },
    {
      id: 'tab-navigation',
      name: 'Tab Navigation (Clean Overview)',
      Component: TabNavigationVariant,
    },
    {
      id: 'law-firm',
      name: 'Law Firm - Outside Counsel View',
      Component: LawFirmVariant,
    },
  ],
};

export default experiment;
