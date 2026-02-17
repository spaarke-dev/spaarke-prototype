import type { ExperimentDefinition } from '../../../src/experiments/contracts';
import { IconWorkflow } from './IconWorkflow';

const experiment: ExperimentDefinition = {
  id: 'spaarke-navigation-icons',
  name: 'Spaarke Navigation Icons',
  description:
    'Icon management workflow: catalog requirements, search Fluent UI v2 icons via MCP, build visual inventory, and prepare Dataverse export mappings for all Spaarke entities and navigation items.',
  created: '2026-02-16',
  status: 'Draft',
  type: 'Page',
  variants: [
    {
      id: 'workflow',
      name: 'Icon Workflow',
      Component: IconWorkflow,
    },
  ],
  notes:
    'Uses FluentUI Icons MCP server (@keenmate/fluentui-icons-mcp) for icon search and SVG retrieval. ' +
    'Data sourced from both the prototype (spaarke-prototype) and the real application (C:/code_files/spaarke).',
};

export default experiment;
