import type { ExperimentDefinition } from './contracts';

/**
 * Experiment Registry
 *
 * This file contains explicit imports of all active experiments.
 *
 * To add a new experiment:
 * 1. Create your experiment under /projects/<experiment-name>/src/
 * 2. Export an ExperimentDefinition from /projects/<experiment-name>/src/index.ts
 * 3. Import it here and add to the experiments array
 *
 * Example:
 * ```ts
 * import multiStepDialog from '../../projects/2025-12-multi-step-dialog/src';
 * export const experiments: ExperimentDefinition[] = [multiStepDialog];
 * ```
 *
 * To remove/archive an experiment:
 * 1. Remove the import and array entry below
 * 2. Update the experiment's status to 'Archived' (or delete the folder)
 */

// Import experiments here:
import multiStepDialog from '../../projects/2025-12-multi-step-dialog/src';
import nodePlaybookBuilder from '../../projects/2025-01-node-playbook-builder/src';
import universalQuickCreateV3 from '../../projects/2025-01-universal-quick-create-v3/src';
import corporateLegalHome from '../../projects/2025-01-corporate-legal-home/src';
import billingIntelligence from '../../projects/financial-billing-analysis-module/src';
import navigationIcons from '../../projects/spaarke-navigation-icons/src';
import actionWorkspace from '../../projects/2026-03-action-workspace/src';
import logoAnimation from '../../projects/spaarke-logo-animation/src';

export const experiments: ExperimentDefinition[] = [
  // Add imported experiments here:
  multiStepDialog,
  nodePlaybookBuilder,
  universalQuickCreateV3,
  corporateLegalHome,
  billingIntelligence,
  navigationIcons,
  actionWorkspace,
  logoAnimation,
];
