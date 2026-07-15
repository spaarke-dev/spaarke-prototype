/**
 * sprk_communication factory (email-communication-solution-r4 W4 prototype).
 *
 * Produces records the Communication Code Page renders, plus a realistic
 * `sprk_associationprovenance` JSON payload matching the task-015 schema so the
 * (to-be-designed) association review surface can be prototyped against real data.
 *
 * # Option-set values (verified 2026-07-15, docs/data-model/sprk_communication.md)
 * - sprk_communicationtype: 100000000 Email · 100000001 Teams · 100000002 SMS · 100000003 Notification
 * - sprk_associationstatus: 100000000 Resolved · 100000001 Pending Review · 100000003 Suggested · 100000004 Ambiguous
 * - sprk_direction: 100000000 Incoming · 100000001 Outgoing
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SeedStore } from "../../mocks/xrm";

export const COMM_TYPE = { Email: 100000000, Teams: 100000001, Sms: 100000002, Notification: 100000003 } as const;
export const ASSOC_STATUS = { Resolved: 100000000, PendingReview: 100000001, Suggested: 100000003, Ambiguous: 100000004 } as const;
const DIR = { Incoming: 100000000, Outgoing: 100000001 } as const;

function guid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** A task-015-shaped provenance document (serialized to the JSON column). */
export interface ProvenanceContributor { rung: string; confidence: number; provenance: string }
export interface ProvenanceCandidate {
  field: string; targetEntity: string; targetId: string; targetName?: string;
  reinforcedConfidence: number; deterministicConfidence: number;
  written: boolean; conflict: boolean; contributors: ProvenanceContributor[];
}
export interface ProvenanceDoc {
  version: number; direction: string;
  decision: {
    status: string; autoFiled: boolean; killSwitchEnabled: boolean;
    autoFileThreshold: number; topDeterministicConfidence: number; topConfidence: number;
    aiInvolved: boolean; reason: string;
  };
  rungsFired: string[];
  candidates: ProvenanceCandidate[];
  signals: { category: string; confidence: number; provenance: string; obligations: string[] }[];
}

export interface SprkCommunicationOverrides {
  sprk_communicationid?: string;
  sprk_communicationtype?: number;
  sprk_communicationtypename?: string;
  sprk_direction?: number;
  sprk_subject?: string;
  sprk_from?: string;
  sprk_to?: string;
  sprk_cc?: string;
  sprk_body?: string;
  sprk_associationstatus?: number;
  sprk_receiveddate?: string;
  sprk_internetmessageid?: string;
  sprk_inreplyto?: string;
  /** Structured provenance; serialized to sprk_associationprovenance. */
  provenance?: ProvenanceDoc | null;
  /** Denormalized ADR-024 resolver fields (present when Resolved). */
  sprk_regardingrecordtype?: string | null;
  sprk_regardingrecordname?: string | null;
}

const TYPE_NAME: Record<number, string> = {
  [COMM_TYPE.Email]: "Email", [COMM_TYPE.Teams]: "Teams Message",
  [COMM_TYPE.Sms]: "SMS", [COMM_TYPE.Notification]: "Notification",
};

export function makeSprkCommunication(o: SprkCommunicationOverrides = {}): any {
  const type = o.sprk_communicationtype ?? COMM_TYPE.Email;
  return {
    sprk_communicationid: o.sprk_communicationid ?? guid(),
    sprk_communicationtype: type,
    sprk_communicationtypename: o.sprk_communicationtypename ?? TYPE_NAME[type] ?? "Communication",
    sprk_direction: o.sprk_direction ?? DIR.Incoming,
    sprk_directionname: (o.sprk_direction ?? DIR.Incoming) === DIR.Incoming ? "Incoming" : "Outgoing",
    sprk_subject: o.sprk_subject ?? "(no subject)",
    sprk_from: o.sprk_from ?? "sender@external.com",
    sprk_to: o.sprk_to ?? "intake@spaarke.com",
    sprk_cc: o.sprk_cc ?? null,
    sprk_body: o.sprk_body ?? "Sample communication body for the prototype harness.",
    sprk_bodyformat: 100000000,
    statuscode: 659490003,
    statecode: 0,
    sprk_receiveddate: o.sprk_receiveddate ?? new Date().toISOString(),
    sprk_associationstatus: o.sprk_associationstatus ?? ASSOC_STATUS.PendingReview,
    sprk_internetmessageid: o.sprk_internetmessageid ?? `<${guid()}@external.com>`,
    sprk_inreplyto: o.sprk_inreplyto ?? null,
    // Serialized provenance (the 042 review surface reads + parses this).
    sprk_associationprovenance: o.provenance ? JSON.stringify(o.provenance) : null,
    sprk_regardingrecordtype: o.sprk_regardingrecordtype ?? null,
    sprk_regardingrecordname: o.sprk_regardingrecordname ?? null,
  };
}

function contrib(rung: string, confidence: number, provenance: string): ProvenanceContributor {
  return { rung, confidence, provenance };
}

