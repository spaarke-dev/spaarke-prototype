/**
 * Access-model factory — the R2 two-tier authorization model (NFR-08) in mock.
 *
 * External Access Platform R2 (spec FR-07/FR-08/FR-09, NFR-08). This ONE file
 * models the TWO independent tiers the launcher + admin screens read. They are
 * SEPARATE store entities on purpose — Tier-1 module access never implies
 * Tier-2 record visibility (the whole point of NFR-08):
 *
 *   Tier-1  `sprk_moduleentitlement`   "which module cards a user sees"
 *           - internal (workforce): Entra App Role (FrontDoorUser) OR the
 *             "any authenticated workforce user" org-wide fallback (FR-08)
 *           - external (CIAM): per-Contact curated grant (FR-09)
 *           → the launcher (task 001) reads these to gate module cards (FR-02)
 *
 *   Tier-2  `sprk_externalrecordaccess`  "which RECORDS within a module"
 *           - Outside Counsel / Assigned Work: per-record participation grant
 *             (R1 entity, Project-shaped)
 *           - (Legal Front Door's Tier-2 predicate is `requester == caller` on
 *             sprk_servicerequest, NOT a participation row — see
 *             `sprk_servicerequest.ts`. So a Front-Door-only user has Tier-1
 *             entitlement with ZERO Tier-2 participation rows: NFR-08 in data.)
 *
 * # Why one file, two entities (deviation from one-entity-per-file convention)
 *
 * The POML output line names a single "{module-entitlement / sprk_externalrecordaccess}"
 * factory, and FR-07's production schema shape (new entity vs join keyed to
 * Contact/App-Role) is an OPEN owner decision (spec Unresolved §, deferred to
 * production task 020). Keeping both tiers here, as distinct store keys, models
 * the relationship honestly without prejudging that production schema.
 *
 * # Sandbox-only
 *
 * Lives in spaarke-prototype/_infra/seed/. Production code never imports it.
 * Mock-only. `sprk_moduleentitlement` is a PROTOTYPE-ONLY mock entity — it does
 * not exist in production Dataverse yet (FR-07 open). `sprk_externalrecordaccess`
 * mirrors the real R1 entity name so task-003 binding transfers.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SeedStore } from "../../mocks/xrm";

/** Module ids — MUST match the task-001 experiment catalog (src/mockData.ts). */
export const MODULE_ID = {
  AssignedWork: "assigned-work",
  LegalFrontDoor: "legal-front-door",
  EBilling: "e-billing",
} as const;

/** Plane the entitlement was granted through (identity plane is invisible in UI). */
export type EntitlementPlane = "workforce" | "ciam";

/**
 * How a Tier-1 entitlement was resolved (server-truth source). Mirrors the
 * production resolver seams (FR-08 App Role / FR-09 per-Contact) so the admin
 * grant/revoke view can render provenance.
 */
export type EntitlementSource =
  | "approle" // internal, Entra App Role (e.g. FrontDoorUser) — FR-08
  | "workforce-fallback" // internal, "any authenticated workforce user" — FR-08
  | "contact-grant"; // external, per-Contact curated grant — FR-09

// ── Tier-1: module entitlement ───────────────────────────────────────────────

export interface ModuleEntitlementOverrides {
  sprk_moduleentitlementid?: string;
  /** Principal GUID — a sprk_contact (external) or systemuser (internal). */
  sprk_principalid?: string;
  /** "contact" | "systemuser" — which table the principal lives in. */
  sprk_principaltype?: "contact" | "systemuser";
  sprk_moduleid?: string;
  sprk_plane?: EntitlementPlane;
  sprk_source?: EntitlementSource;
  /** App Role name when source === "approle" (e.g. "FrontDoorUser"). */
  sprk_approle?: string | null;
  statecode?: 0 | 1;
  statuscode?: number;
  createdon?: string;
  modifiedon?: string;
}

function generateGuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function makeModuleEntitlement(overrides: ModuleEntitlementOverrides = {}): any {
  const now = new Date();
  return {
    sprk_moduleentitlementid: overrides.sprk_moduleentitlementid ?? generateGuid(),
    sprk_principalid: overrides.sprk_principalid ?? null,
    sprk_principaltype: overrides.sprk_principaltype ?? "contact",
    sprk_moduleid: overrides.sprk_moduleid ?? MODULE_ID.AssignedWork,
    sprk_plane: overrides.sprk_plane ?? "ciam",
    sprk_source: overrides.sprk_source ?? "contact-grant",
    sprk_approle: overrides.sprk_approle ?? null,
    statecode: overrides.statecode ?? 0,
    statuscode: overrides.statuscode ?? 1,
    createdon: overrides.createdon ?? now.toISOString(),
    modifiedon: overrides.modifiedon ?? now.toISOString(),
  };
}

// ── Tier-2: record participation (R1 sprk_externalrecordaccess) ───────────────

export interface ExternalRecordAccessOverrides {
  sprk_externalrecordaccessid?: string;
  /** Contact GUID this grant is for (participation is Contact-scoped in R1). */
  sprk_contactid?: string;
  /** The record the contact participates in (Project-shaped in R1). */
  sprk_recordid?: string;
  sprk_recordtype?: string;
  sprk_recordname?: string;
  /** Module this participation belongs to (for admin-view grouping). */
  sprk_moduleid?: string;
  statecode?: 0 | 1;
  statuscode?: number;
  createdon?: string;
  modifiedon?: string;
}

export function makeExternalRecordAccess(overrides: ExternalRecordAccessOverrides = {}): any {
  const now = new Date();
  return {
    sprk_externalrecordaccessid: overrides.sprk_externalrecordaccessid ?? generateGuid(),
    sprk_contactid: overrides.sprk_contactid ?? null,
    sprk_recordid: overrides.sprk_recordid ?? generateGuid(),
    sprk_recordtype: overrides.sprk_recordtype ?? "sprk_project",
    sprk_recordname: overrides.sprk_recordname ?? "Sample Project",
    sprk_moduleid: overrides.sprk_moduleid ?? MODULE_ID.AssignedWork,
    statecode: overrides.statecode ?? 0,
    statuscode: overrides.statuscode ?? 1,
    createdon: overrides.createdon ?? now.toISOString(),
    modifiedon: overrides.modifiedon ?? now.toISOString(),
  };
}

// ── Install helpers ──────────────────────────────────────────────────────────

export function installModuleEntitlements(store: SeedStore, rows: any[]): void {
  if (!store.records.sprk_moduleentitlement) {
    store.records.sprk_moduleentitlement = [];
  }
  store.records.sprk_moduleentitlement.push(...rows);
}

export function installExternalRecordAccess(store: SeedStore, rows: any[]): void {
  if (!store.records.sprk_externalrecordaccess) {
    store.records.sprk_externalrecordaccess = [];
  }
  store.records.sprk_externalrecordaccess.push(...rows);
}

// ── Realistic content (Assigned Work projects for participation grants) ───────

export const SAMPLE_PROJECTS = [
  { name: "Acme Co. — Corporate Reorganization", type: "sprk_project" },
  { name: "Northwind — Vendor Master Agreement", type: "sprk_project" },
  { name: "Contoso — M&A Diligence", type: "sprk_project" },
];
