import type { ExperimentDefinition } from '../../../src/experiments/contracts';
import { UniversalQuickCreate } from './UniversalQuickCreate';

const experiment: ExperimentDefinition = {
  id: 'universal-quick-create-v3',
  name: 'Universal Quick Create v3',
  description: 'Fluent UI v9 compliant quick create form for Document records with file upload and AI summary',
  created: '2025-01-09',
  status: 'Draft',
  type: 'Component',
  variants: [
    {
      id: 'default',
      name: 'Default - Side Pane Flow',
      Component: UniversalQuickCreate,
    },
  ],
};

export default experiment;