/** A curated cross-section: every status × representative channels, incl. an Ambiguous tie. */
export function seedSprkCommunications(): any[] {
  const matterA = guid(), matterB = guid(), contactId = guid(), orgId = guid();

  return [
    // 1. RESOLVED (auto-filed) — thread + participant reinforced to 1.0, email inbound
    makeSprkCommunication({
      sprk_subject: "Re: Henderson acquisition — revised NDA",
      sprk_from: "counsel@hendersonlaw.com",
      sprk_associationstatus: ASSOC_STATUS.Resolved,
      sprk_regardingrecordtype: "sprk_matter",
      sprk_regardingrecordname: "Henderson Acquisition (MAT-10231)",
      sprk_inreplyto: "<thread-parent@hendersonlaw.com>",
      provenance: {
        version: 1, direction: "Incoming",
        decision: { status: "Resolved", autoFiled: true, killSwitchEnabled: true, autoFileThreshold: 0.85,
          topDeterministicConfidence: 1.0, topConfidence: 1.0, aiInvolved: false,
          reason: "Deterministic reinforced confidence 1.00 ≥ threshold 0.85; auto-file enabled ⇒ Resolved." },
        rungsFired: ["ThreadContinuity", "ParticipantCorrelation"],
        candidates: [{
          field: "sprk_regardingmatter", targetEntity: "sprk_matter", targetId: matterA,
          targetName: "Henderson Acquisition (MAT-10231)",
          reinforcedConfidence: 1.0, deterministicConfidence: 1.0, written: true, conflict: false,
          contributors: [contrib("ThreadContinuity", 1.0, "thread:in-reply-to→parent"),
                         contrib("ParticipantCorrelation", 0.80, "sender:membership→matter")],
        }, {
          field: "sprk_regardingorganization", targetEntity: "sprk_organization", targetId: orgId,
          targetName: "Henderson Group Ltd.",
          reinforcedConfidence: 0.92, deterministicConfidence: 0.92, written: true, conflict: false,
          contributors: [contrib("ParticipantCorrelation", 0.92, "sender:domain→organization")],
        }, {
          field: "sprk_regardingperson", targetEntity: "contact", targetId: contactId,
          targetName: "Robert Chen (Henderson Group)",
          reinforcedConfidence: 0.88, deterministicConfidence: 0.88, written: true, conflict: false,
          contributors: [contrib("ParticipantCorrelation", 0.88, "sender:email→contact")],
        }],
        signals: [],
      },
    }),
    // 2. SUGGESTED — MULTI-connection: Matter + Org + Contact suggestions + invoice signal
    makeSprkCommunication({
      sprk_subject: "Question about the Acme engagement",
      sprk_from: "jane.doe@acme.com",
      sprk_associationstatus: ASSOC_STATUS.Suggested,
      provenance: {
        version: 1, direction: "Incoming",
        decision: { status: "Suggested", autoFiled: false, killSwitchEnabled: true, autoFileThreshold: 0.85,
          topDeterministicConfidence: 0.70, topConfidence: 0.70, aiInvolved: false,
          reason: "Reinforced confidence 0.70 in [0.50, 0.85) ⇒ Suggested." },
        rungsFired: ["ExplicitReference", "ParticipantCorrelation", "StructuralDetector"],
        candidates: [{
          field: "sprk_regardingmatter", targetEntity: "sprk_matter", targetId: matterA,
          targetName: "Acme Master Services Agreement (MAT-10188)",
          reinforcedConfidence: 0.78, deterministicConfidence: 0.78, written: true, conflict: false,
          contributors: [contrib("ExplicitReference", 0.78, "subject:matter-token")],
        }, {
          field: "sprk_regardingperson", targetEntity: "contact", targetId: contactId,
          targetName: "Jane Doe — Acme Corp",
          reinforcedConfidence: 0.70, deterministicConfidence: 0.70, written: true, conflict: false,
          contributors: [contrib("ParticipantCorrelation", 0.70, "sender:email→contact")],
        }, {
          field: "sprk_regardingorganization", targetEntity: "sprk_organization", targetId: orgId,
          targetName: "Acme Corporation",
          reinforcedConfidence: 0.65, deterministicConfidence: 0.65, written: true, conflict: false,
          contributors: [contrib("ParticipantCorrelation", 0.65, "sender:domain→organization")],
        }],
        signals: [{ category: "invoice", confidence: 0.80, provenance: "structural:invoice-number", obligations: ["payment-review"] }],
      },
    }),
    // 3. AMBIGUOUS — two matters both ≥ threshold on the SAME field (the tie-break design case)
    makeSprkCommunication({
      sprk_subject: "FW: contract review — see both matters",
      sprk_from: "paralegal@spaarke.com",
      sprk_direction: DIR.Outgoing,
      sprk_associationstatus: ASSOC_STATUS.Ambiguous,
      provenance: {
        version: 1, direction: "Outgoing",
        decision: { status: "Ambiguous", autoFiled: false, killSwitchEnabled: true, autoFileThreshold: 0.85,
          topDeterministicConfidence: 0.90, topConfidence: 0.90, aiInvolved: false,
          reason: "Conflicting high-confidence matches (≥ 0.85) on field(s): sprk_regardingmatter. Engine will not guess." },
        rungsFired: ["ExplicitReference", "ThreadContinuity", "StructuralDetector"],
        candidates: [{
          field: "sprk_regardingmatter", targetEntity: "sprk_matter", targetId: matterA,
          targetName: "Henderson Acquisition (MAT-10231)",
          reinforcedConfidence: 0.90, deterministicConfidence: 0.90, written: false, conflict: true,
          contributors: [contrib("ExplicitReference", 0.90, "subject:matter-token MAT-10231")],
        }, {
          field: "sprk_regardingmatter", targetEntity: "sprk_matter", targetId: matterB,
          targetName: "Miller Litigation (MAT-10402)",
          reinforcedConfidence: 0.90, deterministicConfidence: 0.90, written: false, conflict: true,
          contributors: [contrib("ThreadContinuity", 0.90, "thread:references→parent(MAT-10402)")],
        }, {
          field: "sprk_regardingperson", targetEntity: "contact", targetId: contactId,
          targetName: "Sarah Miller",
          reinforcedConfidence: 0.82, deterministicConfidence: 0.82, written: true, conflict: false,
          contributors: [contrib("ParticipantCorrelation", 0.82, "sender:email→contact")],
        }],
        signals: [{ category: "event", confidence: 0.90, provenance: "structural:calendar-invite", obligations: ["calendar-response"] }],
      },
    }),
    // 4. PENDING REVIEW — nothing matched, email inbound
    makeSprkCommunication({
      sprk_subject: "Newsletter — legal tech trends Q3",
      sprk_from: "news@legaltechweekly.com",
      sprk_associationstatus: ASSOC_STATUS.PendingReview,
      provenance: {
        version: 1, direction: "Incoming",
        decision: { status: "Pending Review", autoFiled: false, killSwitchEnabled: true, autoFileThreshold: 0.85,
          topDeterministicConfidence: 0.0, topConfidence: 0.0, aiInvolved: false,
          reason: "No rung resolved a regarding target." },
        rungsFired: [], candidates: [], signals: [],
      },
    }),
    // 5. SUGGESTED via AI rung — AI-boosted over threshold but deterministic-only below (never auto-files)
    makeSprkCommunication({
      sprk_subject: "Following up on our conversation",
      sprk_from: "unknown.sender@gmail.com",
      sprk_associationstatus: ASSOC_STATUS.Suggested,
      provenance: {
        version: 1, direction: "Incoming",
        decision: { status: "Suggested", autoFiled: false, killSwitchEnabled: true, autoFileThreshold: 0.85,
          topDeterministicConfidence: 0.0, topConfidence: 0.88, aiInvolved: true,
          reason: "Reinforced confidence 0.88 ≥ threshold 0.85 only with an AI rung; AI never auto-files ⇒ Suggested." },
        rungsFired: ["SemanticMatch"],
        candidates: [{
          field: "sprk_regardingmatter", targetEntity: "sprk_matter", targetId: matterA,
          targetName: "Henderson Acquisition (MAT-10231)",
          reinforcedConfidence: 0.88, deterministicConfidence: 0.0, written: true, conflict: false,
          contributors: [contrib("SemanticMatch", 0.88, "semantic:body→matter (RecordSearchService)")],
        }],
        signals: [],
      },
    }),
    // 6. Read-only channel — Teams, resolved
    makeSprkCommunication({
      sprk_communicationtype: COMM_TYPE.Teams,
      sprk_subject: "Teams: quick sync on the Miller filing",
      sprk_from: "partner@spaarke.com",
      sprk_body: "Can you pull the latest draft before the 2pm? Thanks.",
      sprk_associationstatus: ASSOC_STATUS.Resolved,
      sprk_regardingrecordtype: "sprk_matter",
      sprk_regardingrecordname: "Miller Litigation (MAT-10402)",
    }),
    // 7. Read-only channel — SMS, pending review
    makeSprkCommunication({
      sprk_communicationtype: COMM_TYPE.Sms,
      sprk_subject: "SMS message",
      sprk_from: "+1-555-0142",
      sprk_body: "Running 10 min late to the deposition.",
      sprk_associationstatus: ASSOC_STATUS.PendingReview,
    }),
    // 8. Notification, resolved
    makeSprkCommunication({
      sprk_communicationtype: COMM_TYPE.Notification,
      sprk_subject: "Deadline reminder: response due in 3 days",
      sprk_from: "system@spaarke.com",
      sprk_associationstatus: ASSOC_STATUS.Resolved,
      sprk_regardingrecordtype: "sprk_matter",
      sprk_regardingrecordname: "Henderson Acquisition (MAT-10231)",
    }),
  ];
}

export function installSprkCommunications(store: SeedStore): void {
  if (!store.records.sprk_communication) store.records.sprk_communication = [];
  store.records.sprk_communication.push(...seedSprkCommunications());
}
