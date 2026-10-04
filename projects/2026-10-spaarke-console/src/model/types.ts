// Domain model for the Console prototype.
//
// These types ARE the row contract (ontology-architecture-feedback §4.1). The point of
// writing them down is that FlagItem renders every signal shape from this data alone —
// there is no `switch (policy.shape)` anywhere in the UI. If a shape needs a field that
// is not here, that is a finding for the sprk_signal shape decision (design.md §5).

export type IsoDate = string;

// ── Sources & freshness ──────────────────────────────────────────────────────────────

export type BindingMode = "mirror" | "reference" | "system of record" | "file drop" | "live";
export type Freshness = "fresh" | "stale" | "unbound";

export interface Source {
  id: string;
  name: string;
  holds: string;            // "Matters", "Invoices & spend", ...
  mode: BindingMode;
  lastSync: IsoDate | null; // null = never connected
  cadence: string;          // "hourly", "monthly", "continuous"
  freshness: Freshness;
  note?: string;
}

/** Provenance stamped on every evidence item and every projected attribute. */
export interface Provenance {
  sourceId: string;
  asOf: IsoDate | null;
  via?: string;             // how it was linked/derived, e.g. "matter number in subject · rung 3 · 0.97"
}

// ── Objects ──────────────────────────────────────────────────────────────────────────

export interface Attribute {
  label: string;
  value: string;
  owner: "source" | "spaarke"; // attribute ownership: projected (read-only) vs Spaarke-owned
  provenance: Provenance;
}

export interface LinkedObject {
  id: string;
  kind: "Communication" | "Invoice" | "Budget revision" | "Inquiry" | "Document" | "To Do" | "Event" | "Work assignment";
  title: string;
  meta: string;
  linkedBy: string;          // why Resolution linked it — "linked display is the ontology made visible"
}

export interface Matter {
  id: string;
  number: string;            // "4471"
  name: string;              // "Acme v. Northwind"
  practice: string;
  phase: string;
  firm: string;
  budget: number;
  invoiced: number | null;   // null = gap (stale source)
  attributes: Attribute[];
  links: LinkedObject[];
}

export interface Inquiry {
  id: string;                // "INQ-0039"
  matterId: string;
  to: string;
  firm: string;
  subject: string;
  sentAt: IsoDate;
  dueAt: IsoDate;
  status: "Awaiting reply" | "Replied" | "Escalated" | "Closed";
  outcome?: string;          // typed outcome (disposition) once resolved
}

// ── Policy ───────────────────────────────────────────────────────────────────────────

export type DetectionShape = "Correlation" | "Threshold" | "Temporal" | "Deviation";
export type RuleType = "Existence" | "Threshold" | "SlaDefinition" | "AllowList";

export interface PolicyVersion {
  version: number;
  from: IsoDate;
  to?: IsoDate;
  summary: string;
  retiredBecause?: string;
}

export interface Policy {
  code: string;              // "POL-COMMIT-BUDGET"
  name: string;              // describes the predicate — never more (see README §findings)
  shortName: string;         // plain label for the list ("Change without budget revision")
  status: "In force" | "Dormant" | "Retired";
  shape: DetectionShape;
  ruleType: RuleType;
  reads: string[];           // source ids the predicate actually reads
  versions: PolicyVersion[];
  dormantBecause?: string;
  severity: Severity;
  suppression: { windowDays: number; maxDismissals: number; reRaiseOn: string };
  /** Decided flags under the version in force, all matters, last 90 days. */
  acted: number;
  dismissed: number;
}

// ── Flags (sprk_signal) ──────────────────────────────────────────────────────────────

export type Severity = "high" | "medium" | "low";
export type FlagStatus = "Open" | "Acted" | "Dismissed" | "ConditionCleared" | "Superseded" | "PolicyRetired";
export type Tier = "Fact" | "Observation" | "Gap";

/** One piece of the row sentence. `clause` ties the claim to the predicate clause that tested it. */
export interface Segment {
  text: string;
  clause?: string;
}

export interface Clause {
  id: string;                // "1", "2"
  plain: string;             // the clause in words
  formal: string;            // the clause as the evaluator runs it
  witnessEvidenceId: string; // which evidence item satisfied it
  readsSourceId: string;
}

export interface TimelineStep {
  label: string;
  at: IsoDate;
  state: "done" | "missed" | "now";
}

export interface Evidence {
  id: string;
  tier: Tier;
  text: string;              // stated flatly for a Fact; as an interpretation for an Observation
  detail?: string;
  quote?: string;            // Observation citation to the source passage
  confidence?: number;       // Observations only
  provenance: Provenance;
  /** Clause id this item satisfied. Absent = attached as evidence only, NOT tested. */
  tests?: string;
  objectLink?: string;       // "View thread", "View message", "Show last good snapshot (18 Aug)"
  timeline?: TimelineStep[]; // state of an outstanding action (SLA shape)
}

