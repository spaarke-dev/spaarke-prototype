/**
 * External Access Platform R2 — 3-persona preset.
 *
 * Seeds the Legal Front Door / module-host prototype (tasks 001 + 003) with the
 * three ux-brief §2 personas, encoding the NFR-08 two-tier distinction in data:
 *
 *   1. Outside counsel      (CIAM)      Tier-1: Assigned Work (per-Contact grant)
 *                                       Tier-2: sprk_externalrecordaccess participation rows
 *                                       → entitlement + participation (both tiers)
 *
 *   2. Internal employee    (workforce) Tier-1: Legal Front Door (FrontDoorUser App Role)
 *                                       Tier-2: NONE — owns their own sprk_servicerequest
 *                                       rows via `requester == caller` (FR-17); ZERO
 *                                       participation rows → NFR-08 tier independence
 *
 *   3. Core-user admin      (MDA)       sees ALL entitlement + participation rows so
 *                                       the grant/revoke view (FR-12) has data to render
 *
 * Reuses the existing sprk_contact factory for every persona identity (constraint:
 * NO duplicated contact-generation logic). Module ids match the task-001 catalog.
 *
 * Sandbox-only — mock data; production schema authored later (P3, FR-13).
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SeedStore } from "../../mocks/xrm";
import { makeSprkContact } from "../factories/sprk_contact";
import {
  MODULE_ID,
  makeModuleEntitlement,
  makeExternalRecordAccess,
  SAMPLE_PROJECTS,
} from "../factories/access-entitlement";
import {
  makeSprkServiceRequest,
  REQUEST_TYPE,
  REQUEST_STATUS,
} from "../factories/sprk_servicerequest";

// ── Stable persona identities (documented GUIDs for cross-referencing) ────────

export const OUTSIDE_COUNSEL_CONTACT_ID = "00000000-0000-0000-0000-0000000000a1";
export const INTERNAL_EMPLOYEE_USER_ID = "00000000-0000-0000-0000-0000000000b1";
export const INTERNAL_EMPLOYEE_CONTACT_ID = "00000000-0000-0000-0000-0000000000b2";
// A second employee — used to prove `requester == caller` isolation (FR-17 negative).
export const OTHER_EMPLOYEE_CONTACT_ID = "00000000-0000-0000-0000-0000000000b3";
export const ADMIN_USER_ID = "00000000-0000-0000-0000-0000000000c1";

/** Persona descriptor the harness uses to drive a persona picker + a mock `/me`. */
export interface PersonaDescriptor {
  key: "outside-counsel" | "internal-employee" | "admin";
  displayName: string;
  email: string;
  plane: "workforce" | "ciam" | "mda";
  /** Principal GUID the launcher filters entitlement rows by. */
  principalId: string;
  principalType: "contact" | "systemuser";
  /** True for the core-user admin — the admin view reads ALL rows, not just its own. */
  isAdmin?: boolean;
}

export const EXTERNAL_ACCESS_R2_PERSONAS: Record<string, PersonaDescriptor> = {
  "outside-counsel": {
    key: "outside-counsel",
    displayName: "Dana Okafor",
    email: "dana.okafor@partner-firm.example",
    plane: "ciam",
    principalId: OUTSIDE_COUNSEL_CONTACT_ID,
    principalType: "contact",
  },
  "internal-employee": {
    key: "internal-employee",
    displayName: "Sam Rivera",
    email: "sam.rivera@contoso.example",
    plane: "workforce",
    principalId: INTERNAL_EMPLOYEE_USER_ID,
    principalType: "systemuser",
  },
  admin: {
    key: "admin",
    displayName: "Alex Chen (Core User)",
    email: "alex.chen@contoso.example",
    plane: "mda",
    principalId: ADMIN_USER_ID,
    principalType: "systemuser",
    isAdmin: true,
  },
};

/**
 * Build the R2 persona SeedStore.
 *
 * Store entities produced:
 *   - sprk_contact              persona identities (via makeSprkContact — reused)
 *   - sprk_moduleentitlement    Tier-1 rows (launcher reads these)
 *   - sprk_externalrecordaccess Tier-2 participation rows (Outside Counsel only)
 *   - sprk_servicerequest       Legal Front Door intake (internal employees)
 */
