/**
 * sprk_servicerequest (Legal Front Door intake) factory.
 *
 * External Access Platform R2 (spec FR-13/FR-14/FR-15/FR-16/FR-17). Produces
 * mock records for the Legal Front Door typed-intake screens (task 003):
 * a typed request (NDA / Policy & Procedures) submitted by a workforce
 * employee, carrying a requester Contact reference, a request type, a status
 * in the review workflow, and a linked submitted document.
 *
 * The my-requests screen filters `requester == caller` (Tier-2 predicate,
 * NFR-08 / FR-17) — so the factory keys each record to a requester Contact
 * GUID (supplied by the preset, sourced from the existing sprk_contact
 * factory — see `sprk_contact.ts`; this factory does NOT generate contacts).
 *
 * # Schema reference (what production code reads/writes — spec FR-13)
 *
 * - `sprk_servicerequestid` (GUID, primary key)
 * - `sprk_name` (string, primary name — human-readable request title)
 * - `sprk_requester` (lookup → sprk_contact; mock stores raw GUID, the xrm
 *   mock resolves `_sprk_requester_value eq <guid>` via its stripping helper)
 * - `sprk_requesttype` (option set — REQUEST_TYPE: NDA / PolicyProcedures, extensible)
 * - `sprk_requeststatus` (option set — REQUEST_STATUS workflow; NDA stops at
 *   ReadyForSignature per FR-15, P&P ends at Completed per FR-16)
 * - `sprk_submitteddocumentid` (GUID | null — linked uploaded doc, app-only SPE)
 * - `sprk_submitteddocumentname` (string | null — display name for PreviewModal)
 * - `sprk_regardingrecordtype` (string | null) + `sprk_regardingmatter`
 *   (polymorphic regarding preserved — ADR-024)
 * - `statecode` (0=Active) / `statuscode` (1=default) — Dataverse system fields
 * - `ownerid` (lookup → systemuser)
 *
 * # Sandbox-only
 *
 * This file lives in spaarke-prototype/_infra/seed/. Production code never
 * imports from here. The data is mock-only. The production Dataverse schema is
 * authored later in P3 (FR-13); field NAMES are kept aligned so task-003
 * binding transfers cleanly. See notes for the open production-schema question.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SeedStore } from "../../mocks/xrm";

const PROTOTYPE_USER_ID = "00000000-0000-0000-0000-000000000001";

/**
 * Request-type option set (spec FR-13: "incl. NDA, PolicyProcedures, + extensible").
 * Custom option-set integers (Dataverse custom base 100000000). Extend by
 * adding a member here + a form in the intake framework (FR-14) — not a new app.
 */
export const REQUEST_TYPE = {
  NDA: 100000000,
  PolicyProcedures: 100000001,
} as const;

export const REQUEST_TYPE_LABEL: Record<number, string> = {
  [REQUEST_TYPE.NDA]: "NDA",
  [REQUEST_TYPE.PolicyProcedures]: "Policy & Procedures",
};

/**
 * Request-status workflow option set. NDA route runs Submitted → InReview →
 * Approved → ReadyForSignature (FR-15: stops at "ready for signature";
 * e-signature deferred). P&P route runs Submitted → InReview → Completed (FR-16).
 * Draft is the pre-submit state.
 */
export const REQUEST_STATUS = {
  Draft: 100000000,
  Submitted: 100000001,
  InReview: 100000002,
  Approved: 100000003,
  ReadyForSignature: 100000004,
  Completed: 100000005,
} as const;

export const REQUEST_STATUS_LABEL: Record<number, string> = {
  [REQUEST_STATUS.Draft]: "Draft",
  [REQUEST_STATUS.Submitted]: "Submitted",
  [REQUEST_STATUS.InReview]: "In review",
  [REQUEST_STATUS.Approved]: "Approved",
  [REQUEST_STATUS.ReadyForSignature]: "Ready for signature",
  [REQUEST_STATUS.Completed]: "Completed",
};

