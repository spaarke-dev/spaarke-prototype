/**
 * Entity Icon Registry — single source of truth for entity-to-icon mappings.
 *
 * Maps Dataverse entity logical names to their Fluent UI icon components
 * and web resource paths. Used by:
 *   - NavRail (navigation icons)
 *   - Entity views, forms, and grids (record type icons)
 *   - Command bars and toolbars (action icons)
 *
 * All icons are 20px Regular style from @fluentui/react-icons.
 * Filled variants use the same name with "Filled" suffix.
 *
 * When adding a new entity:
 *   1. Add entry here with entityLogicalName and fluentComponent
 *   2. Update spaarke-icons repo (icon-manifest.json, SVG files)
 *   3. Run deploy/Import-SpaarkeIcons.ps1 to push to Dataverse
 */

import type { ComponentType } from 'react';
import {
  // Navigation
  Home20Regular,
  Briefcase20Regular,
  ClipboardTask20Regular,
  Receipt20Regular,
  CalendarLtr20Regular,
  DataTrending20Regular,
  Document20Regular,
  Mail20Regular,
  Building20Regular,
  People20Regular,
  PeopleTeam20Regular,
  PersonAccounts20Regular,
  Book20Regular,
  Gauge20Regular,
  Wrench20Regular,
  // Entity-specific
  Cube20Regular,
  TableEdit20Regular,
  Flow20Regular,
  Note20Regular,
  TaskListSquareLtr20Regular,
  CalendarPerson20Regular,
  // Analysis entities
  FlashPlay20Regular,
  Lightbulb20Regular,
  BookOpen20Regular,
  Toolbox20Regular,
  ClipboardDataBar20Regular,
  Tag20Regular,
  // Configuration entities
  ShieldLock20Regular,
  BookTemplate20Regular,
  Database20Regular,
  ChartMultiple20Regular,
  // Event entities
  CalendarStar20Regular,
  Collections20Regular,
  // Field Mapping entities
  ArrowsBidirectional20Regular,
  BranchFork20Regular,
  DocumentBulletList20Regular,
  // Visuals entities
  DataBarVertical20Regular,
  DataPie20Regular,
} from '@fluentui/react-icons';

export interface EntityIconEntry {
  /** Dataverse entity logical name (e.g., 'sprk_matter', 'account') */
  entityLogicalName: string;
  /** Human-readable display name */
  displayName: string;
  /** Fluent UI React component (20px Regular) */
  icon: ComponentType;
  /** Fluent UI component name string (for serialization/lookup) */
  fluentComponent: string;
  /** Dataverse web resource path */
  webResourceName: string;
  /** Icon category for grouping */
  category: 'custom' | 'standard' | 'analysis' | 'configuration' | 'events' | 'fieldMapping' | 'visuals';
}

/**
 * Complete entity-to-icon mapping registry.
 * Keyed by entity logical name for O(1) lookup.
 */