export interface Flag {
  id: string;                // "SIG-20931"
  policyCode: string;
  policyVersion: number;
  matterId: string;          // grouping key — always populated, derived from subject
  subject: { kind: "Matter" | "Inquiry"; id: string; label: string };
  communicationId?: string;  // set when a clause is satisfied by a communication
  severity: Severity;
  raisedAt: IsoDate;
  evaluatedAt: IsoDate;
  sentence: Segment[];       // full claim, shown in review
  headline: Segment[];       // short claim for the list — same clause discipline as the sentence
  clauses: Clause[];
  evidence: Evidence[];
  actionIds: string[];       // first = primary
  status: FlagStatus;
  closedAt?: IsoDate;
  closedBy?: string;         // a person, or "Evaluation sweep run #2292"
  closedNote?: string;
  decisionId?: string;
  supersededBy?: string;
}

// ── Actions & the gate ───────────────────────────────────────────────────────────────

export type RiskTier = "external" | "financial" | "internal";

export interface ParamDef {
  id: string;
  label: string;
  kind: "text" | "textarea" | "money" | "date" | "choice" | "radio";
  required: boolean;
  options?: string[];
  hint?: string;
  assistantDrafted?: boolean;
  requiredWhen?: { param: string; equals: string };
}

export interface ActionDef {
  id: string;
  label: string;             // button label
  confirmLabel: string;      // gate primary button
  verbPhrase: string;        // "Send a budget inquiry to {firm}"
  summary: string;           // one line for the outcome card: what choosing this does
  workType?: string;         // the kind of work this is ("ask", "fund", "chase") — drives the count filters
  /** Actions that can't apply alongside this one (symmetric). The wizard drops the later step when the earlier is taken. */
  excludes?: string[];
  risk: RiskTier;
  gate: string;              // gate tier text as the ConfirmationPolicyEngine would report it
  params: ParamDef[];
  /** Deterministic preview of side effects, rendered before confirm. */
  effects: string[];
}

/** A kind of work, declared once. An issue's work type is its rule's recommended action's work type. */
export interface WorkType {
  id: string;
  label: string;
  hint: string;
}

/** A follow-on ("Next steps") action: outside the rule's decision path, not gated, created with the decision. */
export interface FollowOnDef {
  id: string;
  label: string;
  description: string;
  params: ParamDef[];
}

export type DecisionKind = "Authorized" | "Dismissed" | "Rejected";

/** One of the rule's actions as it was handled in the decision wizard: taken or skipped. */
export interface DecisionStep {
  actionRef: string;
  label: string;
  status: "done" | "skipped";
  gate: string;
  outcome?: string;
  values?: Record<string, string>; // what was actually sent / entered — part of the record
}

export interface FollowOnRecord {
  id: string;
  label: string;
  summary: string;
  values: Record<string, string>;
}

/** sprk_decisionrecord — append-only. No update, no delete, anywhere in the UI. */
export interface DecisionRecord {
  id: string;                // "DR-0107"
  at: IsoDate;
  matterId: string;
  flagIds: string[];         // a decision can resolve several flags (1:N)
  kind: DecisionKind;
  proposed: string;
  because: string;           // the triggering fact
  policyCode: string;
  policyVersion: number;
  gate: string;
  decidedBy: string;
  role: string;
  outcome: string;
  reason?: string;
  actionRef: string | null;  // nullable — a deny path has no action. With several actions: the first taken
  factSnapshot: string[];    // what the data said at decision time (D-2: mandatory)
  /** v3 wizard: every action the rule offered, taken or skipped (1 decision : N actions). Absent on older entries. */
  steps?: DecisionStep[];
  /** v3 wizard: "Next steps" created with this decision. Not gated; linked to the entry. */
  followOns?: FollowOnRecord[];
}

export interface Suppression {
  matterId: string;
  policyCode: string;
  dismissals: number;
  until?: IsoDate;           // window after a dismissal
  permanent: boolean;        // reached maxDismissals
  wouldFireNow?: string;     // what the predicate says today, so suppression is visible not implied
  reasons: string[];
}

export interface StagedDecision {
  key: string;
  flagId: string;
  actionId: string;
  values: Record<string, string>;
  stagedBy: "you" | "Assistant";
}

export type DecisionSurface = "adaptive" | "dialog" | "panel" | "inline" | "stage";
export type GroupBy = "matter" | "flag" | "communication";