export function externalAccessR2Personas(): SeedStore {
  // ── Persona identities (reuse sprk_contact factory — no duplicated logic) ──
  const contacts = [
    makeSprkContact({
      sprk_contactid: OUTSIDE_COUNSEL_CONTACT_ID,
      sprk_name: "Dana Okafor",
      sprk_email: "dana.okafor@partner-firm.example",
    }),
    makeSprkContact({
      sprk_contactid: INTERNAL_EMPLOYEE_CONTACT_ID,
      sprk_name: "Sam Rivera",
      sprk_email: "sam.rivera@contoso.example",
      sprk_systemuser: INTERNAL_EMPLOYEE_USER_ID, // lazily-created attribution Contact (FR-11)
    }),
    makeSprkContact({
      sprk_contactid: OTHER_EMPLOYEE_CONTACT_ID,
      sprk_name: "Priya Nair",
      sprk_email: "priya.nair@contoso.example",
    }),
  ];

  // ── Tier-1: module entitlement rows ────────────────────────────────────────
  const moduleEntitlements = [
    // Outside counsel (CIAM): per-Contact grant to Assigned Work.
    // (E-billing entitlement comes "later" — deliberately absent for R2.)
    makeModuleEntitlement({
      sprk_principalid: OUTSIDE_COUNSEL_CONTACT_ID,
      sprk_principaltype: "contact",
      sprk_moduleid: MODULE_ID.AssignedWork,
      sprk_plane: "ciam",
      sprk_source: "contact-grant",
    }),
    // Internal employee (workforce): Legal Front Door via FrontDoorUser App Role.
    // Note: keyed to the SYSTEMUSER principal (App Role, not Contact) — FR-08.
    makeModuleEntitlement({
      sprk_principalid: INTERNAL_EMPLOYEE_USER_ID,
      sprk_principaltype: "systemuser",
      sprk_moduleid: MODULE_ID.LegalFrontDoor,
      sprk_plane: "workforce",
      sprk_source: "approle",
      sprk_approle: "FrontDoorUser",
    }),
    // Second employee — also Front Door entitled (used for isolation test).
    makeModuleEntitlement({
      sprk_principalid: OTHER_EMPLOYEE_CONTACT_ID,
      sprk_principaltype: "contact",
      sprk_moduleid: MODULE_ID.LegalFrontDoor,
      sprk_plane: "workforce",
      sprk_source: "approle",
      sprk_approle: "FrontDoorUser",
    }),
  ];

  // ── Tier-2: record participation — Outside Counsel ONLY ────────────────────
  // The internal employee has NO participation rows (Tier-1 only) — NFR-08.
  const recordAccess = SAMPLE_PROJECTS.map((p) =>
    makeExternalRecordAccess({
      sprk_contactid: OUTSIDE_COUNSEL_CONTACT_ID,
      sprk_recordname: p.name,
      sprk_recordtype: p.type,
      sprk_moduleid: MODULE_ID.AssignedWork,
    }),
  );

  // ── Legal Front Door intake — internal employees' own requests ─────────────
  const now = Date.now();
  const DAY = 86_400_000;
  const serviceRequests = [
    // Sam Rivera (internal employee) — the persona whose my-requests we view.
    makeSprkServiceRequest({
      sprk_name: "NDA — Northwind vendor evaluation",
      sprk_requester: INTERNAL_EMPLOYEE_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.InReview,
      sprk_submitteddocumentname: "Northwind-mutual-NDA.pdf",
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d1",
      createdon: new Date(now - 2 * DAY).toISOString(),
    }),
    makeSprkServiceRequest({
      sprk_name: "Policy & Procedures — remote-work acknowledgement",
      sprk_requester: INTERNAL_EMPLOYEE_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.PolicyProcedures,
      sprk_requeststatus: REQUEST_STATUS.Completed,
      sprk_submitteddocumentname: "remote-work-policy-ack.pdf",
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d2",
      createdon: new Date(now - 9 * DAY).toISOString(),
    }),
    makeSprkServiceRequest({
      sprk_name: "NDA — Contoso pilot engagement",
      sprk_requester: INTERNAL_EMPLOYEE_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.ReadyForSignature,
      sprk_submitteddocumentname: "Contoso-pilot-NDA.pdf",
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d3",
      createdon: new Date(now - 14 * DAY).toISOString(),
    }),
    // Priya Nair (OTHER employee) — MUST be invisible to Sam (requester==caller, FR-17).
    makeSprkServiceRequest({
      sprk_name: "NDA — Acme diligence room",
      sprk_requester: OTHER_EMPLOYEE_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.Submitted,
      sprk_submitteddocumentname: "Acme-diligence-NDA.pdf",
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d4",
      createdon: new Date(now - 1 * DAY).toISOString(),
    }),
  ];

  return {
    records: {
      sprk_contact: contacts,
      sprk_moduleentitlement: moduleEntitlements,
      sprk_externalrecordaccess: recordAccess,
      sprk_servicerequest: serviceRequests,
    },
  };
}
