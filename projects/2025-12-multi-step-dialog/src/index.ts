import type { ExperimentDefinition } from '../../../src/experiments/contracts';
import { VariantA } from './VariantA';

/**
 * Experiment: Multi-Step Dialog Pattern
 *
 * Explores different approaches to implementing multi-step wizard dialogs
 * for complex data entry workflows like creating matters, documents, or projects.
 */
const experiment: ExperimentDefinition = {
  id: '2025-12-multi-step-dialog',
  name: 'Multi-Step Dialog Pattern',
  description: 'Explore wizard dialog patterns for complex data entry workflows',
  created: '2025-12-27',
  status: 'Draft',
  type: 'Component',
  variants: [
    {
      id: 'variant-a',
      name: 'Variant A - Linear Wizard',
      Component: VariantA,
    },
    // Future: Add Variant B - Tabs Style Navigation
  ],
  notes: 'Initial implementation with step indicator, progress bar, and summary review',
};

export default experiment;
