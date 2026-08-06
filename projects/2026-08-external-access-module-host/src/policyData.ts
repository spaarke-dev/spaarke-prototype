/**
 * Policy & Procedures library mock data (FR-25 — the browse/read half).
 *
 * MIRRORS the shape of the future `sprk_policy` Dataverse entity the
 * review-additions analysis recommends (title / category / owner / version /
 * effective / expiration / status / body). Field NAMES are kept `sprk_`-prefixed
 * so production binding (P3/P5) transfers cleanly, exactly as `frontDoorData.ts`
 * mirrors `sprk_servicerequest`. Content bytes live on SPE in production; here
 * `sprk_body` carries a short readable excerpt so the reviewer can SEE the
 * browse→read flow and the Q&A assistant can cite a real policy (item 4).
 *
 * Throwaway prototype — this validates the UX, not the data layer.
 */

export const POLICY_STATUS = {
  Published: 100000000,
  Draft: 100000001,
  Retired: 100000002,
} as const;

export const POLICY_STATUS_LABEL: Record<number, string> = {
  [POLICY_STATUS.Published]: "Published",
  [POLICY_STATUS.Draft]: "Draft",
  [POLICY_STATUS.Retired]: "Retired",
};

/** Mirrors the recommended custom `sprk_policy` (unrestricted) entity shape. */
export interface Policy {
  sprk_policyid: string;
  sprk_name: string;
  sprk_category: string;
  sprk_owner: string;
  sprk_version: string;
  /** ISO date the policy takes effect. */
  sprk_effectivedate: string;
  /** ISO date the policy expires (null = no expiry). */
  sprk_expirationdate: string | null;
  sprk_status: number;
  /** Readable body (SPE-hosted in production; excerpt here for the read view). */
  sprk_body: string;
}

const YEAR = "2026";

export const POLICIES: Policy[] = [
  {
    sprk_policyid: "00000000-0000-0000-0000-0000000000f1",
    sprk_name: "Remote Work & Hybrid Policy",
    sprk_category: "People & Workplace",
    sprk_owner: "People Operations",
    sprk_version: "4.2",
    sprk_effectivedate: `${YEAR}-01-15`,
    sprk_expirationdate: `${YEAR}-12-31`,
    sprk_status: POLICY_STATUS.Published,
    sprk_body:
      "Employees may work remotely up to three days per week with manager approval. " +
      "Remote work must not compromise data security: company devices only, VPN required " +
      "for internal systems, and no confidential documents on personal cloud storage. " +
      "Core collaboration hours are 10:00–15:00 local time. Requests for fully-remote " +
      "arrangements route through the Legal Front Door for a policy exception.",
  },
  {
    sprk_policyid: "00000000-0000-0000-0000-0000000000f2",
    sprk_name: "Data Handling & Confidentiality Procedure",
    sprk_category: "Security & Compliance",
    sprk_owner: "Information Security",
    sprk_version: "2.0",
    sprk_effectivedate: `${YEAR}-03-01`,
    sprk_expirationdate: null,
    sprk_status: POLICY_STATUS.Published,
    sprk_body:
      "All third-party document exchange must occur under an executed NDA. Classify every " +
      "document as Public, Internal, Confidential, or Privileged before sharing. Confidential " +
      "and Privileged material may only be shared through the governed workspace — never over " +
      "email attachments to external parties. Report suspected disclosure within 24 hours.",
  },
  {
    sprk_policyid: "00000000-0000-0000-0000-0000000000f3",
    sprk_name: "Outside Counsel Engagement Guidelines",
    sprk_category: "Legal Operations",
    sprk_owner: "Office of the General Counsel",
    sprk_version: "1.3",
    sprk_effectivedate: `${YEAR}-02-10`,
    sprk_expirationdate: `${YEAR}-12-31`,
    sprk_status: POLICY_STATUS.Published,
    sprk_body:
      "Outside counsel are onboarded through the external workspace with least-privilege " +
      "access to assigned matters only. Billing follows the approved rate card; invoices " +
      "submit through E-Billing (from Q3). All privileged communication stays within the " +
      "governed messaging channel to preserve privilege.",
  },
  {
    sprk_policyid: "00000000-0000-0000-0000-0000000000f4",
    sprk_name: "Travel & Expense Policy",
    sprk_category: "Finance",
    sprk_owner: "Finance Operations",
    sprk_version: "5.1",
    sprk_effectivedate: `${YEAR}-01-01`,
    sprk_expirationdate: null,
    sprk_status: POLICY_STATUS.Published,
    sprk_body:
      "Book travel through the approved portal at least 14 days ahead where possible. " +
      "Economy fares for flights under 5 hours. Meal per-diem applies; itemized receipts " +
      "required above $75. Policy exceptions route through the Legal Front Door.",
  },
  {
    sprk_policyid: "00000000-0000-0000-0000-0000000000f5",
    sprk_name: "Acceptable Use of AI Tools",
    sprk_category: "Security & Compliance",
    sprk_owner: "Information Security",
    sprk_version: "1.0",
    sprk_effectivedate: `${YEAR}-04-01`,
    sprk_expirationdate: null,
    sprk_status: POLICY_STATUS.Draft,
    sprk_body:
      "Generative-AI tools may be used for drafting and summarization on Internal and Public " +
      "material. Never paste Confidential or Privileged content into unapproved tools. Approved " +
      "in-platform AI assistants are grounded on governed content and are safe for Confidential use.",
  },
];

/** The policy the Q&A assistant cites in its grounded answer (item 4 ↔ item 3 link). */
export const NDA_POLICY_ID = "00000000-0000-0000-0000-0000000000f2";

export function policyById(id: string): Policy | undefined {
  return POLICIES.find((p) => p.sprk_policyid === id);
}
