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
  kind: "Communication" | "Invoice" | "Budget revision" | "Inquiry" | "Document" | "Task" | "To Do" | "Event" | "Work assignment";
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
/** The closed rule-type set (spec FR-05). Adding a fourth is a code change with review. */
export type RuleType = "Threshold" | "Switch" | "Existence";
/** sprk_lane. Decide = a judgement the rule asks for; Do = work Spaarke already holds, surfaced when it slips. */
export type Lane = "Decide" | "Do";
export type SubjectType = "Matter" | "Inquiry" | "Task" | "To Do" | "Work assignment" | "Communication";

/** One clause of a rule body, as the admin editor builds it. Clauses are ANDed; none reads a value bound by another (CM-3). */
export interface RuleClause {
  id: string;
  quantifier: "exists" | "notExists" | "compare";
  entity: string;            // "Communication", "Budget revision", "Matter", "Task", …
  where: string[];           // conditions, in words
  windowDays?: number;       // "within the last N days"
  measure?: string;          // compare: what is measured
  op?: ">=" | "<=";
  value?: string;
  /** Fields the clause reads — the only fields the wording may mention (§0.3). */
  reads: string[];
}

export interface PolicyVersion {
  version: number;
  from: IsoDate;
  to?: IsoDate;
  summary: string;
  retiredBecause?: string;
  authoredBy?: string;
  /** Present on the version in force (and on versions written in Admin): the body the evaluator runs. */
  clauses?: RuleClause[];
  headline?: string;         // short headline template
  message?: string;          // sentence template; {tokens} must be fields the clauses read
  confidence?: number;       // declared on the row (decision 14) when a clause rests on a classification
  /** The decision plan the wizard is fed: actions in order (recommendation first) and the Next-steps cards. No schema home
   *  yet — the prototype keeps it with the immutable version, so changing it is a new version (finding 30). */
  plan?: { actions: string[]; nextSteps: string[] };
}

export interface Policy {
  code: string;              // "POL-COMMIT-BUDGET"
  name: string;              // describes the predicate — never more (see README §findings)
  shortName: string;         // plain label for the list ("Change without budget revision")
  status: "In force" | "Dormant" | "Retired";
  /** sprk_enabled — a new rule saves disabled and does nothing until someone enables it (FR-10). */
  enabled: boolean;
  lane: Lane;
  subjectType: SubjectType;
  /** Do-lane rules declare what has to be done; Decide-lane rules take it from their recommended action. */
  workType?: string;
  /** Separate surface instead of the worklist (email reconciliation, design §5.1). */
  surface?: "Email Review";
  priority: number;          // lowest wins, default 500 (FR-09)
  scope: string;             // "All matters" — blank tenant / empty matter = all
  countsTowardSuppression: boolean;
  shape: DetectionShape;
  ruleType: RuleType;
  reads: string[];           // source ids the predicate actually reads
  versions: PolicyVersion[];
  dormantBecause?: string;
  severity: Severity;
  /** maxDismissals per (rule, matter) → not raised for suppressDays (D-11: 3 → 30 days). windowDays = the quiet period after
   *  each earlier dismissal — the prototype's answer to a gap the spec leaves open (README finding 32). */
  suppression: { windowDays: number; maxDismissals: number; suppressDays: number; reRaiseOn: string };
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
  subject: { kind: SubjectType; id: string; label: string };
  /** Do lane: the subject's due date (task / To Do) or response date (work assignment), and who holds it. */
  due?: IsoDate;
  assignee?: string;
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
  /** sprk_recordclass when this action is taken (spec A-2: derived from the action, not chosen). Default Judgement. */
  recordClass?: "Routine";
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
  lane: Lane;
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

/** sprk_decisionoutcome. */
export type DecisionKind = "Authorized" | "Dismissed" | "Denied";
/** sprk_recordclass — every human resolution writes a record; the class is how reports filter (BR-1 reversed, FR-19). */
export type RecordClass = "Judgement" | "Routine" | "Dismissal";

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
  recordClass: RecordClass;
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
  /** Email Review: the communication this decision filed (or dismissed). Its matter may be empty — see finding 37. */
  emailId?: string;
}

export interface Suppression {
  matterId: string;
  policyCode: string;
  dismissals: number;
  until?: IsoDate;           // quiet window after a dismissal — or, once suppressed, the 30-day expiry
  permanent: boolean;        // reached maxDismissals: suppressed until `until` (D-11 — expires, never forever)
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

// ── Classification taxonomy (sprk_triagecategory) ────────────────────────────────────

/** A bounded classification category. A new row is live on the next classification — no deployment (criterion 8). */
export interface Category {
  id: string;
  name: string;
  enabled: boolean;          // a row that isn't enabled is invisible to the classifier (the 2026-09-29 trap)
  guidance: string;          // sprk_classifierguidance — injected next to the name (FR-38)
  volume30d: number;         // messages classified into it, last 30 days
  /** Measured against a labelled set (criterion 11 / D-10: ≥ 80% on ≥ 50 items). Only where a rule reads the category. */
  recall?: { value: number; labelled: number };
}

// ── Email Review (email → record reconciliation, a separate surface — design §5.1) ───

export interface MatchCandidate {
  kind: "Matter" | "Contact" | "Project";
  id: string;
  name: string;
  detail: string;            // "2026-COM-4402 · Whitcombe Ross"
  confidence: number;
  reason: string;            // which rung matched, in words — the ontology made visible
  matterId?: string;         // the matter a candidate files to
}

/** An AI-proposed update to a field on the matched record (Job B). */
export interface FieldProposal {
  id: string;
  field: string;
  from: string;
  to: string;
  confidence: number;
  cite: string;              // the passage it came from
  /** Set when the field can't be changed here because a gated action owns it (finding 38). */
  gatedBy?: string;
}

/** An AI-proposed task (Job C). */
export interface TaskProposal {
  id: string;
  name: string;
  due: string;
  assignee: string;
  cite: string;
}

export interface InboundEmail {
  id: string;                // COM-…
  from: string;
  fromEmail: string;
  to: string;
  received: IsoDate;
  subject: string;
  body: string;
  attachments?: string[];
  triage: { priority: "High" | "Normal" | "Low"; category: string; confidence: number; summary: string };
  candidates: MatchCandidate[];
  fields: FieldProposal[];
  tasks: TaskProposal[];
  status: "To review" | "Filed" | "Not matter work";
  filedTo?: string;          // matterId
  decisionId?: string;
}
