import type { DataverseMapping } from './types';

/**
 * Dataverse entity-to-icon mappings using actual Spaarke entity names.
 * Updated as icons are selected and approved.
 */
export const dataverseMappings: DataverseMapping[] = [
  // ── Custom Spaarke Entities (sprk_) ──────────────────────────────
  {
    requirementId: 'entity-matter',
    entityLogicalName: 'sprk_matter',
    webResourceName: 'sprk_/icons/entity/matter.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-project',
    entityLogicalName: 'sprk_project',
    webResourceName: 'sprk_/icons/entity/project.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-invoice',
    entityLogicalName: 'sprk_invoice',
    webResourceName: 'sprk_/icons/entity/invoice.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-document',
    entityLogicalName: 'sprk_document',
    webResourceName: 'sprk_/icons/entity/document.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-container',
    entityLogicalName: 'sprk_container',
    webResourceName: 'sprk_/icons/entity/container.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-client',
    entityLogicalName: 'sprk_client',
    webResourceName: 'sprk_/icons/entity/client.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-kpiassessment',
    entityLogicalName: 'sprk_kpiassessment',
    webResourceName: 'sprk_/icons/entity/kpiassessment.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-gridconfig',
    entityLogicalName: 'sprk_gridconfiguration',
    webResourceName: 'sprk_/icons/entity/gridconfiguration.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-playbook',
    entityLogicalName: 'sprk_analysisplaybook',
    webResourceName: 'sprk_/icons/entity/analysisplaybook.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-playbooknode',
    entityLogicalName: 'sprk_playbooknode',
    webResourceName: 'sprk_/icons/entity/playbooknode.svg',
    usageType: 'entity',
  },

  // ── Standard Dataverse Entities ──────────────────────────────────
  {
    requirementId: 'entity-account',
    entityLogicalName: 'account',
    webResourceName: 'sprk_/icons/entity/account.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-contact',
    entityLogicalName: 'contact',
    webResourceName: 'sprk_/icons/entity/contact.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-email',
    entityLogicalName: 'email',
    webResourceName: 'sprk_/icons/entity/email.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-task',
    entityLogicalName: 'task',
    webResourceName: 'sprk_/icons/entity/task.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-appointment',
    entityLogicalName: 'appointment',
    webResourceName: 'sprk_/icons/entity/appointment.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-note',
    entityLogicalName: 'annotation',
    webResourceName: 'sprk_/icons/entity/annotation.svg',
    usageType: 'entity',
  },

  // ── Navigation (Sitemap) ─────────────────────────────────────────
  {
    requirementId: 'nav-home',
    webResourceName: 'sprk_/icons/nav/home.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-matters',
    webResourceName: 'sprk_/icons/nav/matters.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-projects',
    webResourceName: 'sprk_/icons/nav/projects.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-invoices',
    webResourceName: 'sprk_/icons/nav/invoices.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-events',
    webResourceName: 'sprk_/icons/nav/events.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-analyses',
    webResourceName: 'sprk_/icons/nav/analyses.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-documents',
    webResourceName: 'sprk_/icons/nav/documents.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-emails',
    webResourceName: 'sprk_/icons/nav/emails.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-accounts',
    webResourceName: 'sprk_/icons/nav/accounts.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-contacts',
    webResourceName: 'sprk_/icons/nav/contacts.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-teams',
    webResourceName: 'sprk_/icons/nav/teams.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-clients',
    webResourceName: 'sprk_/icons/nav/clients.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-playbooks',
    webResourceName: 'sprk_/icons/nav/playbooks.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-scorecard',
    webResourceName: 'sprk_/icons/nav/scorecard.svg',
    usageType: 'navigation',
  },
  {
    requirementId: 'nav-admin',
    webResourceName: 'sprk_/icons/nav/admin.svg',
    usageType: 'navigation',
  },

  // ── Command Bar Actions ───────────────────────────────────────────
  {
    requirementId: 'action-add',
    webResourceName: 'sprk_/icons/cmd/add.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-edit',
    webResourceName: 'sprk_/icons/cmd/edit.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-delete',
    webResourceName: 'sprk_/icons/cmd/delete.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-save',
    webResourceName: 'sprk_/icons/cmd/save.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-refresh',
    webResourceName: 'sprk_/icons/cmd/refresh.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-export',
    webResourceName: 'sprk_/icons/cmd/export.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-share',
    webResourceName: 'sprk_/icons/cmd/share.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-assign',
    webResourceName: 'sprk_/icons/cmd/assign.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-associate',
    webResourceName: 'sprk_/icons/cmd/associate.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-analyze',
    webResourceName: 'sprk_/icons/cmd/analyze.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-run-playbook',
    webResourceName: 'sprk_/icons/cmd/run-playbook.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-close',
    webResourceName: 'sprk_/icons/cmd/close.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-back',
    webResourceName: 'sprk_/icons/cmd/back.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-more',
    webResourceName: 'sprk_/icons/cmd/more.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-search',
    webResourceName: 'sprk_/icons/cmd/search.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-settings',
    webResourceName: 'sprk_/icons/cmd/settings.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-help',
    webResourceName: 'sprk_/icons/cmd/help.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-call',
    webResourceName: 'sprk_/icons/cmd/call.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-email',
    webResourceName: 'sprk_/icons/cmd/email.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-open-desktop',
    webResourceName: 'sprk_/icons/cmd/open-desktop.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-open-web',
    webResourceName: 'sprk_/icons/cmd/open-web.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-update-related',
    webResourceName: 'sprk_/icons/cmd/update-related.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-filter',
    webResourceName: 'sprk_/icons/cmd/filter.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-sort',
    webResourceName: 'sprk_/icons/cmd/sort.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-print',
    webResourceName: 'sprk_/icons/cmd/print.svg',
    usageType: 'command',
  },
  {
    requirementId: 'action-attach',
    webResourceName: 'sprk_/icons/cmd/attach.svg',
    usageType: 'command',
  },

  // ── Theme / UI Chrome ──────────────────────────────────────────────
  {
    requirementId: 'ui-theme-auto',
    webResourceName: 'sprk_/icons/cmd/theme-auto.svg',
    usageType: 'command',
  },
  {
    requirementId: 'ui-theme-dark',
    webResourceName: 'sprk_/icons/cmd/theme-dark.svg',
    usageType: 'command',
  },
  {
    requirementId: 'ui-theme-light',
    webResourceName: 'sprk_/icons/cmd/theme-light.svg',
    usageType: 'command',
  },
  {
    requirementId: 'ui-theme-menu',
    webResourceName: 'sprk_/icons/cmd/theme-menu.svg',
    usageType: 'command',
  },
  {
    requirementId: 'ui-nav-toggle',
    webResourceName: 'sprk_/icons/cmd/nav-toggle.svg',
    usageType: 'command',
  },

  // ── PCF Control Icons ──────────────────────────────────────────────
  {
    requirementId: 'pcf-analysis-builder',
    webResourceName: 'sprk_/icons/cmd/analysis-builder.svg',
    usageType: 'command',
  },
  {
    requirementId: 'pcf-semantic-search',
    webResourceName: 'sprk_/icons/cmd/semantic-search.svg',
    usageType: 'command',
  },
  {
    requirementId: 'pcf-document-viewer',
    webResourceName: 'sprk_/icons/cmd/document-viewer.svg',
    usageType: 'command',
  },
  {
    requirementId: 'pcf-playbook-builder',
    webResourceName: 'sprk_/icons/cmd/playbook-builder.svg',
    usageType: 'command',
  },
  {
    requirementId: 'pcf-grid-customizer',
    webResourceName: 'sprk_/icons/cmd/grid-customizer.svg',
    usageType: 'command',
  },

  // ── Status Indicators ────────────────────────────────────────────
  {
    requirementId: 'status-active',
    webResourceName: 'sprk_/icons/status/active.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-closed',
    webResourceName: 'sprk_/icons/status/closed.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-pending',
    webResourceName: 'sprk_/icons/status/pending.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-warning',
    webResourceName: 'sprk_/icons/status/warning.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-error',
    webResourceName: 'sprk_/icons/status/error.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-success',
    webResourceName: 'sprk_/icons/status/success.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-overdue',
    webResourceName: 'sprk_/icons/status/overdue.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-draft',
    webResourceName: 'sprk_/icons/status/draft.svg',
    usageType: 'status',
  },
  {
    requirementId: 'status-processing',
    webResourceName: 'sprk_/icons/status/processing.svg',
    usageType: 'status',
  },

  // ── Analysis Entities ──────────────────────────────────────────────
  {
    requirementId: 'entity-analysisaction',
    entityLogicalName: 'sprk_analysisaction',
    webResourceName: 'sprk_/icons/entity/analysisaction.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-analysisskill',
    entityLogicalName: 'sprk_analysisskill',
    webResourceName: 'sprk_/icons/entity/analysisskill.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-analysisknowledge',
    entityLogicalName: 'sprk_analysisknowledge',
    webResourceName: 'sprk_/icons/entity/analysisknowledge.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-analysistool',
    entityLogicalName: 'sprk_analysistool',
    webResourceName: 'sprk_/icons/entity/analysistool.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-analysisoutput',
    entityLogicalName: 'sprk_analysisoutput',
    webResourceName: 'sprk_/icons/entity/analysisoutput.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-analysisactiontype',
    entityLogicalName: 'sprk_analysisactiontype',
    webResourceName: 'sprk_/icons/entity/analysisactiontype.svg',
    usageType: 'entity',
  },

  // ── Configuration Entities ─────────────────────────────────────────
  {
    requirementId: 'entity-themeenforcer',
    entityLogicalName: 'sprk_themeenforcer',
    webResourceName: 'sprk_/icons/entity/themeenforcer.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-teamtemplate',
    entityLogicalName: 'sprk_teamtemplate',
    webResourceName: 'sprk_/icons/entity/teamtemplate.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-reportingentity',
    entityLogicalName: 'sprk_reportingentity',
    webResourceName: 'sprk_/icons/entity/reportingentity.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-reportingview',
    entityLogicalName: 'sprk_reportingview',
    webResourceName: 'sprk_/icons/entity/reportingview.svg',
    usageType: 'entity',
  },

  // ── Event Entities ─────────────────────────────────────────────────
  {
    requirementId: 'entity-eventtype',
    entityLogicalName: 'sprk_eventtype',
    webResourceName: 'sprk_/icons/entity/eventtype.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-eventset',
    entityLogicalName: 'sprk_eventset',
    webResourceName: 'sprk_/icons/entity/eventset.svg',
    usageType: 'entity',
  },

  // ── Field Mapping Entities ─────────────────────────────────────────
  {
    requirementId: 'entity-fieldmappingprofile',
    entityLogicalName: 'sprk_fieldmappingprofile',
    webResourceName: 'sprk_/icons/entity/fieldmappingprofile.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-fieldmappingrule',
    entityLogicalName: 'sprk_fieldmappingrule',
    webResourceName: 'sprk_/icons/entity/fieldmappingrule.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-recordtype',
    entityLogicalName: 'sprk_recordtype',
    webResourceName: 'sprk_/icons/entity/recordtype.svg',
    usageType: 'entity',
  },

  // ── Visuals Entities ───────────────────────────────────────────────
  {
    requirementId: 'entity-chartdefinition',
    entityLogicalName: 'sprk_chartdefinition',
    webResourceName: 'sprk_/icons/entity/chartdefinition.svg',
    usageType: 'entity',
  },
  {
    requirementId: 'entity-charttype',
    entityLogicalName: 'sprk_charttype',
    webResourceName: 'sprk_/icons/entity/charttype.svg',
    usageType: 'entity',
  },
];
