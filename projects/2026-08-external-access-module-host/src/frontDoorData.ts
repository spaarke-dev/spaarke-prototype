/**
 * Legal Front Door mock data (task 003).
 *
 * MIRRORS the task-002 seed — `_infra/seed/factories/sprk_servicerequest.ts`
 * (REQUEST_TYPE / REQUEST_STATUS / labels + record shape) and
 * `_infra/seed/presets/external-access-r2-personas.ts` (persona identities +
 * the 4 service-request records, same GUIDs, same requester keys).
 *
 * WHY MIRROR instead of importing the seed directly: the seed factory chain
 * (`sprk_servicerequest` → `access-entitlement` → `sprk_contact` → `mocks/xrm`)
 * lives at the prototype ROOT (`c:/code_files/spaarke-prototype/_infra`), OUTSIDE
 * this experiment's Vite `fs.allow`/root, and pulls in the whole SeedStore/xrm
 * mock surface. For a throwaway P0 prototype whose only job is to VALIDATE the
 * UX (not the data layer), mirroring the exact field NAMES + GUIDs keeps the
 * module graph tiny and the `requester == caller` isolation demonstration
 * faithful (Sam sees his 3, Priya's is excluded — FR-17). Field names are kept
 * identical to the seed so production binding (P3) transfers cleanly.
 */

// ── Option sets (mirrored verbatim from sprk_servicerequest.ts) ──────────────

export const REQUEST_TYPE = {
  NDA: 100000000,
  PolicyProcedures: 100000001,
  // FR-25 (refined): a policy QUESTION that receives an official human answer
  // from the law department (distinct from the AI "Ask Legal" surface, FR-26).
  PolicyQuestion: 100000002,
} as const;

export const REQUEST_TYPE_LABEL: Record<number, string> = {
  [REQUEST_TYPE.NDA]: "NDA",
  [REQUEST_TYPE.PolicyProcedures]: "Policy & Procedures",
  [REQUEST_TYPE.PolicyQuestion]: "Policy question",
};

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

/**
 * The ordered NDA workflow (FR-15): Submitted → In review → Approved →
 * Ready for signature. STOPS at "ready for signature" — e-signature is deferred
 * beyond R2, so there is deliberately NO signing/complete step in this array.
 */
export const NDA_TIMELINE: number[] = [
  REQUEST_STATUS.Submitted,
  REQUEST_STATUS.InReview,
  REQUEST_STATUS.Approved,
  REQUEST_STATUS.ReadyForSignature,
];

/** P&P workflow (FR-16): Submitted → In review → Completed. */
export const PP_TIMELINE: number[] = [
  REQUEST_STATUS.Submitted,
  REQUEST_STATUS.InReview,
  REQUEST_STATUS.Completed,
];

// ── Legal's decision on a reviewed request (FR-24 feedback loop) ─────────────

export const REQUEST_DECISION = {
  Approved: 100000000,
  NeedsInfo: 100000001,
  Rejected: 100000002,
} as const;

export const REQUEST_DECISION_LABEL: Record<number, string> = {
  [REQUEST_DECISION.Approved]: "Approved",
  [REQUEST_DECISION.NeedsInfo]: "Needs info",
  [REQUEST_DECISION.Rejected]: "Rejected",
};

/** A response document returned BY legal (distinct from the submitted doc). */
export interface ResponseDoc {
  id: string;
  name: string;
}

// ── Service-request record shape (mirrors the seed factory) ──────────────────

export interface ServiceRequest {
  sprk_servicerequestid: string;
  /** Human ref shown in the list (prototype convenience — derived on create). */
  ref: string;
  sprk_name: string;
  /** Requester Contact GUID — the Tier-2 `requester == caller` key (FR-17). */
  sprk_requester: string;
  sprk_requesttype: number;
  sprk_requeststatus: number;
  sprk_submitteddocumentid: string | null;
  sprk_submitteddocumentname: string | null;
  createdon: string;
  // ── Legal's response (FR-24) — present only once a request is reviewed ─────
  /** Legal's decision/outcome; null until reviewed. */
  sprk_decision?: number | null;
  /** Free-text response from the legal team. */
  sprk_responsetext?: string | null;
  /** Response documents legal sent back (distinct from the submitted doc). */
  responseDocs?: ResponseDoc[];
  /** True when legal's response was also emailed to the requester (with docs). */
  emailedToRequester?: boolean;
  /**
   * The named person on the legal team who answered (FR-25 refined). Present
   * only for official HUMAN responses — makes the contrast with the AI "Ask
   * Legal" surface (FR-26) explicit in the UI.
   */
  answeredByLegal?: string;
}

