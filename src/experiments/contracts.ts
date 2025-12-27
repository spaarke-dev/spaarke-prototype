import type { ComponentType } from 'react';

/**
 * Experiment Status
 * - Draft: Work in progress, not ready for review
 * - Review: Ready for stakeholder review
 * - Approved: Approved for promotion to canonical
 * - Archived: Experiment complete, patterns extracted or discarded
 */
export type ExperimentStatus = 'Draft' | 'Review' | 'Approved' | 'Archived';

/**
 * Experiment Type
 * - Page: Full page layout experiment
 * - Component: Standalone component experiment (dialog, card, pane, etc.)
 */
export type ExperimentType = 'Page' | 'Component';

/**
 * A single variant within an experiment
 */
export interface ExperimentVariant {
  /** Unique identifier for this variant (e.g., 'variant-a', 'variant-b') */
  id: string;
  /** Display name for the variant (e.g., 'Variant A - Tabs Layout') */
  name: string;
  /** The React component to render for this variant */
  Component: ComponentType;
}

/**
 * Definition of an experiment
 */
export interface ExperimentDefinition {
  /** Unique identifier matching the folder name (e.g., '2025-12-multi-step-dialog') */
  id: string;
  /** Human-readable name for the experiment */
  name: string;
  /** Brief description of what this experiment tests */
  description: string;
  /** Date created in YYYY-MM-DD format */
  created: string;
  /** Current status of the experiment */
  status: ExperimentStatus;
  /** Type of experiment */
  type: ExperimentType;
  /** Available variants to compare */
  variants: ExperimentVariant[];
  /** Optional notes about the experiment */
  notes?: string;
}

/**
 * Sandbox container size presets
 */
export type SandboxSize = 'full' | 'record-page' | 'dialog' | 'side-pane';

export const SANDBOX_SIZES: Record<SandboxSize, { width: string; label: string }> = {
  'full': { width: '100%', label: 'Full Width' },
  'record-page': { width: '1200px', label: 'Record Page Width' },
  'dialog': { width: '600px', label: 'Dialog Width' },
  'side-pane': { width: '400px', label: 'Side Pane Width' },
};
