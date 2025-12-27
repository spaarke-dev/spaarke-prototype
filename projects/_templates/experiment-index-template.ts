import type { ExperimentDefinition } from '@/experiments/contracts';
import { VariantA } from './VariantA';
// import { VariantB } from './VariantB';

/**
 * Experiment: [EXPERIMENT NAME]
 *
 * [Brief description of what this experiment tests]
 */
const experiment: ExperimentDefinition = {
  id: 'YYYY-MM-feature-name',
  name: '[Experiment Name]',
  description: '[Brief description of the experiment]',
  created: 'YYYY-MM-DD',
  status: 'Draft',
  type: 'Component', // or 'Page'
  variants: [
    {
      id: 'variant-a',
      name: 'Variant A - [Description]',
      Component: VariantA,
    },
    // {
    //   id: 'variant-b',
    //   name: 'Variant B - [Description]',
    //   Component: VariantB,
    // },
  ],
  notes: 'Optional notes about the experiment',
};

export default experiment;