// ── Persona identities (mirrored GUIDs from the R2 persona preset) ───────────

const SAM_CONTACT_ID = "00000000-0000-0000-0000-0000000000b2";
const PRIYA_CONTACT_ID = "00000000-0000-0000-0000-0000000000b3";

/** A Front Door caller — drives the `requester == caller` filter. */
export interface FrontDoorPersona {
  key: "sam" | "priya";
  displayName: string;
  email: string;
  /** Contact GUID the my-requests list filters `sprk_requester` against. */
  contactId: string;
}

export const FRONT_DOOR_PERSONAS: Record<FrontDoorPersona["key"], FrontDoorPersona> = {
  sam: {
    key: "sam",
    displayName: "Sam Rivera",
    email: "sam.rivera@contoso.example",
    contactId: SAM_CONTACT_ID,
  },
  priya: {
    key: "priya",
    displayName: "Priya Nair",
    email: "priya.nair@contoso.example",
    contactId: PRIYA_CONTACT_ID,
  },
};

let guidCounter = 0x1000;
function genGuid(): string {
  const n = (guidCounter++).toString(16).padStart(12, "0");
  return `10000000-0000-4000-8000-${n}`;
}

const DAY = 86_400_000;

/**
 * The seeded service requests — mirrors the 4 records in
 * `external-access-r2-personas.ts`. Sam (contact b2) owns 3; Priya (contact b3)
 * owns 1. The Priya row is what proves isolation: it MUST NOT appear when Sam
 * is the caller. A fresh copy is returned each call so intake submissions can
 * push new rows without mutating the seed.
 */