export interface SprkServiceRequestOverrides {
  sprk_servicerequestid?: string;
  sprk_name?: string;
  /** Requester Contact lookup GUID — supply from the sprk_contact factory. */
  sprk_requester?: string | null;
  sprk_requesttype?: number;
  sprk_requeststatus?: number;
  sprk_submitteddocumentid?: string | null;
  sprk_submitteddocumentname?: string | null;
  sprk_regardingrecordtype?: string | null;
  sprk_regardingmatter?: string | null;
  statecode?: 0 | 1;
  statuscode?: number;
  ownerid?: string;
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

/**
 * Create a single sprk_servicerequest with sane defaults that any override
 * replaces. Defaults to an NDA in "Submitted" state owned by the prototype
 * user; the preset supplies persona-specific requester + type + status.
 */
export function makeSprkServiceRequest(overrides: SprkServiceRequestOverrides = {}): any {
  const now = new Date();
  const type = overrides.sprk_requesttype ?? REQUEST_TYPE.NDA;
  return {
    sprk_servicerequestid: overrides.sprk_servicerequestid ?? generateGuid(),
    sprk_name:
      overrides.sprk_name ?? `${REQUEST_TYPE_LABEL[type] ?? "Request"} request`,
    sprk_requester: overrides.sprk_requester ?? null,
    sprk_requesttype: type,
    sprk_requeststatus: overrides.sprk_requeststatus ?? REQUEST_STATUS.Submitted,
    sprk_submitteddocumentid:
      overrides.sprk_submitteddocumentid !== undefined
        ? overrides.sprk_submitteddocumentid
        : null,
    sprk_submitteddocumentname:
      overrides.sprk_submitteddocumentname !== undefined
        ? overrides.sprk_submitteddocumentname
        : null,
    sprk_regardingrecordtype: overrides.sprk_regardingrecordtype ?? null,
    sprk_regardingmatter: overrides.sprk_regardingmatter ?? null,
    statecode: overrides.statecode ?? 0,
    statuscode: overrides.statuscode ?? 1,
    ownerid: overrides.ownerid ?? PROTOTYPE_USER_ID,
    createdon: overrides.createdon ?? now.toISOString(),
    modifiedon: overrides.modifiedon ?? now.toISOString(),
  };
}

/**
 * Convenience batch generator — N generic requests for the prototype user.
 * The R2 persona preset (`external-access-r2-personas`) supplies the realistic,
 * persona-keyed set; this bulk helper is for ad-hoc harness use.
 */
export function seedSprkServiceRequests(count = 5, requester?: string): any[] {
  const now = Date.now();
  const DAY = 86_400_000;
  const TYPES = [REQUEST_TYPE.NDA, REQUEST_TYPE.PolicyProcedures];
  const STATUSES = [
    REQUEST_STATUS.Submitted,
    REQUEST_STATUS.InReview,
    REQUEST_STATUS.Approved,
    REQUEST_STATUS.ReadyForSignature,
    REQUEST_STATUS.Completed,
  ];
  return Array.from({ length: count }, (_, i) => {
    const type = TYPES[i % TYPES.length];
    return makeSprkServiceRequest({
      sprk_name: `${REQUEST_TYPE_LABEL[type]}: ${SAMPLE_TITLES[i % SAMPLE_TITLES.length]}`,
      sprk_requester: requester ?? null,
      sprk_requesttype: type,
      sprk_requeststatus: STATUSES[i % STATUSES.length],
      sprk_submitteddocumentname: `${SAMPLE_TITLES[i % SAMPLE_TITLES.length]}.pdf`,
      sprk_submitteddocumentid: generateGuid(),
      createdon: new Date(now - i * DAY).toISOString(),
    });
  });
}

/** Install service requests into an existing store. */
export function installSprkServiceRequests(
  store: SeedStore,
  count = 5,
  requester?: string,
): void {
  if (!store.records.sprk_servicerequest) {
    store.records.sprk_servicerequest = [];
  }
  store.records.sprk_servicerequest.push(...seedSprkServiceRequests(count, requester));
}

// ── Realistic content (helps the prototype feel like real data) ──────────────

const SAMPLE_TITLES = [
  "Mutual NDA — Northwind vendor evaluation",
  "Remote-work policy acknowledgement",
  "One-way NDA — Acme diligence room",
  "Travel & expense policy exception",
  "NDA — Contoso pilot engagement",
  "Data-handling procedure sign-off",
];
