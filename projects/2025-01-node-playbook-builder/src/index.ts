import type { ExperimentDefinition } from '../../../src/experiments/contracts';
import { NodePlaybookBuilder } from './NodePlaybookBuilder';

const experiment: ExperimentDefinition = {
  id: '2025-01-node-playbook-builder',
  name: 'Node-Based Playbook Builder',
  description:
    'Visual graph editor for designing AI-powered playbooks with actions, conditions, and flows',
  created: '2025-01-07',
  status: 'Draft',
  type: 'Component',
  variants: [
    {
      id: 'variant-a',
      name: 'Full-Featured Builder (Phase 1: MVP)',
      Component: NodePlaybookBuilder,
    },
  ],
  notes:
    'Phase 1 includes basic graph editing: add nodes, connect edges, move nodes, select nodes. Uses React Flow + Zustand + Fluent UI v9.',
};

export default experiment;