export const entityIconRegistry: Record<string, EntityIconEntry> = {
  // ── Custom Spaarke Entities ─────────────────────────────────────────
  sprk_matter: {
    entityLogicalName: 'sprk_matter',
    displayName: 'Matter',
    icon: Briefcase20Regular,
    fluentComponent: 'Briefcase20Regular',
    webResourceName: 'sprk_/icons/entity/matter.svg',
    category: 'custom',
  },
  sprk_project: {
    entityLogicalName: 'sprk_project',
    displayName: 'Project',
    icon: ClipboardTask20Regular,
    fluentComponent: 'ClipboardTask20Regular',
    webResourceName: 'sprk_/icons/entity/project.svg',
    category: 'custom',
  },
  sprk_invoice: {
    entityLogicalName: 'sprk_invoice',
    displayName: 'Invoice',
    icon: Receipt20Regular,
    fluentComponent: 'Receipt20Regular',
    webResourceName: 'sprk_/icons/entity/invoice.svg',
    category: 'custom',
  },
  sprk_document: {
    entityLogicalName: 'sprk_document',
    displayName: 'Document',
    icon: Document20Regular,
    fluentComponent: 'Document20Regular',
    webResourceName: 'sprk_/icons/entity/document.svg',
    category: 'custom',
  },
  sprk_container: {
    entityLogicalName: 'sprk_container',
    displayName: 'Container',
    icon: Cube20Regular,
    fluentComponent: 'Cube20Regular',
    webResourceName: 'sprk_/icons/entity/container.svg',
    category: 'custom',
  },
  sprk_client: {
    entityLogicalName: 'sprk_client',
    displayName: 'Client',
    icon: PersonAccounts20Regular,
    fluentComponent: 'PersonAccounts20Regular',
    webResourceName: 'sprk_/icons/entity/client.svg',
    category: 'custom',
  },
  sprk_kpiassessment: {
    entityLogicalName: 'sprk_kpiassessment',
    displayName: 'KPI Assessment',
    icon: Gauge20Regular,
    fluentComponent: 'Gauge20Regular',
    webResourceName: 'sprk_/icons/entity/kpiassessment.svg',
    category: 'custom',
  },
  sprk_gridconfiguration: {
    entityLogicalName: 'sprk_gridconfiguration',
    displayName: 'Grid Configuration',
    icon: TableEdit20Regular,
    fluentComponent: 'TableEdit20Regular',
    webResourceName: 'sprk_/icons/entity/gridconfiguration.svg',
    category: 'custom',
  },
  sprk_analysisplaybook: {
    entityLogicalName: 'sprk_analysisplaybook',
    displayName: 'Analysis Playbook',
    icon: Book20Regular,
    fluentComponent: 'Book20Regular',
    webResourceName: 'sprk_/icons/entity/playbook.svg',
    category: 'custom',
  },
  sprk_playbooknode: {
    entityLogicalName: 'sprk_playbooknode',
    displayName: 'Playbook Node',
    icon: Flow20Regular,
    fluentComponent: 'Flow20Regular',
    webResourceName: 'sprk_/icons/entity/playbooknode.svg',
    category: 'custom',
  },

  // ── Standard Dataverse Entities ────────────────────────────────────
  account: {
    entityLogicalName: 'account',
    displayName: 'Account',
    icon: Building20Regular,
    fluentComponent: 'Building20Regular',
    webResourceName: 'sprk_/icons/entity/account.svg',
    category: 'standard',
  },
  contact: {
    entityLogicalName: 'contact',
    displayName: 'Contact',
    icon: People20Regular,
    fluentComponent: 'People20Regular',
    webResourceName: 'sprk_/icons/entity/contact.svg',
    category: 'standard',
  },
  email: {
    entityLogicalName: 'email',
    displayName: 'Email',
    icon: Mail20Regular,
    fluentComponent: 'Mail20Regular',
    webResourceName: 'sprk_/icons/entity/email.svg',
    category: 'standard',
  },
  task: {
    entityLogicalName: 'task',
    displayName: 'Task',
    icon: TaskListSquareLtr20Regular,
    fluentComponent: 'TaskListSquareLtr20Regular',
    webResourceName: 'sprk_/icons/entity/task.svg',
    category: 'standard',
  },
  appointment: {
    entityLogicalName: 'appointment',
    displayName: 'Appointment',
    icon: CalendarPerson20Regular,
    fluentComponent: 'CalendarPerson20Regular',
    webResourceName: 'sprk_/icons/entity/appointment.svg',
    category: 'standard',
  },
  annotation: {
    entityLogicalName: 'annotation',
    displayName: 'Note',
    icon: Note20Regular,
    fluentComponent: 'Note20Regular',
    webResourceName: 'sprk_/icons/entity/annotation.svg',
    category: 'standard',
  },

  // ── Analysis Entities ──────────────────────────────────────────────
  sprk_analysisaction: {
    entityLogicalName: 'sprk_analysisaction',
    displayName: 'Analysis Action',
    icon: FlashPlay20Regular,
    fluentComponent: 'FlashPlay20Regular',
    webResourceName: 'sprk_/icons/entity/analysisaction.svg',
    category: 'analysis',
  },
  sprk_analysisskill: {
    entityLogicalName: 'sprk_analysisskill',
    displayName: 'Analysis Skill',
    icon: Lightbulb20Regular,
    fluentComponent: 'Lightbulb20Regular',
    webResourceName: 'sprk_/icons/entity/analysisskill.svg',
    category: 'analysis',
  },
  sprk_analysisknowledge: {
    entityLogicalName: 'sprk_analysisknowledge',
    displayName: 'Analysis Knowledge',
    icon: BookOpen20Regular,
    fluentComponent: 'BookOpen20Regular',
    webResourceName: 'sprk_/icons/entity/analysisknowledge.svg',
    category: 'analysis',
  },
  sprk_analysistool: {
    entityLogicalName: 'sprk_analysistool',
    displayName: 'Analysis Tool',
    icon: Toolbox20Regular,
    fluentComponent: 'Toolbox20Regular',
    webResourceName: 'sprk_/icons/entity/analysistool.svg',
    category: 'analysis',
  },
  sprk_analysisoutput: {
    entityLogicalName: 'sprk_analysisoutput',
    displayName: 'Analysis Output',
    icon: ClipboardDataBar20Regular,
    fluentComponent: 'ClipboardDataBar20Regular',
    webResourceName: 'sprk_/icons/entity/analysisoutput.svg',
    category: 'analysis',
  },
  sprk_analysisactiontype: {
    entityLogicalName: 'sprk_analysisactiontype',
    displayName: 'Analysis Action Type',
    icon: Tag20Regular,
    fluentComponent: 'Tag20Regular',
    webResourceName: 'sprk_/icons/entity/analysisactiontype.svg',
    category: 'analysis',
  },

  // ── Configuration Entities ─────────────────────────────────────────
  sprk_themeenforcer: {
    entityLogicalName: 'sprk_themeenforcer',
    displayName: 'Theme Enforcer',
    icon: ShieldLock20Regular,
    fluentComponent: 'ShieldLock20Regular',
    webResourceName: 'sprk_/icons/entity/themeenforcer.svg',
    category: 'configuration',
  },
  sprk_teamtemplate: {
    entityLogicalName: 'sprk_teamtemplate',
    displayName: 'Team Template',
    icon: BookTemplate20Regular,
    fluentComponent: 'BookTemplate20Regular',
    webResourceName: 'sprk_/icons/entity/teamtemplate.svg',
    category: 'configuration',
  },
  sprk_reportingentity: {
    entityLogicalName: 'sprk_reportingentity',
    displayName: 'Reporting Entity',
    icon: Database20Regular,
    fluentComponent: 'Database20Regular',
    webResourceName: 'sprk_/icons/entity/reportingentity.svg',
    category: 'configuration',
  },
  sprk_reportingview: {
    entityLogicalName: 'sprk_reportingview',
    displayName: 'Reporting View',
    icon: ChartMultiple20Regular,
    fluentComponent: 'ChartMultiple20Regular',
    webResourceName: 'sprk_/icons/entity/reportingview.svg',
    category: 'configuration',
  },

  // ── Event Entities ─────────────────────────────────────────────────
  sprk_eventtype: {
    entityLogicalName: 'sprk_eventtype',
    displayName: 'Event Type',
    icon: CalendarStar20Regular,
    fluentComponent: 'CalendarStar20Regular',
    webResourceName: 'sprk_/icons/entity/eventtype.svg',
    category: 'events',
  },
  sprk_eventset: {
    entityLogicalName: 'sprk_eventset',
    displayName: 'Event Set',
    icon: Collections20Regular,
    fluentComponent: 'Collections20Regular',
    webResourceName: 'sprk_/icons/entity/eventset.svg',
    category: 'events',
  },

  // ── Field Mapping Entities ─────────────────────────────────────────
  sprk_fieldmappingprofile: {
    entityLogicalName: 'sprk_fieldmappingprofile',
    displayName: 'Field Mapping Profile',
    icon: ArrowsBidirectional20Regular,
    fluentComponent: 'ArrowsBidirectional20Regular',
    webResourceName: 'sprk_/icons/entity/fieldmappingprofile.svg',
    category: 'fieldMapping',
  },
  sprk_fieldmappingrule: {
    entityLogicalName: 'sprk_fieldmappingrule',
    displayName: 'Field Mapping Rule',
    icon: BranchFork20Regular,
    fluentComponent: 'BranchFork20Regular',
    webResourceName: 'sprk_/icons/entity/fieldmappingrule.svg',
    category: 'fieldMapping',
  },
  sprk_recordtype: {
    entityLogicalName: 'sprk_recordtype',
    displayName: 'Record Type',
    icon: DocumentBulletList20Regular,
    fluentComponent: 'DocumentBulletList20Regular',
    webResourceName: 'sprk_/icons/entity/recordtype.svg',
    category: 'fieldMapping',
  },

  // ── Visuals Entities ───────────────────────────────────────────────
  sprk_chartdefinition: {
    entityLogicalName: 'sprk_chartdefinition',
    displayName: 'Chart Definition',
    icon: DataBarVertical20Regular,
    fluentComponent: 'DataBarVertical20Regular',
    webResourceName: 'sprk_/icons/entity/chartdefinition.svg',
    category: 'visuals',
  },
  sprk_charttype: {
    entityLogicalName: 'sprk_charttype',
    displayName: 'Chart Type',
    icon: DataPie20Regular,
    fluentComponent: 'DataPie20Regular',
    webResourceName: 'sprk_/icons/entity/charttype.svg',
    category: 'visuals',
  },
};

/**
 * Look up an entity's icon by its logical name.
 * Returns undefined if the entity is not in the registry.
 */
export function getEntityIcon(entityLogicalName: string): EntityIconEntry | undefined {
  return entityIconRegistry[entityLogicalName];
}

/**
 * Get all entities in a specific category.
 */
export function getEntitiesByCategory(category: EntityIconEntry['category']): EntityIconEntry[] {
  return Object.values(entityIconRegistry).filter(e => e.category === category);
}