export function seedServiceRequests(): ServiceRequest[] {
  const now = Date.now();
  return [
    {
      sprk_servicerequestid: "00000000-0000-0000-0000-0000000000e1",
      ref: "SR-1041",
      sprk_name: "NDA — Northwind vendor evaluation",
      sprk_requester: SAM_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.InReview,
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d1",
      sprk_submitteddocumentname: "Northwind-mutual-NDA.pdf",
      createdon: new Date(now - 2 * DAY).toISOString(),
    },
    {
      sprk_servicerequestid: "00000000-0000-0000-0000-0000000000e2",
      ref: "SR-1032",
      sprk_name: "Policy & Procedures — remote-work acknowledgement",
      sprk_requester: SAM_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.PolicyProcedures,
      sprk_requeststatus: REQUEST_STATUS.Completed,
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d2",
      sprk_submitteddocumentname: "remote-work-policy-ack.pdf",
      createdon: new Date(now - 9 * DAY).toISOString(),
    },
    {
      sprk_servicerequestid: "00000000-0000-0000-0000-0000000000e3",
      ref: "SR-1028",
      sprk_name: "NDA — Contoso pilot engagement",
      sprk_requester: SAM_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.ReadyForSignature,
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d3",
      sprk_submitteddocumentname: "Contoso-pilot-NDA.pdf",
      createdon: new Date(now - 14 * DAY).toISOString(),
    },
    // Reviewed request — legal has responded (FR-24 feedback loop). Sam owns it,
    // so isolation is unaffected; it demonstrates decision + response docs +
    // the "emailed to you" path on the my-requests detail.
    {
      sprk_servicerequestid: "00000000-0000-0000-0000-0000000000e5",
      ref: "SR-1019",
      sprk_name: "NDA — Fabrikam design partnership",
      sprk_requester: SAM_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.Approved,
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d5",
      sprk_submitteddocumentname: "Fabrikam-NDA-draft.pdf",
      createdon: new Date(now - 20 * DAY).toISOString(),
      sprk_decision: REQUEST_DECISION.Approved,
      sprk_responsetext:
        "Approved with one change — we extended the confidentiality term to three years to " +
        "match our standard. The executed copy is attached and ready for signature. Reach out " +
        "if the counterparty pushes back on the term.",
      responseDocs: [
        { id: "00000000-0000-0000-0000-0000000000d6", name: "Fabrikam-NDA-final-approved.pdf" },
        { id: "00000000-0000-0000-0000-0000000000d7", name: "Legal-review-notes.pdf" },
      ],
      emailedToRequester: true,
    },
    // Policy question answered by the law department (FR-25 refined). The
    // response is an OFFICIAL HUMAN answer from Legal — NOT an AI answer (that is
    // the "Ask Legal" surface, FR-26). Sam owns it, so isolation is unaffected;
    // it demonstrates the official-human-answer feedback loop on My requests.
    {
      sprk_servicerequestid: "00000000-0000-0000-0000-0000000000e6",
      ref: "SR-1009",
      sprk_name: "Policy question — can I share a deck with an external advisor?",
      sprk_requester: SAM_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.PolicyQuestion,
      sprk_requeststatus: REQUEST_STATUS.Completed,
      sprk_submitteddocumentid: null,
      sprk_submitteddocumentname: null,
      createdon: new Date(now - 5 * DAY).toISOString(),
      sprk_decision: REQUEST_DECISION.Approved,
      sprk_responsetext:
        "You may share the deck with the external advisor once a mutual NDA is executed and the " +
        "material is classified Confidential or lower. Route the sharing through the governed " +
        "workspace — do not send it as an email attachment. This is the official position of the " +
        "law department; reach out to us if the advisor requests broader access.",
      responseDocs: [
        { id: "00000000-0000-0000-0000-0000000000d8", name: "Legal-guidance-external-sharing.pdf" },
      ],
      emailedToRequester: true,
      answeredByLegal: "Morgan Chen, Office of the General Counsel",
    },
    // Priya's row — MUST be invisible to Sam (requester == caller, FR-17).
    {
      sprk_servicerequestid: "00000000-0000-0000-0000-0000000000e4",
      ref: "SR-1044",
      sprk_name: "NDA — Acme diligence room",
      sprk_requester: PRIYA_CONTACT_ID,
      sprk_requesttype: REQUEST_TYPE.NDA,
      sprk_requeststatus: REQUEST_STATUS.Submitted,
      sprk_submitteddocumentid: "00000000-0000-0000-0000-0000000000d4",
      sprk_submitteddocumentname: "Acme-diligence-NDA.pdf",
      createdon: new Date(now - 1 * DAY).toISOString(),
    },
  ];
}

/**
 * Tier-2 predicate (FR-17 / NFR-08). In production the server enforces this;
 * here the mock reproduces it so the reviewer can SEE that persona A never
 * receives persona B's rows.
 */
export function requestsForCaller(all: ServiceRequest[], callerContactId: string): ServiceRequest[] {
  return all.filter((r) => r.sprk_requester === callerContactId);
}

let refCounter = 1050;
/** Build a new service request for an intake submission. */
export function makeNewRequest(input: {
  requester: string;
  type: number;
  title: string;
  documentName?: string | null;
}): ServiceRequest {
  return {
    sprk_servicerequestid: genGuid(),
    ref: `SR-${refCounter++}`,
    sprk_name: input.title,
    sprk_requester: input.requester,
    sprk_requesttype: input.type,
    // A just-submitted request enters the workflow at "Submitted".
    sprk_requeststatus: REQUEST_STATUS.Submitted,
    sprk_submitteddocumentid: input.documentName ? genGuid() : null,
    sprk_submitteddocumentname: input.documentName ?? null,
    createdon: new Date().toISOString(),
  };
}

// ── Mock document library (for the BrowseModal "pick existing" affordance) ───

export interface LibraryDoc {
  id: string;
  name: string;
  kind: string;
  modified: string;
}

export const LIBRARY_DOCS: LibraryDoc[] = [
  { id: "lib-1", name: "Mutual-NDA-template-v4.docx", kind: "Template", modified: "2 days ago" },
  { id: "lib-2", name: "One-way-NDA-template.docx", kind: "Template", modified: "1 week ago" },
  { id: "lib-3", name: "Remote-work-policy-2026.pdf", kind: "Policy", modified: "3 weeks ago" },
  { id: "lib-4", name: "Data-handling-procedure.pdf", kind: "Procedure", modified: "1 month ago" },
];
