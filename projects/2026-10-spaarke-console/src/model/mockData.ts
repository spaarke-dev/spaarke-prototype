// All data is invented. "Now" is fixed so relative times are stable in screenshots.
import type {
  ActionDef, Category, DecisionRecord, Flag, FollowOnDef, InboundEmail, Inquiry, Matter, Policy, Source, Suppression, WorkType,
} from "./types";

export const NOW = "2026-10-01T09:12:00";
export const LAST_RUN = { id: "#2291", at: "2026-10-01T06:00:00", matters: 212 };
export const ME = { name: "Maria Reyes", short: "M. Reyes", role: "Legal Ops Manager" };

// ── Sources ──────────────────────────────────────────────────────────────────────────

export const SOURCES: Source[] = [
  { id: "aderant", name: "Aderant Expert", holds: "Matters", mode: "mirror", lastSync: "2026-10-01T08:34:00", cadence: "hourly", freshness: "fresh" },
  { id: "legaltracker", name: "Legal Tracker", holds: "Invoices & spend", mode: "mirror", lastSync: "2026-10-01T05:10:00", cadence: "every 6 hours", freshness: "fresh" },
  { id: "ledes-kb", name: "LEDES drop · Kessler Brandt", holds: "Invoices (one firm)", mode: "file drop", lastSync: "2026-08-18T11:00:00", cadence: "monthly", freshness: "stale", note: "No file for 44 days against a monthly cadence. Spend for 1 matter is shown as a gap." },
  { id: "exchange", name: "Exchange", holds: "Communications (classified)", mode: "live", lastSync: "2026-10-01T09:08:00", cadence: "continuous", freshness: "fresh" },
  { id: "spaarke", name: "Spaarke", holds: "Budgets, revisions, inquiries, decisions", mode: "system of record", lastSync: "2026-10-01T09:12:00", cadence: "live", freshness: "fresh" },
  { id: "ledes-lines", name: "LEDES invoice lines", holds: "Invoice line detail", mode: "file drop", lastSync: null, cadence: "—", freshness: "unbound", note: "Not connected. POL-OCG-TRAVEL is dormant until it is." },
];

// ── Policies ─────────────────────────────────────────────────────────────────────────

export const POLICIES: Policy[] = [
  // ── Decide lane ──
  {
    code: "POL-COMMIT-BUDGET", name: "Classified fee or scope change, with no budget revision since", shortName: "Change without budget revision",
    status: "In force", enabled: true, lane: "Decide", subjectType: "Matter", priority: 100, scope: "All matters", countsTowardSuppression: true,
    shape: "Correlation", ruleType: "Existence", severity: "high",
    reads: ["exchange", "spaarke"],
    versions: [
      { version: 1, from: "2026-09-13", to: "2026-09-22", summary: "A message classified fee / scope change in 30 days.", authoredBy: "A. Chen",
        retiredBecause: "Its message said the budget was “unreconciled”, but the predicate read no budget field — single-source. v2 adds the budget-revision clause." },
      { version: 2, from: "2026-09-22", summary: "A message classified fee / scope change in 30 days AND no budget revision in the same 30 days.", authoredBy: "A. Chen",
        clauses: [
          { id: "1", quantifier: "exists", entity: "Communication", windowDays: 30,
            where: ["on this matter", "classified Fee / rate change or Scope / budget change", "not dismissed in review"],
            reads: ["email.sender", "email.date", "email.category"] },
          { id: "2", quantifier: "notExists", entity: "Budget revision", windowDays: 30, where: ["on this matter"], reads: ["revision.window"] },
        ],
        headline: "Email classified as {email.category}, {email.date} · no budget revision since",
        message: "{email.sender}'s email of {email.date} was classified as a {email.category}, and the budget has not been revised since.",
        confidence: 0.8 },
    ],
    suppression: { windowDays: 14, maxDismissals: 3, suppressDays: 30, reRaiseOn: "a new classified message, or a budget revision" },
    acted: 4, dismissed: 1,
  },
  {
    code: "POL-BUDGET-THR", name: "Invoiced spend at or above 115% of budget", shortName: "Spend threshold",
    status: "In force", enabled: true, lane: "Decide", subjectType: "Matter", priority: 300, scope: "All matters", countsTowardSuppression: true,
    shape: "Threshold", ruleType: "Threshold", severity: "medium",
    reads: ["legaltracker", "spaarke"],
    versions: [
      { version: 1, from: "2026-01-05", to: "2026-08-01", summary: "Invoiced ÷ budget ≥ 1.10", authoredBy: "A. Chen" },
      { version: 2, from: "2026-08-01", summary: "Invoiced ÷ budget ≥ 1.15", authoredBy: "A. Chen",
        clauses: [{ id: "1", quantifier: "compare", entity: "Matter", where: [], measure: "Invoiced to date ÷ budget", op: ">=", value: "1.15",
          reads: ["spend.ratio", "spend.invoiced", "spend.budget"] }],
        headline: "Invoiced {spend.ratio} of budget, at or above {rule.threshold}",
        message: "Invoiced spend is {spend.ratio} of budget, at or above this rule's {rule.threshold} threshold." },
    ],
    suppression: { windowDays: 14, maxDismissals: 3, suppressDays: 30, reRaiseOn: "a budget revision" },
    acted: 4, dismissed: 7,
  },
  {
    code: "POL-INQ-SLA", name: "Inquiry with no linked reply after 5 business days", shortName: "Inquiry reply SLA",
    status: "In force", enabled: true, lane: "Decide", subjectType: "Inquiry", priority: 200, scope: "All matters", countsTowardSuppression: true,
    shape: "Temporal", ruleType: "Existence", severity: "high",
    reads: ["spaarke", "exchange"],
    versions: [{ version: 1, from: "2026-09-01", summary: "Outbound inquiry awaiting reply, sent > 5 business days ago, no inbound message linked.", authoredBy: "M. Reyes",
      clauses: [
        { id: "1", quantifier: "exists", entity: "Inquiry", where: ["outbound", "awaiting reply", "sent more than 5 business days ago"], reads: ["inquiry.id", "inquiry.firm", "inquiry.sent", "inquiry.due"] },
        { id: "2", quantifier: "notExists", entity: "Communication", where: ["inbound", "linked to the inquiry"], reads: [] },
      ],
      headline: "No reply linked to {inquiry.id} · SLA lapsed {inquiry.due}",
      message: "Inquiry {inquiry.id} to {inquiry.firm} was sent on {inquiry.sent} and its 5-business-day SLA lapsed on {inquiry.due}, and no reply has been linked to it." }],
    suppression: { windowDays: 5, maxDismissals: 3, suppressDays: 30, reRaiseOn: "the SLA lapsing again after an extension" },
    acted: 3, dismissed: 1,
  },
  {
    code: "POL-OCG-TRAVEL", name: "Travel billed without a pre-approval reference", shortName: "Travel pre-approval",
    status: "Dormant", enabled: true, lane: "Decide", subjectType: "Matter", priority: 400, scope: "All matters", countsTowardSuppression: true,
    shape: "Deviation", ruleType: "Existence", severity: "medium",
    reads: ["ledes-lines"],
    versions: [{ version: 1, from: "2026-09-20", summary: "Invoice line activity = travel AND no pre-approval reference extracted.", authoredBy: "A. Chen" }],
    dormantBecause: "Requires LEDES invoice lines, which are not connected. It is not evaluating, so it cannot fire — this is not the same as “nothing to report”.",
    suppression: { windowDays: 14, maxDismissals: 3, suppressDays: 30, reRaiseOn: "—" },
    acted: 0, dismissed: 0,
  },
  {
    code: "POL-RATE-CARD", name: "Timekeeper rate above the firm's rate card", shortName: "Rate card",
    status: "Retired", enabled: false, lane: "Decide", subjectType: "Matter", priority: 500, scope: "All matters", countsTowardSuppression: true,
    shape: "Deviation", ruleType: "Threshold", severity: "medium",
    reads: ["legaltracker"],
    versions: [{ version: 1, from: "2026-03-01", to: "2026-09-15", summary: "Billed rate > rate card rate.", retiredBecause: "Legal Tracker already enforces rate cards at invoice intake.", authoredBy: "A. Chen" }],
    suppression: { windowDays: 14, maxDismissals: 3, suppressDays: 30, reRaiseOn: "—" },
    acted: 2, dismissed: 9,
  },
  // ── Do lane — Temporal rules over work Spaarke already holds (BR-2). Predicates moved out of DailyBriefingCollector ──
  {
    code: "POL-TASK-OVERDUE", name: "Open task past its due date", shortName: "Overdue task",
    status: "In force", enabled: true, lane: "Do", subjectType: "Task", workType: "finish", priority: 500, scope: "All matters", countsTowardSuppression: true,
    shape: "Temporal", ruleType: "Threshold", severity: "medium",
    reads: ["spaarke"],
    versions: [{ version: 1, from: "2026-09-30", summary: "Open task, 1 or more days past its due date. Replaces DailyBriefingCollector's TaskOverdueDaysPast = 5 constant.", authoredBy: "A. Chen",
      clauses: [{ id: "1", quantifier: "compare", entity: "Task", where: ["status Open"], measure: "Days past due", op: ">=", value: "1", reads: ["task.name", "task.assignee", "task.due"] }],
      headline: "“{task.name}” was due {task.due}",
      message: "The task “{task.name}”, assigned to {task.assignee}, was due on {task.due} and is still open." }],
    suppression: { windowDays: 7, maxDismissals: 3, suppressDays: 30, reRaiseOn: "the due date moving again" },
    acted: 18, dismissed: 2,
  },
  {
    code: "POL-TASK-DUESOON", name: "Open task due within 3 days", shortName: "Task due soon",
    status: "In force", enabled: true, lane: "Do", subjectType: "Task", workType: "soon", priority: 500, scope: "All matters", countsTowardSuppression: true,
    shape: "Temporal", ruleType: "Threshold", severity: "low",
    reads: ["spaarke"],
    versions: [{ version: 1, from: "2026-09-30", summary: "Open task due in 3 days or fewer.", authoredBy: "A. Chen",
      clauses: [{ id: "1", quantifier: "compare", entity: "Task", where: ["status Open"], measure: "Days until due", op: "<=", value: "3", reads: ["task.name", "task.assignee", "task.due"] }],
      headline: "“{task.name}” is due {task.due}",
      message: "The task “{task.name}”, assigned to {task.assignee}, is due on {task.due}." }],
    suppression: { windowDays: 3, maxDismissals: 3, suppressDays: 30, reRaiseOn: "—" },
    acted: 11, dismissed: 1,
  },
  {
    code: "POL-WA-RESPONSE", name: "Work assignment past its response date", shortName: "Response overdue",
    status: "In force", enabled: true, lane: "Do", subjectType: "Work assignment", workType: "await", priority: 500, scope: "All matters", countsTowardSuppression: true,
    shape: "Temporal", ruleType: "Threshold", severity: "medium",
    reads: ["spaarke"],
    versions: [{ version: 1, from: "2026-09-30", summary: "Work assignment with no response, 1 or more days past sprk_responseduedate.", authoredBy: "A. Chen",
      clauses: [{ id: "1", quantifier: "compare", entity: "Work assignment", where: ["no response recorded"], measure: "Days past response date", op: ">=", value: "1",
        reads: ["assignment.name", "assignment.assignee", "assignment.due"] }],
      headline: "No response from {assignment.assignee} · due {assignment.due}",
      message: "{assignment.assignee} has not responded to “{assignment.name}”; a response was due on {assignment.due}." }],
    suppression: { windowDays: 5, maxDismissals: 3, suppressDays: 30, reRaiseOn: "the response date lapsing again" },
    acted: 6, dismissed: 1,
  },
  {
    code: "POL-TODO-OVERDUE", name: "Your To Do past its due date", shortName: "Overdue To Do",
    status: "In force", enabled: true, lane: "Do", subjectType: "To Do", workType: "finish", priority: 500, scope: "Your own To Dos", countsTowardSuppression: true,
    shape: "Temporal", ruleType: "Threshold", severity: "low",
    reads: ["spaarke"],
    versions: [{ version: 1, from: "2026-09-30", summary: "Open To Do owned by the reader, 1 or more days past due. Per-user by construction — sprk_todo has no membership fields (FR-30).", authoredBy: "A. Chen",
      clauses: [{ id: "1", quantifier: "compare", entity: "To Do", where: ["status Open", "owned by you"], measure: "Days past due", op: ">=", value: "1", reads: ["todo.name", "todo.due"] }],
      headline: "“{todo.name}” was due {todo.due}",
      message: "Your To Do “{todo.name}” was due on {todo.due} and is still open." }],
    suppression: { windowDays: 7, maxDismissals: 3, suppressDays: 30, reRaiseOn: "the due date moving again" },
    acted: 9, dismissed: 0,
  },
  // ── Email Review — its own surface, the shared mechanism (decision 28b) ──
  {
    code: "POL-EMAIL-MATCH", name: "Inbound email with no confirmed record match", shortName: "Email awaiting a match",
    status: "In force", enabled: true, lane: "Do", surface: "Email Review", subjectType: "Communication", priority: 500, scope: "All mailboxes", countsTowardSuppression: false,
    shape: "Deviation", ruleType: "Switch", severity: "low",
    reads: ["exchange"],
    versions: [{ version: 1, from: "2026-10-01", summary: "Communication whose association status is not Resolved. Dismissals judge our match, not this rule — they never count toward suppression.", authoredBy: "A. Chen",
      clauses: [{ id: "1", quantifier: "compare", entity: "Communication", where: ["association status is not Resolved"], measure: "Association resolved", op: "<=", value: "No", reads: ["email.subject", "email.sender"] }],
      headline: "{email.subject}", message: "An email from {email.sender} has no confirmed record match." }],
    suppression: { windowDays: 0, maxDismissals: 3, suppressDays: 30, reRaiseOn: "—" },
    acted: 41, dismissed: 6,
  },
];

// ── Matters ──────────────────────────────────────────────────────────────────────────

const ad = (asOf = "2026-10-01T08:34:00") => ({ sourceId: "aderant", asOf });
const lt = { sourceId: "legaltracker", asOf: "2026-10-01T05:10:00" };
const sp = { sourceId: "spaarke", asOf: "2026-10-01T09:12:00" };

export const MATTERS: Matter[] = [
  {
    id: "m4471", number: "4471", name: "Acme v. Northwind", practice: "Litigation", phase: "Phase 3 · Discovery",
    firm: "Fenwick & Calder LLP", budget: 200000, invoiced: 236400,
    attributes: [
      { label: "Matter", value: "2026-LIT-4471 · Acme v. Northwind", owner: "source", provenance: ad() },
      { label: "Practice · phase", value: "Litigation · Phase 3 · Discovery", owner: "source", provenance: ad() },
      { label: "Outside counsel", value: "Fenwick & Calder LLP (R. Salazar)", owner: "source", provenance: ad() },
      { label: "Responsible attorney", value: "J. Whitfield", owner: "spaarke", provenance: sp },
      { label: "Budget", value: "$200,000 · last revised 3 Jan 2026", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "$236,400 · 6 invoices", owner: "source", provenance: lt },
    ],
    links: [
      { id: "COM-77120", kind: "Communication", title: "R. Salazar — Re: Review scope, additional custodians", meta: "12 Sep · classified Scope / budget change (0.94)", linkedBy: "Matter number in subject · rung 3 · 0.97" },
      { id: "COM-76802", kind: "Communication", title: "R. Salazar — Northwind production schedule", meta: "2 Sep · classified Status update (0.89)", linkedBy: "Thread affinity · 0.92" },
      { id: "COM-76311", kind: "Communication", title: "J. Whitfield — Deposition prep, week of 7 Sep", meta: "28 Aug · classified Scheduling (0.91)", linkedBy: "Sender–matter affinity · 0.86" },
      { id: "INV-8832", kind: "Invoice", title: "INV-8832 · $41,200", meta: "29 Sep · August fees", linkedBy: "Legal Tracker matter ID ↔ Aderant number · deterministic" },
      { id: "INV-8831", kind: "Invoice", title: "INV-8831 · $38,900", meta: "31 Aug · July fees", linkedBy: "Legal Tracker matter ID ↔ Aderant number · deterministic" },
      { id: "INV-8830", kind: "Invoice", title: "INV-8830 · $44,100", meta: "31 Jul · June fees", linkedBy: "Legal Tracker matter ID ↔ Aderant number · deterministic" },
      { id: "BR-0012", kind: "Budget revision", title: "$150,000 → $200,000", meta: "3 Jan 2026 · J. Ortiz · “Phase 3 approved”", linkedBy: "Recorded on the matter in Matter Management — no gate, so no Decision Record" },
      { id: "DOC-iM-5512", kind: "Document", title: "Engagement letter — Fenwick & Calder", meta: "iManage · reference mode, not mirrored", linkedBy: "Workspace folder ↔ matter number" },
      { id: "EV-3301", kind: "Task", title: "Draft deposition outline — Whitfield", meta: "Maria Reyes · due 26 Sep · Open", linkedBy: "Created on the matter by J. Whitfield" },
      { id: "EV-3307", kind: "Task", title: "Collect custodian list from Acme IT", meta: "Maria Reyes · due 29 Sep · Open", linkedBy: "Created on the matter by Maria Reyes" },
    ],
  },
  {
    id: "m4502", number: "4502", name: "Halvorsen data incident", practice: "Litigation · class action", phase: "Phase 2 · Pleadings",
    firm: "Kessler Brandt LLP", budget: 450000, invoiced: null,
    attributes: [
      { label: "Matter", value: "2026-LIT-4502 · Halvorsen data incident", owner: "source", provenance: ad() },
      { label: "Practice · phase", value: "Litigation · class action · Phase 2", owner: "source", provenance: ad() },
      { label: "Outside counsel", value: "Kessler Brandt LLP (A. Lindqvist)", owner: "source", provenance: ad() },
      { label: "Budget", value: "$450,000 · set 4 Feb 2026, never revised", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "", owner: "source", provenance: { sourceId: "ledes-kb", asOf: "2026-08-18T11:00:00" } },
    ],
    links: [
      { id: "COM-77391", kind: "Communication", title: "A. Lindqvist — 2027 rate notice", meta: "24 Sep · classified Fee / rate change (0.88)", linkedBy: "Sender–matter affinity · 0.90" },
      { id: "COM-77402", kind: "Communication", title: "A. Lindqvist — Re: 2027 rate notice (clarification)", meta: "25 Sep · classified Fee / rate change (0.81)", linkedBy: "Thread affinity · 0.95" },
      { id: "INV-KB-0419", kind: "Invoice", title: "KB-0419 · $96,750", meta: "18 Aug · last LEDES file received", linkedBy: "LEDES client-matter ID · deterministic" },
      { id: "TD-0031", kind: "To Do", title: "Send litigation hold reminder to Halvorsen custodians", meta: "Maria Reyes · due 29 Sep · Open", linkedBy: "Added by Maria Reyes" },
    ],
  },
  {
    id: "m4533", number: "4533", name: "Meridian Health regulatory inquiry", practice: "Regulatory", phase: "Phase 2 · Production",
    firm: "Okafor Lane LLP", budget: 120000, invoiced: 88200,
    attributes: [
      { label: "Matter", value: "2026-REG-4533 · Meridian Health regulatory inquiry", owner: "source", provenance: ad() },
      { label: "Outside counsel", value: "Okafor Lane LLP (T. Okafor)", owner: "source", provenance: ad() },
      { label: "Budget", value: "$120,000 · set 2 Jun 2026", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "$88,200 · 3 invoices", owner: "source", provenance: lt },
    ],
    links: [
      { id: "COM-77266", kind: "Communication", title: "T. Okafor — Agency requests second production", meta: "26 Sep · classified Scope / budget change (0.91)", linkedBy: "Matter number in subject · rung 3 · 0.98" },
      { id: "EV-3315", kind: "Task", title: "File response to agency letter", meta: "Maria Reyes · due 2 Oct · Open", linkedBy: "Created on the matter by J. Ortiz" },
      { id: "WA-0218", kind: "Work assignment", title: "Second-production cost estimate", meta: "Okafor Lane LLP (T. Okafor) · response due 28 Sep", linkedBy: "Assigned by Maria Reyes" },
    ],
  },
  {
    id: "m4417", number: "4417", name: "Lumen licensing audit", practice: "IP · licensing", phase: "Audit",
    firm: "Halden & Pryce", budget: 90000, invoiced: 71300,
    attributes: [
      { label: "Matter", value: "2026-IP-4417 · Lumen licensing audit", owner: "source", provenance: ad() },
      { label: "Outside counsel", value: "Halden & Pryce (D. Pryce)", owner: "source", provenance: ad() },
      { label: "Budget", value: "$90,000", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "$71,300 · 4 invoices", owner: "source", provenance: lt },
    ],
    links: [
      { id: "INQ-0039", kind: "Inquiry", title: "INQ-0039 · Confirm Q3 accrual for licensing audit", meta: "Sent 22 Sep · awaiting reply", linkedBy: "Created by decision DR-0105" },
      { id: "COM-77450", kind: "Communication", title: "D. Pryce — Re: licensing audit, figures attached", meta: "30 Sep · NOT linked to INQ-0039", linkedBy: "Sender–matter affinity · 0.58 (below 0.85 auto-link)" },
      { id: "WA-0221", kind: "Work assignment", title: "Reconcile royalty schedules", meta: "J. Ortiz · response due 30 Sep", linkedBy: "Assigned by Maria Reyes" },
    ],
  },
  {
    id: "m4388", number: "4388", name: "Corvex supply dispute", practice: "Commercial", phase: "Negotiation",
    firm: "Whitcombe Ross", budget: 60000, invoiced: 73200,
    attributes: [
      { label: "Matter", value: "2026-COM-4388 · Corvex supply dispute", owner: "source", provenance: ad() },
      { label: "Budget", value: "$60,000", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "$73,200", owner: "source", provenance: lt },
    ],
    links: [],
  },
  {
    id: "m4460", number: "4460", name: "Tessera employment arbitration", practice: "Employment", phase: "Hearing prep",
    firm: "Marsh Okoye LLP", budget: 140000, invoiced: 97600,
    attributes: [
      { label: "Matter", value: "2026-EMP-4460 · Tessera employment arbitration", owner: "source", provenance: ad() },
      { label: "Budget", value: "$140,000 · revised 24 Sep 2026", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "$97,600", owner: "source", provenance: lt },
    ],
    links: [
      { id: "COM-77012", kind: "Communication", title: "Marsh Okoye — Additional expert witness", meta: "22 Sep · classified Fee / rate change (0.86)", linkedBy: "Matter number in subject · rung 3 · 0.96" },
      { id: "BR-0031", kind: "Budget revision", title: "$110,000 → $140,000", meta: "24 Sep · J. Ortiz · “Expert witness added”", linkedBy: "Recorded on the matter in Matter Management" },
    ],
  },
  { id: "m4490", number: "4490", name: "Bayfield lease restructuring", practice: "Real estate", phase: "Drafting", firm: "Marsh Okoye LLP", budget: 75000, invoiced: 51000, attributes: [], links: [
    { id: "INQ-0041", kind: "Inquiry", title: "INQ-0041 · Budget impact of revised lease scope", meta: "Sent 29 Sep · reply due 6 Oct", linkedBy: "Created by decision DR-0106" },
    { id: "TD-0000", kind: "To Do", title: "Check Marsh Okoye's revised estimate is in", meta: "Maria Reyes · due 6 Oct", linkedBy: "Created by decision DR-0106" },
    { id: "EV-3318", kind: "Task", title: "Review Bayfield draft lease v3", meta: "Maria Reyes · due 3 Oct · Open", linkedBy: "Created on the matter by K. Patel" },
  ] },
  { id: "m4455", number: "4455", name: "Orion joint venture", practice: "Corporate", phase: "Diligence", firm: "Fenwick & Calder LLP", budget: 160000, invoiced: 92000, attributes: [], links: [
    { id: "TD-0027", kind: "To Do", title: "Send Orion diligence checklist to Fenwick & Calder", meta: "Maria Reyes · completed 30 Sep", linkedBy: "Added by Maria Reyes" },
  ] },
  { id: "m4402", number: "4402", name: "Northgate panel review", practice: "Commercial", phase: "Closing", firm: "Whitcombe Ross", budget: 40000, invoiced: 38100,
    attributes: [
      { label: "Matter", value: "2026-COM-4402 · Northgate panel review", owner: "source", provenance: ad() },
      { label: "Outside counsel", value: "Whitcombe Ross (S. Whitcombe)", owner: "source", provenance: ad() },
      { label: "Budget", value: "$40,000 · set 12 May 2026", owner: "spaarke", provenance: sp },
      { label: "Invoiced to date", value: "$38,100 · 4 invoices", owner: "source", provenance: lt },
    ],
    links: [] },
];

// ── Inquiries ────────────────────────────────────────────────────────────────────────

export const INQUIRIES: Inquiry[] = [
  { id: "INQ-0039", matterId: "m4417", to: "D. Pryce", firm: "Halden & Pryce", subject: "Confirm Q3 accrual for licensing audit", sentAt: "2026-09-22T10:40:00", dueAt: "2026-09-29T17:00:00", status: "Awaiting reply" },
  { id: "INQ-0041", matterId: "m4490", to: "K. Marsh", firm: "Marsh Okoye LLP", subject: "Budget impact of revised lease scope", sentAt: "2026-09-29T14:22:00", dueAt: "2026-10-06T17:00:00", status: "Awaiting reply" },
];

// ── Flags ────────────────────────────────────────────────────────────────────────────

const ex = (asOf: string, via: string) => ({ sourceId: "exchange", asOf, via });

export const FLAGS: Flag[] = [
  // 1 · Cross-source (Correlation / Existence) — the pitch
  {
    id: "SIG-20931", policyCode: "POL-COMMIT-BUDGET", policyVersion: 2, matterId: "m4471",
    subject: { kind: "Matter", id: "m4471", label: "Matter 4471" }, communicationId: "COM-77120",
    severity: "high", raisedAt: "2026-09-22T06:00:00", evaluatedAt: LAST_RUN.at, status: "Open",
    headline: [{ text: "Email classified as scope / budget change, 12 Sep", clause: "1" }, { text: " · " }, { text: "no budget revision since", clause: "2" }],
    sentence: [
      { text: "Fenwick & Calder's email of 12 Sep was classified as a scope / budget change", clause: "1" },
      { text: ", and " },
      { text: "the budget has not been revised since", clause: "2" },
      { text: "." },
    ],
    clauses: [
      { id: "1", plain: "A message on this matter, received in the last 30 days, is classified Fee / rate change or Scope / budget change, and was not dismissed in review.",
        formal: "exists sprk_communication[regardingmatter = @subject, triagecategory in (Fee/rate, Scope/budget), receiveddate >= now-30d, reviewoutcome != Dismiss]",
        witnessEvidenceId: "e2", readsSourceId: "exchange" },
      { id: "2", plain: "No budget revision on this matter was recorded in the last 30 days.",
        formal: "notExists sprk_budgetrevision[matter = @subject, revisedon >= now-30d]",
        witnessEvidenceId: "e3", readsSourceId: "spaarke" },
    ],
    evidence: [
      { id: "e1", tier: "Fact", text: "$236,400 invoiced against a $200,000 budget (118%).", detail: "6 invoices · INV-8830…8832 latest.", provenance: lt },
      { id: "e2", tier: "Observation", text: "Email from R. Salazar (Fenwick & Calder), 12 Sep, classified Scope / budget change.",
        quote: "…we will need to add three additional custodians to the review set, which will extend the document review phase into November…",
        confidence: 0.94, tests: "1", provenance: ex("2026-09-12T16:03:00", "matter number in subject · rung 3 · 0.97"), objectLink: "View thread" },
      { id: "e3", tier: "Fact", text: "No budget revision recorded since 1 Sep (the 30-day window).", detail: "Last revision 3 Jan 2026 — $150,000 → $200,000, J. Ortiz.", tests: "2", provenance: { sourceId: "spaarke", asOf: LAST_RUN.at } },
    ],
    actionIds: ["send-budget-inquiry", "revise-budget", "dismiss"],
  },
  // 2 · Single-source threshold — the plumbing proof, not the pitch
  {
    id: "SIG-20877", policyCode: "POL-BUDGET-THR", policyVersion: 2, matterId: "m4471",
    subject: { kind: "Matter", id: "m4471", label: "Matter 4471" },
    severity: "medium", raisedAt: "2026-09-30T06:00:00", evaluatedAt: LAST_RUN.at, status: "Open",
    headline: [{ text: "Invoiced 118% of budget, at or above 115%", clause: "1" }],
    sentence: [
      { text: "Invoiced spend is 118% of budget, at or above this rule's 115% threshold", clause: "1" },
      { text: "." },
    ],
    clauses: [
      { id: "1", plain: "Invoiced to date ÷ budget is 1.15 or more.", formal: "sprk_matter.invoicedtodate / sprk_matter.budget >= 1.15", witnessEvidenceId: "e1", readsSourceId: "legaltracker" },
    ],
    evidence: [
      { id: "e1", tier: "Fact", text: "$236,400 invoiced against a $200,000 budget (118%).", detail: "INV-8832 ($41,200, 29 Sep) took it over 115%.", tests: "1", provenance: lt },
    ],
    actionIds: ["approve-variance", "send-budget-inquiry", "revise-budget", "dismiss"],
  },
  // 3 · Cross-source WITH A GAP — spend evidence from a stale file drop
  {
    id: "SIG-20915", policyCode: "POL-COMMIT-BUDGET", policyVersion: 2, matterId: "m4502",
    subject: { kind: "Matter", id: "m4502", label: "Matter 4502" }, communicationId: "COM-77391",
    severity: "high", raisedAt: "2026-09-25T06:00:00", evaluatedAt: LAST_RUN.at, status: "Open",
    headline: [{ text: "Email classified as fee / rate change, 24 Sep", clause: "1" }, { text: " · " }, { text: "no budget revision since", clause: "2" }],
    sentence: [
      { text: "Kessler Brandt's email of 24 Sep was classified as a fee / rate change", clause: "1" },
      { text: ", and " },
      { text: "the budget has not been revised since", clause: "2" },
      { text: "." },
    ],
    clauses: [
      { id: "1", plain: "A message on this matter, received in the last 30 days, is classified Fee / rate change or Scope / budget change, and was not dismissed in review.",
        formal: "exists sprk_communication[regardingmatter = @subject, triagecategory in (Fee/rate, Scope/budget), receiveddate >= now-30d, reviewoutcome != Dismiss]",
        witnessEvidenceId: "e2", readsSourceId: "exchange" },
      { id: "2", plain: "No budget revision on this matter was recorded in the last 30 days.",
        formal: "notExists sprk_budgetrevision[matter = @subject, revisedon >= now-30d]",
        witnessEvidenceId: "e3", readsSourceId: "spaarke" },
    ],
    evidence: [
      { id: "e1", tier: "Gap", text: "Spend position unavailable.", detail: "Kessler Brandt's LEDES file was last received 18 Aug — 44 days ago, against a monthly cadence. Shown as a gap, not as zero.",
        provenance: { sourceId: "ledes-kb", asOf: "2026-08-18T11:00:00" }, objectLink: "Show last good snapshot (18 Aug)" },
      { id: "e2", tier: "Observation", text: "Email from A. Lindqvist (Kessler Brandt), 24 Sep, classified Fee / rate change. One other message also matched.",
        quote: "…please note our 2027 rates will increase by 6% effective 1 November, including for matters already in progress…",
        confidence: 0.88, tests: "1", provenance: ex("2026-09-24T09:41:00", "sender–matter affinity · 0.90"), objectLink: "View thread" },
      { id: "e3", tier: "Fact", text: "No budget revision recorded since 1 Sep (the 30-day window).", detail: "None on record — budget set 4 Feb 2026 at $450,000.", tests: "2", provenance: { sourceId: "spaarke", asOf: LAST_RUN.at } },
    ],
    actionIds: ["send-budget-inquiry", "revise-budget", "dismiss"],
  },
  // 4 · Cross-source — will clear on its own in the sweep scenario
  {
    id: "SIG-20940", policyCode: "POL-COMMIT-BUDGET", policyVersion: 2, matterId: "m4533",
    subject: { kind: "Matter", id: "m4533", label: "Matter 4533" }, communicationId: "COM-77266",
    severity: "high", raisedAt: "2026-09-28T06:00:00", evaluatedAt: LAST_RUN.at, status: "Open",
    headline: [{ text: "Email classified as scope / budget change, 26 Sep", clause: "1" }, { text: " · " }, { text: "no budget revision since", clause: "2" }],
    sentence: [
      { text: "Okafor Lane's email of 26 Sep was classified as a scope / budget change", clause: "1" },
      { text: ", and " },
      { text: "the budget has not been revised since", clause: "2" },
      { text: "." },
    ],
    clauses: [
      { id: "1", plain: "A message on this matter, received in the last 30 days, is classified Fee / rate change or Scope / budget change, and was not dismissed in review.",
        formal: "exists sprk_communication[regardingmatter = @subject, triagecategory in (Fee/rate, Scope/budget), receiveddate >= now-30d, reviewoutcome != Dismiss]",
        witnessEvidenceId: "e2", readsSourceId: "exchange" },
      { id: "2", plain: "No budget revision on this matter was recorded in the last 30 days.",
        formal: "notExists sprk_budgetrevision[matter = @subject, revisedon >= now-30d]",
        witnessEvidenceId: "e3", readsSourceId: "spaarke" },
    ],
    evidence: [
      { id: "e1", tier: "Fact", text: "$88,200 invoiced against a $120,000 budget (74%).", detail: "3 invoices · LT-5521 latest.", provenance: lt },
      { id: "e2", tier: "Observation", text: "Email from T. Okafor (Okafor Lane), 26 Sep, classified Scope / budget change.",
        quote: "…the agency has requested a second production; we estimate an additional four weeks of review…",
        confidence: 0.91, tests: "1", provenance: ex("2026-09-26T13:15:00", "matter number in subject · rung 3 · 0.98"), objectLink: "View thread" },
      { id: "e3", tier: "Fact", text: "No budget revision recorded since 1 Sep (the 30-day window).", detail: "Budget set 2 Jun 2026 at $120,000.", tests: "2", provenance: { sourceId: "spaarke", asOf: LAST_RUN.at } },
    ],
    actionIds: ["send-budget-inquiry", "revise-budget", "dismiss"],
  },
  // 5 · SLA / awaiting reply (Temporal) — evidence is the state of an outstanding action
  {
    id: "SIG-20902", policyCode: "POL-INQ-SLA", policyVersion: 1, matterId: "m4417",
    subject: { kind: "Inquiry", id: "INQ-0039", label: "Inquiry INQ-0039" },
    severity: "high", raisedAt: "2026-09-30T06:00:00", evaluatedAt: LAST_RUN.at, status: "Open",
    headline: [{ text: "No reply linked to INQ-0039", clause: "2" }, { text: " · " }, { text: "SLA lapsed 29 Sep", clause: "1" }],
    sentence: [
      { text: "Inquiry INQ-0039 to Halden & Pryce was sent on 22 Sep and its 5-business-day SLA lapsed on 29 Sep", clause: "1" },
      { text: ", and " },
      { text: "no reply has been linked to it", clause: "2" },
      { text: "." },
    ],
    clauses: [
      { id: "1", plain: "The inquiry is awaiting reply and was sent more than 5 business days ago.",
        formal: "sprk_servicerequest[direction = Outbound, status = AwaitingReply, sentdate < addBusinessDays(now, -5)]",
        witnessEvidenceId: "e1", readsSourceId: "spaarke" },
      { id: "2", plain: "No inbound message is linked to the inquiry.",
        formal: "notExists sprk_communication[direction = Inbound, regardingrequest = @subject]",
        witnessEvidenceId: "e2", readsSourceId: "exchange" },
    ],
    evidence: [
      { id: "e1", tier: "Fact", text: "INQ-0039 sent 22 Sep by M. Reyes to D. Pryce — “Confirm Q3 accrual for licensing audit”.", detail: "2 business days past the SLA.",
        tests: "1", provenance: { sourceId: "spaarke", asOf: NOW },
        timeline: [
          { label: "Sent", at: "2026-09-22T10:40:00", state: "done" },
          { label: "SLA due", at: "2026-09-29T17:00:00", state: "missed" },
          { label: "Now", at: NOW, state: "now" },
        ] },
      { id: "e2", tier: "Fact", text: "No inbound message is linked to INQ-0039.", detail: "Mailbox monitoring is live; last checked 4 minutes ago.", tests: "2", provenance: { sourceId: "exchange", asOf: "2026-10-01T09:08:00" } },
      { id: "e3", tier: "Observation", text: "An unlinked email from D. Pryce on 30 Sep may be a reply.",
        quote: "Re: licensing audit — figures attached as discussed…", confidence: 0.58,
        detail: "Association confidence 0.58 is below the 0.85 auto-link threshold, so it was not linked.",
        provenance: ex("2026-09-30T15:22:00", "sender–matter affinity · 0.58"), objectLink: "View message" },
    ],
    actionIds: ["escalate", "extend-sla", "close-inquiry", "dismiss"],
  },

  // ── Closed history (each resolution type) ──
  {
    id: "SIG-20850", policyCode: "POL-COMMIT-BUDGET", policyVersion: 2, matterId: "m4490",
    subject: { kind: "Matter", id: "m4490", label: "Matter 4490" }, severity: "high",
    raisedAt: "2026-09-27T06:00:00", evaluatedAt: "2026-09-29T06:00:00", status: "Acted",
    closedAt: "2026-09-29T14:22:00", closedBy: "Maria Reyes", closedNote: "Sent budget inquiry INQ-0041.", decisionId: "DR-0106",
    headline: [{ text: "Email classified as scope / budget change, 24 Sep", clause: "1" }, { text: " · " }, { text: "no budget revision since", clause: "2" }],
    sentence: [{ text: "Marsh Okoye's email of 24 Sep was classified as a scope / budget change", clause: "1" }, { text: ", and " }, { text: "the budget has not been revised since", clause: "2" }, { text: "." }],
    clauses: [], evidence: [], actionIds: [],
  },
  {
    id: "SIG-20861", policyCode: "POL-COMMIT-BUDGET", policyVersion: 2, matterId: "m4455",
    subject: { kind: "Matter", id: "m4455", label: "Matter 4455" }, severity: "high",
    raisedAt: "2026-09-23T06:00:00", evaluatedAt: "2026-09-27T12:00:00", status: "ConditionCleared",
    closedAt: "2026-09-27T12:00:00", closedBy: "Evaluation sweep run #2276",
    closedNote: "J. Ortiz recorded a budget revision in Matter Management; clause 2 stopped holding. No one dismissed this, so it does not count toward suppression.",
    headline: [{ text: "Email classified as scope / budget change, 21 Sep", clause: "1" }, { text: " · " }, { text: "no budget revision since", clause: "2" }],
    sentence: [{ text: "Fenwick & Calder's email of 21 Sep was classified as a scope / budget change", clause: "1" }, { text: ", and " }, { text: "the budget has not been revised since", clause: "2" }, { text: "." }],
    clauses: [], evidence: [], actionIds: [],
  },
  {
    id: "SIG-20712", policyCode: "POL-COMMIT-BUDGET", policyVersion: 1, matterId: "m4471",
    subject: { kind: "Matter", id: "m4471", label: "Matter 4471" }, severity: "high",
    raisedAt: "2026-09-13T06:00:00", evaluatedAt: "2026-09-22T06:00:00", status: "Superseded",
    closedAt: "2026-09-22T06:00:00", closedBy: "Policy v2 published", supersededBy: "SIG-20931",
    closedNote: "Re-evaluated under v2 on publication; replaced by SIG-20931. Old flags keep citing v1.",
    headline: [{ text: "Email classified as scope / budget change, 12 Sep", clause: "1" }],
    sentence: [{ text: "A message on 12 Sep was classified as a scope / budget change.", clause: "1" }],
    clauses: [], evidence: [], actionIds: [],
  },
  {
    id: "SIG-20790", policyCode: "POL-BUDGET-THR", policyVersion: 2, matterId: "m4388",
    subject: { kind: "Matter", id: "m4388", label: "Matter 4388" }, severity: "medium",
    raisedAt: "2026-09-17T06:00:00", evaluatedAt: "2026-09-18T06:00:00", status: "Dismissed",
    closedAt: "2026-09-18T11:05:00", closedBy: "K. Patel", closedNote: "Already approved offline — 3rd dismissal; this matter is now suppressed.", decisionId: "DR-0104",
    headline: [{ text: "Invoiced 122% of budget, at or above 115%", clause: "1" }],
    sentence: [{ text: "Invoiced spend is 122% of budget, at or above this rule's 115% threshold", clause: "1" }, { text: "." }],
    clauses: [], evidence: [], actionIds: [],
  },
  {
    id: "SIG-20655", policyCode: "POL-RATE-CARD", policyVersion: 1, matterId: "m4402",
    subject: { kind: "Matter", id: "m4402", label: "Matter 4402" }, severity: "medium",
    raisedAt: "2026-09-09T06:00:00", evaluatedAt: "2026-09-15T09:00:00", status: "PolicyRetired",
    closedAt: "2026-09-15T09:00:00", closedBy: "A. Chen retired POL-RATE-CARD",
    closedNote: "The rule was retired; its open flags closed without a decision. Nothing was decided about this matter.",
    headline: [{ text: "Rate on LT-5310 above the rate card", clause: "1" }],
    sentence: [{ text: "A timekeeper rate on LT-5310 is above the Whitcombe Ross rate card", clause: "1" }, { text: "." }],
    clauses: [], evidence: [], actionIds: [],
  },

  // ── Do lane: tasks, work assignments and To Dos that slipped (BR-2). Same row, same wizard, same record ──
  doItem({ id: "SIG-20941", policy: "POL-TASK-OVERDUE", matterId: "m4471", kind: "Task", subjectId: "EV-3301", name: "Draft deposition outline — Whitfield",
    due: "2026-09-26", created: "2026-09-14T10:00:00", createdBy: "J. Whitfield", severity: "medium",
    actions: ["complete-item", "reschedule-item", "reassign-item"] }),
  doItem({ id: "SIG-20942", policy: "POL-TASK-OVERDUE", matterId: "m4471", kind: "Task", subjectId: "EV-3307", name: "Collect custodian list from Acme IT",
    due: "2026-09-29", created: "2026-09-16T15:20:00", createdBy: "Maria Reyes", severity: "medium",
    actions: ["complete-item", "reschedule-item", "reassign-item"] }),
  doItem({ id: "SIG-20947", policy: "POL-TODO-OVERDUE", matterId: "m4502", kind: "To Do", subjectId: "TD-0031", name: "Send litigation hold reminder to Halvorsen custodians",
    due: "2026-09-29", created: "2026-09-21T09:05:00", createdBy: "Maria Reyes", severity: "low",
    actions: ["complete-item", "reschedule-item"] }),
  doItem({ id: "SIG-20943", policy: "POL-TASK-DUESOON", matterId: "m4533", kind: "Task", subjectId: "EV-3315", name: "File response to agency letter",
    due: "2026-10-02", created: "2026-09-26T16:00:00", createdBy: "J. Ortiz", severity: "low",
    actions: ["complete-item", "reschedule-item", "reassign-item"] }),
  doItem({ id: "SIG-20944", policy: "POL-TASK-DUESOON", matterId: "m4490", kind: "Task", subjectId: "EV-3318", name: "Review Bayfield draft lease v3",
    due: "2026-10-03", created: "2026-09-24T11:30:00", createdBy: "K. Patel", severity: "low",
    actions: ["complete-item", "reschedule-item", "reassign-item"] }),
  doItem({ id: "SIG-20945", policy: "POL-WA-RESPONSE", matterId: "m4533", kind: "Work assignment", subjectId: "WA-0218", name: "Second-production cost estimate",
    due: "2026-09-28", created: "2026-09-21T14:00:00", createdBy: "Maria Reyes", assignee: "Okafor Lane LLP (T. Okafor)", severity: "medium",
    actions: ["chase-response", "extend-response", "reassign-item", "record-response"] }),
  doItem({ id: "SIG-20946", policy: "POL-WA-RESPONSE", matterId: "m4417", kind: "Work assignment", subjectId: "WA-0221", name: "Reconcile royalty schedules",
    due: "2026-09-30", created: "2026-09-23T10:15:00", createdBy: "Maria Reyes", assignee: "J. Ortiz", severity: "medium",
    actions: ["chase-response", "extend-response", "reassign-item", "record-response"] }),
  {
    ...doItem({ id: "SIG-20930", policy: "POL-TODO-OVERDUE", matterId: "m4455", kind: "To Do", subjectId: "TD-0027", name: "Send Orion diligence checklist to Fenwick & Calder",
      due: "2026-09-29", created: "2026-09-22T09:00:00", createdBy: "Maria Reyes", severity: "low", actions: [], raised: "2026-09-30T06:00:00" }),
    status: "Acted", closedAt: "2026-09-30T16:40:00", closedBy: "Maria Reyes", closedNote: "TD-0027 completed.", decisionId: "DR-0107",
  },
];

/** A Do-lane work item. The subject is the task / To Do / assignment; the row it sits in is still its matter (decision 28). */
function doItem(o: {
  id: string; policy: string; matterId: string; kind: "Task" | "To Do" | "Work assignment"; subjectId: string; name: string; due: string;
  created: string; createdBy: string; assignee?: string; severity: Flag["severity"]; actions: string[]; raised?: string;
}): Flag {
  const days = Math.round((new Date(`${NOW.slice(0, 10)}T00:00:00`).getTime() - new Date(`${o.due}T00:00:00`).getTime()) / 86_400_000);
  const dueText = `${Number(o.due.slice(8))} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(o.due.slice(5, 7)) - 1]}`;
  const who = o.assignee ?? "Maria Reyes";
  const wa = o.kind === "Work assignment";
  const soon = days < 0;
  const noun = o.kind === "To Do" ? "Your To Do" : wa ? "The work assignment" : "The task";
  const headline = wa ? `No response from ${who.split(" (")[0]} · due ${dueText}` : `“${o.name}” ${soon ? "is due" : "was due"} ${dueText}`;
  const sentence = wa
    ? `${who.split(" (")[0]} has not responded to “${o.name}”; a response was due on ${dueText}`
    : soon ? `${noun} “${o.name}”${o.kind === "Task" ? `, assigned to ${who === "Maria Reyes" ? "you" : who},` : ""} is due on ${dueText}`
      : `${noun} “${o.name}”${o.kind === "Task" ? `, assigned to ${who === "Maria Reyes" ? "you" : who},` : ""} was due on ${dueText} and is still open`;
  const measure = soon ? `due in ${-days} ${-days === 1 ? "day" : "days"}` : `${days} ${days === 1 ? "day" : "days"} past ${wa ? "the response date" : "due"}`;
  return {
    id: o.id, policyCode: o.policy, policyVersion: 1, matterId: o.matterId,
    subject: { kind: o.kind, id: o.subjectId, label: o.name }, due: o.due, assignee: who,
    severity: o.severity, raisedAt: o.raised ?? (soon ? "2026-09-30T06:00:00" : `${o.due}T00:00:00` > "2026-09-30" ? "2026-10-01T06:00:00" : "2026-09-30T06:00:00"),
    evaluatedAt: LAST_RUN.at, status: "Open",
    headline: [{ text: headline, clause: "1" }],
    sentence: [{ text: sentence, clause: "1" }, { text: "." }],
    clauses: [{
      id: "1",
      plain: wa ? "No response is recorded and the response date has passed." : soon ? "The item is open and due in 3 days or fewer." : "The item is open and its due date has passed.",
      formal: wa ? "sprk_workassignment[statuscode = Open, responsedate = null, responseduedate < today]"
        : o.kind === "To Do" ? "sprk_todo[statuscode = Open, owninguser = @me, duedate < today]"
          : soon ? "sprk_event[type = Task, statuscode = Open, duedate <= today + 3]" : "sprk_event[type = Task, statuscode = Open, duedate < today]",
      witnessEvidenceId: "e1", readsSourceId: "spaarke",
    }],
    evidence: [{
      id: "e1", tier: "Fact", tests: "1",
      text: `${o.kind} ${o.subjectId} “${o.name}” — ${wa ? "response " : ""}due ${dueText}, ${measure}. Status Open.`,
      detail: wa ? `Assigned to ${who} by ${o.createdBy} on ${o.created.slice(8, 10).replace(/^0/, "")} Sep.` : `${o.kind === "To Do" ? "Added" : `Assigned to ${who}`} by ${o.createdBy} on ${o.created.slice(8, 10).replace(/^0/, "")} Sep.`,
      provenance: { sourceId: "spaarke", asOf: NOW },
      timeline: [
        { label: wa ? "Assigned" : "Created", at: o.created, state: "done" },
        { label: wa ? "Response due" : "Due", at: `${o.due}T17:00:00`, state: soon ? "now" : "missed" },
        ...(soon ? [] : [{ label: "Now", at: NOW, state: "now" as const }]),
      ],
    }],
    actionIds: [...o.actions, "dismiss-work"],
  };
}

// ── Suppression ──────────────────────────────────────────────────────────────────────

export const SUPPRESSIONS: Suppression[] = [
  {
    matterId: "m4388", policyCode: "POL-BUDGET-THR", dismissals: 3, permanent: true, until: "2026-10-18T11:05:00",
    wouldFireNow: "Invoiced spend is 122% of budget — the rule would fire today.",
    reasons: ["Already approved offline", "Already approved offline", "Already approved offline"],
  },
];

// ── Decision Record (append-only) ────────────────────────────────────────────────────

export const DECISIONS: DecisionRecord[] = [
  { id: "DR-0101", at: "2026-08-14T15:30:00", matterId: "m4388", flagIds: ["SIG-20388"], kind: "Dismissed", recordClass: "Dismissal",
    proposed: "Dismiss flag", because: "Invoiced spend 112% of budget (Legal Tracker, 14 Aug).",
    policyCode: "POL-BUDGET-THR", policyVersion: 2, gate: "Reason required", decidedBy: "K. Patel", role: "Legal Ops Analyst",
    outcome: "Flag closed · suppression 14 days (1 of 3)", reason: "Already approved offline", actionRef: null,
    factSnapshot: ["invoiced $67,200", "budget $60,000", "ratio 1.12"] },
  { id: "DR-0102", at: "2026-09-02T09:48:00", matterId: "m4388", flagIds: ["SIG-20561"], kind: "Dismissed", recordClass: "Dismissal",
    proposed: "Dismiss flag", because: "Invoiced spend 118% of budget (Legal Tracker, 1 Sep).",
    policyCode: "POL-BUDGET-THR", policyVersion: 2, gate: "Reason required", decidedBy: "Maria Reyes", role: "Legal Ops Manager",
    outcome: "Flag closed · suppression 14 days (2 of 3)", reason: "Already approved offline", actionRef: null,
    factSnapshot: ["invoiced $70,800", "budget $60,000", "ratio 1.18"] },
  { id: "DR-0103", at: "2026-09-08T16:12:00", matterId: "m4417", flagIds: [], kind: "Denied", recordClass: "Judgement",
    proposed: "Approve accrual of $18,500 (staged by Assistant)", because: "Quarter-end accrual request with no firm confirmation.",
    policyCode: "POL-INQ-SLA", policyVersion: 1, gate: "Confirmation required · financial", decidedBy: "K. Patel", role: "Legal Ops Analyst",
    outcome: "Denied at the gate — nothing executed", reason: "Need the firm to confirm the figure first", actionRef: "approve-accrual",
    factSnapshot: ["requested accrual $18,500", "no firm confirmation on file"] },
  { id: "DR-0104", at: "2026-09-18T11:05:00", matterId: "m4388", flagIds: ["SIG-20790"], kind: "Dismissed", recordClass: "Dismissal",
    proposed: "Dismiss flag", because: "Invoiced spend 122% of budget (Legal Tracker, 17 Sep).",
    policyCode: "POL-BUDGET-THR", policyVersion: 2, gate: "Reason required", decidedBy: "K. Patel", role: "Legal Ops Analyst",
    outcome: "Flag closed · 3rd dismissal — matter suppressed for this rule", reason: "Already approved offline", actionRef: null,
    factSnapshot: ["invoiced $73,200", "budget $60,000", "ratio 1.22"] },
  { id: "DR-0105", at: "2026-09-22T10:40:00", matterId: "m4417", flagIds: [], kind: "Authorized", recordClass: "Judgement",
    proposed: "Send inquiry to Halden & Pryce — confirm Q3 accrual", because: "Prior rejection DR-0103 needed firm confirmation.",
    policyCode: "POL-INQ-SLA", policyVersion: 1, gate: "Confirmation required · external", decidedBy: "Maria Reyes", role: "Legal Ops Manager",
    outcome: "INQ-0039 created · email sent · SLA due 29 Sep", actionRef: "send-inquiry",
    factSnapshot: ["requested accrual $18,500", "SLA 5 business days"] },
  { id: "DR-0106", at: "2026-09-29T14:22:00", matterId: "m4490", flagIds: ["SIG-20850"], kind: "Authorized", recordClass: "Judgement",
    proposed: "Send budget inquiry to Marsh Okoye LLP", because: "Email of 24 Sep classified Scope / budget change; no budget revision since 1 Sep.",
    policyCode: "POL-COMMIT-BUDGET", policyVersion: 2, gate: "Confirmation required · financial-external", decidedBy: "Maria Reyes", role: "Legal Ops Manager",
    outcome: "INQ-0041 created · email sent · SLA due 6 Oct", actionRef: "send-budget-inquiry",
    factSnapshot: ["Email from K. Marsh (Marsh Okoye), 24 Sep, classified Scope / budget change. (confidence 0.92)", "No budget revision recorded since 30 Aug (the 30-day window).", "$51,000 invoiced against a $75,000 budget (68%)."],
    steps: [
      { actionRef: "send-budget-inquiry", label: "Send budget inquiry", status: "done", gate: "Confirmation required · financial-external",
        outcome: "INQ-0041 created · email sent to K. Marsh · SLA due 6 Oct",
        values: { to: "K. Marsh <k.marsh@marshokoye.example>", subject: "4490 · Bayfield lease restructuring — revised estimate", sla: "5 business days",
          body: "Dear K. Marsh,\n\nYour email of 24 Sep mentioned a revised lease scope. The budget for this matter has not been revised since that message.\n\nCould you send a revised estimate for the remaining work on Bayfield lease restructuring, reflecting that change, by 6 October?\n\nKind regards,\nMaria Reyes\nLegal Operations" } },
      { actionRef: "revise-budget", label: "Revise budget", status: "skipped", gate: "Confirmation required · financial" },
    ],
    followOns: [
      { id: "add-todo", label: "Add To Do", summary: "“Check Marsh Okoye's revised estimate is in” · Maria Reyes · due 6 Oct",
        values: { title: "Check Marsh Okoye's revised estimate is in", assignee: "Maria Reyes (me)", due: "6 Oct" } },
    ] },
  { id: "DR-0107", at: "2026-09-30T16:40:00", matterId: "m4455", flagIds: ["SIG-20930"], kind: "Authorized", recordClass: "Routine",
    proposed: "Mark complete", because: "Your To Do “Send Orion diligence checklist to Fenwick & Calder” was due on 29 Sep and is still open.",
    policyCode: "POL-TODO-OVERDUE", policyVersion: 1, gate: "Your own work — recorded, no approval", decidedBy: "Maria Reyes", role: "Legal Ops Manager",
    outcome: "TD-0027 completed", actionRef: "complete-item",
    factSnapshot: ["To Do TD-0027 “Send Orion diligence checklist to Fenwick & Calder” — due 29 Sep, 1 day past due. Status Open."],
    steps: [{ actionRef: "complete-item", label: "Mark complete", status: "done", gate: "Your own work — recorded, no approval", outcome: "TD-0027 completed",
      values: { note: "Sent with the NDA pack." } }] },
];

// ── Action catalog ───────────────────────────────────────────────────────────────────

// What has to be done — the count filters. Partitions the list: every open issue has exactly one.
export const WORK_TYPES: WorkType[] = [
  { id: "ask", lane: "Decide", label: "Ask outside counsel", hint: "The rule recommends an inquiry to the firm" },
  { id: "fund", lane: "Decide", label: "Approve or rebudget", hint: "The rule recommends approving spend or revising the budget" },
  { id: "chase", lane: "Decide", label: "Chase a reply", hint: "An inquiry is waiting on the firm" },
  { id: "finish", lane: "Do", label: "Finish or reschedule", hint: "Tasks and To Dos past their due date" },
  { id: "soon", lane: "Do", label: "Coming due", hint: "Tasks due in the next 3 days" },
  { id: "await", lane: "Do", label: "Chase a response", hint: "Work you assigned, past its response date" },
];

/** Dismissing a Do-lane item: the reasons are about the work, not the rule's judgement. */
export const DISMISS_WORK_REASONS = [
  "Already done outside Spaarke",
  "Not mine — wrongly assigned",
  "No longer needed",
  "Duplicate",
  "Other",
];

export const DISMISS_REASONS = [
  "Already approved offline",
  "Not material",
  "Wrong matter — misresolved",
  "Duplicate of another flag",
  "Handled outside Spaarke",
  "Other",
];

export const ACTIONS: Record<string, ActionDef> = {
  "send-budget-inquiry": {
    id: "send-budget-inquiry", label: "Send budget inquiry", confirmLabel: "Confirm — send inquiry",
    verbPhrase: "Send a budget inquiry to {firm}", workType: "ask", summary: "Asks {firm} for a revised estimate and starts a 5-business-day reply clock.", risk: "external", gate: "Confirmation required · financial-external",
    params: [
      { id: "to", label: "To", kind: "text", required: true },
      { id: "subject", label: "Subject", kind: "text", required: true },
      { id: "body", label: "Message", kind: "textarea", required: true, assistantDrafted: true },
      { id: "sla", label: "Reply expected within", kind: "choice", required: true, options: ["5 business days", "10 business days"] },
    ],
    effects: [
      "Creates inquiry {inq} on Matter {num} (outbound service request)",
      "Sends the message above to {to}",
      "Starts an SLA — reply due {due}; POL-INQ-SLA watches it",
      "Writes nothing to Legal Tracker",
    ],
  },
  "revise-budget": {
    id: "revise-budget", label: "Revise budget", confirmLabel: "Confirm — revise budget",
    verbPhrase: "Revise the budget for Matter {num}", workType: "fund", summary: "Records a new budget for this matter (now {budget}).", risk: "financial", gate: "Confirmation required · financial",
    params: [
      { id: "amount", label: "New budget", kind: "money", required: true, hint: "Current budget {budget}" },
      { id: "reason", label: "Reason for revision", kind: "textarea", required: true },
    ],
    effects: [
      "Records a budget revision on Matter {num} ({budget} → new amount)",
      "Writes nothing to Legal Tracker",
    ],
  },
  "approve-variance": {
    id: "approve-variance", label: "Approve variance", confirmLabel: "Confirm — approve variance",
    verbPhrase: "Approve spend above budget on Matter {num}", workType: "fund", summary: "Approves the {over} above budget. The budget itself stays {budget}.", risk: "financial", gate: "Confirmation required · financial",
    excludes: ["revise-budget"],
    params: [
      { id: "amount", label: "Approved overage", kind: "money", required: true, hint: "Invoiced is {over} over budget" },
      { id: "note", label: "Approval note", kind: "textarea", required: false },
    ],
    effects: [
      "Records an approved variance of the amount above on Matter {num}",
      "The budget itself is not changed",
    ],
  },
  "escalate": {
    id: "escalate", label: "Escalate", confirmLabel: "Confirm — escalate",
    verbPhrase: "Escalate {inq} to the relationship partner", workType: "chase", summary: "Sends {inq} and its history to the relationship partner. The reply clock keeps running.", risk: "internal", gate: "Confirmation required · internal",
    params: [
      { id: "to", label: "Escalate to", kind: "choice", required: true, options: ["J. Whitfield (relationship partner)", "General Counsel"] },
      { id: "note", label: "Note", kind: "textarea", required: false },
    ],
    effects: ["Notifies the person above with the inquiry and its history", "{inq} status → Escalated; SLA clock keeps running"],
  },
  "extend-sla": {
    id: "extend-sla", label: "Extend SLA", confirmLabel: "Confirm — extend",
    verbPhrase: "Extend the reply SLA on {inq}", workType: "chase", summary: "Gives {firm} more time. The rule raises it again if the new date passes.", risk: "internal", gate: "Confirmation required · internal",
    params: [
      { id: "until", label: "New due date", kind: "choice", required: true, options: ["6 Oct (3 business days)", "8 Oct (5 business days)", "15 Oct (10 business days)"] },
      { id: "reason", label: "Reason", kind: "text", required: true },
    ],
    effects: ["Moves the SLA due date on {inq}", "POL-INQ-SLA re-raises if the new date lapses"],
  },
  "close-inquiry": {
    id: "close-inquiry", label: "Close inquiry", confirmLabel: "Confirm — close inquiry",
    verbPhrase: "Close {inq} with an outcome", workType: "chase", summary: "Closes {inq} with an outcome that is recorded against {firm}.", risk: "internal", gate: "Confirmation required · internal",
    excludes: ["escalate", "extend-sla"],
    params: [
      { id: "outcome", label: "Outcome", kind: "radio", required: true, options: ["Reply received outside Spaarke", "Resolved by phone", "No longer needed", "Withdrawn"] },
      { id: "note", label: "Note", kind: "text", required: false },
    ],
    effects: ["Closes {inq} with the typed outcome above — it accrues to {firm}'s record"],
  },
  // ── Do lane: acting on work Spaarke already holds. Bare completions and reschedules are Routine records (A-2) ──
  "complete-item": {
    id: "complete-item", label: "Mark complete", confirmLabel: "Confirm — mark complete",
    verbPhrase: "Mark {subject} complete", summary: "Closes {subject} as done.", risk: "internal", gate: "Your own work — recorded, no approval",
    recordClass: "Routine", excludes: ["reschedule-item", "reassign-item"],
    params: [{ id: "note", label: "Completion note", kind: "textarea", required: false }],
    effects: ["Sets {subject} to Completed"],
  },
  "reschedule-item": {
    id: "reschedule-item", label: "Reschedule", confirmLabel: "Confirm — reschedule",
    verbPhrase: "Move the due date on {subject}", summary: "Moves the due date. The rule raises it again if the new date passes.", risk: "internal", gate: "Your own work — recorded, no approval",
    recordClass: "Routine",
    params: [
      { id: "until", label: "New due date", kind: "choice", required: true, options: ["6 Oct", "8 Oct", "13 Oct", "15 Oct"], hint: "Was due {dueOn}" },
      { id: "reason", label: "Reason", kind: "text", required: true },
    ],
    effects: ["Moves the due date on {subject}", "The rule raises it again if the new date passes"],
  },
  "reassign-item": {
    id: "reassign-item", label: "Reassign", confirmLabel: "Confirm — reassign",
    verbPhrase: "Reassign {subject}", summary: "Hands it to someone else, with a note. It leaves your list.", risk: "internal", gate: "Internal — recorded, no approval",
    recordClass: "Routine",
    params: [
      { id: "to", label: "Reassign to", kind: "choice", required: true, options: ["J. Whitfield", "J. Ortiz", "K. Patel"] },
      { id: "note", label: "Note to them", kind: "textarea", required: false },
    ],
    effects: ["Assigns {subject} to the person above and notifies them"],
  },
  "chase-response": {
    id: "chase-response", label: "Send a reminder", confirmLabel: "Confirm — send reminder",
    verbPhrase: "Remind {assignee} about {subject}", summary: "Reminds {assignee} that a response was due {dueOn}.", risk: "external", gate: "Confirmation required · outbound email",
    params: [
      { id: "to", label: "To", kind: "text", required: true },
      { id: "subject", label: "Subject", kind: "text", required: true },
      { id: "body", label: "Message", kind: "textarea", required: true, assistantDrafted: true },
    ],
    effects: ["Sends the message above to {to}", "The response date stays {dueOn}; the rule keeps watching it"],
  },
  "extend-response": {
    id: "extend-response", label: "Extend response date", confirmLabel: "Confirm — extend",
    verbPhrase: "Extend the response date on {subject}", summary: "Gives {assignee} more time. The rule raises it again if the new date passes.", risk: "internal", gate: "Internal — recorded, no approval",
    recordClass: "Routine",
    params: [
      { id: "until", label: "New response date", kind: "choice", required: true, options: ["6 Oct", "8 Oct", "13 Oct"], hint: "Was due {dueOn}" },
      { id: "reason", label: "Reason", kind: "text", required: true },
    ],
    effects: ["Moves the response date on {subject}"],
  },
  "record-response": {
    id: "record-response", label: "Record the response", confirmLabel: "Confirm — close assignment",
    verbPhrase: "Close {subject} with its response", summary: "Closes the assignment with what came back.", risk: "internal", gate: "Internal — recorded, no approval",
    excludes: ["chase-response", "extend-response"],
    params: [
      { id: "outcome", label: "Response", kind: "radio", required: true, options: ["Received outside Spaarke", "Delivered — on the matter", "No longer needed"] },
      { id: "note", label: "Note", kind: "text", required: false },
    ],
    effects: ["Closes {subject} with the response above"],
  },
  "dismiss-work": {
    id: "dismiss-work", label: "Dismiss", confirmLabel: "Dismiss and record",
    verbPhrase: "Dismiss this item", summary: "No action. You give a reason, and this rule stops raising it here for a while.", risk: "internal", gate: "Reason required",
    params: [
      { id: "reason", label: "Reason", kind: "radio", required: true, options: DISMISS_WORK_REASONS },
      { id: "note", label: "Detail", kind: "textarea", required: false, requiredWhen: { param: "reason", equals: "Other" } },
    ],
    effects: [],
  },
  "dismiss": {
    id: "dismiss", label: "Dismiss", confirmLabel: "Dismiss and record",
    verbPhrase: "Dismiss this flag", summary: "No action. You give a reason, and this rule stops raising it here for a while.", risk: "internal", gate: "Reason required",
    params: [
      { id: "reason", label: "Reason", kind: "radio", required: true, options: DISMISS_REASONS },
      { id: "note", label: "Detail", kind: "textarea", required: false, requiredWhen: { param: "reason", equals: "Other" } },
    ],
    effects: [],
  },
};

// ── Next steps (follow-on actions) ───────────────────────────────────────────────────

// Outside the rule's decision path: not gated, created when the decision is recorded and linked to it.
// Same card set and step shape as the shared FollowOnGrid (Spaarke.UI.Components/WizardFollowOns).
const TEAM = ["Maria Reyes (me)", "J. Whitfield", "J. Ortiz", "K. Patel"];
const DATES = ["6 Oct", "8 Oct", "13 Oct", "15 Oct"];

export const FOLLOW_ONS: Record<string, FollowOnDef> = {
  "reply": {
    id: "reply", label: "Reply to sender", description: "Reply to whoever sent this — drafted from the email, sent when you record.",
    params: [
      { id: "to", label: "To", kind: "text", required: true },
      { id: "subject", label: "Subject", kind: "text", required: true },
      { id: "body", label: "Message", kind: "textarea", required: true, assistantDrafted: true },
    ],
  },
  "add-todo": {
    id: "add-todo", label: "Add To Do", description: "Add a To Do linked to this matter, for you or a colleague.",
    params: [
      { id: "title", label: "To Do", kind: "text", required: true },
      { id: "assignee", label: "Assigned to", kind: "choice", required: true, options: TEAM },
      { id: "due", label: "Due", kind: "choice", required: true, options: DATES },
    ],
  },
  "send-email": {
    id: "send-email", label: "Send Notification Email", description: "Tell the responsible attorney what you decided.",
    params: [
      { id: "to", label: "To", kind: "text", required: true },
      { id: "subject", label: "Subject", kind: "text", required: true },
      { id: "body", label: "Message", kind: "textarea", required: true, assistantDrafted: true },
    ],
  },
  "create-event": {
    id: "create-event", label: "Create Event", description: "Put a check-in on the calendar, linked to this matter.",
    params: [
      { id: "title", label: "Event", kind: "text", required: true },
      { id: "date", label: "Date", kind: "choice", required: true, options: DATES.map((d) => `${d}, 10:00`) },
      { id: "attendees", label: "Attendees", kind: "text", required: false },
    ],
  },
  "assign-work": {
    id: "assign-work", label: "Assign Work", description: "Create a work assignment with resources linked to this matter.",
    params: [
      { id: "assignee", label: "Assign to", kind: "choice", required: true, options: TEAM.slice(1) },
      { id: "description", label: "What to do", kind: "textarea", required: true },
    ],
  },
};

/** Which Next-steps cards a review offers, by what has to be done. Order = card order = step order. */
export const NEXT_STEPS: Record<string, string[]> = {
  ask: ["add-todo", "send-email", "create-event"],
  fund: ["send-email", "add-todo", "assign-work"],
  chase: ["create-event", "add-todo", "send-email"],
  finish: ["add-todo", "send-email", "assign-work"],
  soon: ["create-event", "add-todo", "send-email"],
  await: ["send-email", "create-event", "add-todo"],
  email: ["reply", "add-todo", "create-event", "assign-work"],
};

// ── Classification taxonomy (sprk_triagecategory) ────────────────────────────────────

export const CATEGORIES: Category[] = [
  { id: "cat-fee", name: "Fee / rate change", enabled: true, volume30d: 9, recall: { value: 0.84, labelled: 52 },
    guidance: "The firm announces or asks for a change to rates, fees or billing terms. Not an invoice — invoices are Invoice / Billing." },
  { id: "cat-scope", name: "Scope / budget change", enabled: true, volume30d: 14, recall: { value: 0.81, labelled: 55 },
    guidance: "Work beyond the agreed scope, or an estimate that changes the budget: extra hours, phases, custodians, productions, experts." },
  { id: "cat-invoice", name: "Invoice / Billing", enabled: true, volume30d: 31, guidance: "An invoice, statement or billing query. A change to rates goes to Fee / rate change." },
  { id: "cat-status", name: "Status update", enabled: true, volume30d: 48, guidance: "Progress on work already agreed, with nothing new asked of us." },
  { id: "cat-sched", name: "Scheduling", enabled: true, volume30d: 22, guidance: "Dates, hearings, depositions, meetings — when something happens, not what it costs." },
  { id: "cat-docs", name: "Document delivery", enabled: true, volume30d: 37, guidance: "A draft, filing or production is attached or delivered." },
  { id: "cat-settle", name: "Settlement / resolution", enabled: true, volume30d: 4, guidance: "Offers, settlement terms, resolution of the dispute." },
  { id: "cat-reg", name: "Regulatory correspondence", enabled: true, volume30d: 6, guidance: "From or about a regulator or agency." },
  { id: "cat-staff", name: "Engagement / staffing", enabled: true, volume30d: 5, guidance: "Engagement letters, conflicts, staffing changes on our matters." },
  { id: "cat-other", name: "Other / not matter-related", enabled: true, volume30d: 19, guidance: "Marketing, events, newsletters, anything not about a matter." },
  { id: "cat-conflict", name: "Conflict check request", enabled: false, volume30d: 0, guidance: "" },
];

// ── Email Review: inbound email awaiting a confirmed record match ────────────────────

export const EMAILS: InboundEmail[] = [
  {
    id: "COM-77610", from: "S. Whitcombe", fromEmail: "s.whitcombe@whitcombeross.example", to: "mailbox-central@client.example",
    received: "2026-09-30T13:14:00", subject: "Northgate — additional work on the closing set",
    body: "Hi Maria,\n\nGiven the additional work requested on the closing set, we'll need 60 additional hours — roughly $28–30k beyond the current budget — and the closing timetable will extend into mid-November.\n\nPlease confirm.\n\nBest,\nS. Whitcombe\nWhitcombe Ross",
    triage: { priority: "High", category: "Scope / budget change", confidence: 0.93,
      summary: "Asks to approve 60 additional hours on the closing set — roughly $28–30k beyond the current budget. Needs a confirmation." },
    candidates: [
      { kind: "Matter", id: "m4402", name: "Northgate panel review", detail: "2026-COM-4402 · Whitcombe Ross", confidence: 0.97, reason: "Matter name in the subject · rung 3", matterId: "m4402" },
      { kind: "Contact", id: "CT-1180", name: "S. Whitcombe", detail: "Whitcombe Ross · outside counsel on 2 matters", confidence: 0.7, reason: "Known participant" },
    ],
    fields: [
      { id: "f1", field: "Expected close date", from: "15 Oct 2026", to: "13 Nov 2026", confidence: 0.81, cite: "the closing timetable will extend into mid-November" },
      { id: "f2", field: "Budget", from: "$40,000", to: "$70,000", confidence: 0.77, cite: "roughly $28–30k beyond the current budget", gatedBy: "revise-budget" },
    ],
    tasks: [{ id: "t1", name: "Confirm Whitcombe Ross's revised estimate", due: "7 Oct", assignee: "Maria Reyes", cite: "Please confirm." }],
    status: "To review",
  },
  {
    id: "COM-77612", from: "R. Salazar", fromEmail: "r.salazar@fenwickcalder.example", to: "mailbox-central@client.example",
    received: "2026-09-30T16:02:00", subject: "Re: Acme — custodian interviews scheduled",
    body: "Maria,\n\nConfirming the custodian interviews for 6–7 October at our offices. We'll circulate the interview packs on Monday.\n\nRegards,\nR. Salazar",
    triage: { priority: "Normal", category: "Scheduling", confidence: 0.91, summary: "Confirms custodian interviews on 6–7 October." },
    candidates: [
      { kind: "Matter", id: "m4471", name: "Acme v. Northwind", detail: "2026-LIT-4471 · Fenwick & Calder LLP", confidence: 0.96, reason: "Reply on a thread already filed to this matter", matterId: "m4471" },
    ],
    fields: [],
    tasks: [{ id: "t1", name: "Review custodian interview packs", due: "5 Oct", assignee: "Maria Reyes", cite: "We'll circulate the interview packs on Monday." }],
    status: "To review",
  },
  {
    id: "COM-77615", from: "A. Lindqvist", fromEmail: "a.lindqvist@kesslerbrandt.example", to: "mailbox-central@client.example",
    received: "2026-09-30T17:40:00", subject: "2027 rates — all current matters",
    body: "Dear client,\n\nFurther to our notice of 24 September, the 6% increase applies to all current matters from 1 November, including the panel arrangement.\n\nKind regards,\nA. Lindqvist\nKessler Brandt LLP",
    triage: { priority: "Normal", category: "Fee / rate change", confidence: 0.86, summary: "Confirms a 6% rate increase from 1 November across all current matters." },
    candidates: [
      { kind: "Matter", id: "m4502", name: "Halvorsen data incident", detail: "2026-LIT-4502 · Kessler Brandt LLP", confidence: 0.78, reason: "Sender works on this matter", matterId: "m4502" },
      { kind: "Project", id: "PRJ-0072", name: "Kessler Brandt panel review 2027", detail: "Project · Legal Ops", confidence: 0.76, reason: "“panel” and the firm's name in the body" },
    ],
    fields: [], tasks: [],
    status: "To review",
  },
  {
    id: "COM-77618", from: "Fenwick & Calder Events", fromEmail: "events@fenwickcalder.example", to: "mailbox-central@client.example",
    received: "2026-10-01T07:30:00", subject: "Lunch & learn: ESG disclosures for in-house teams",
    body: "Join our partners for a lunchtime briefing on the new ESG disclosure rules. 14 October, 12:30. Register at the link below.",
    triage: { priority: "Low", category: "Other / not matter-related", confidence: 0.88, summary: "Event invitation from Fenwick & Calder." },
    candidates: [
      { kind: "Matter", id: "m4455", name: "Orion joint venture", detail: "2026-COR-4455 · Fenwick & Calder LLP", confidence: 0.71, reason: "Sender's domain is outside counsel on this matter", matterId: "m4455" },
    ],
    fields: [], tasks: [],
    status: "To review",
  },
  {
    id: "COM-77620", from: "T. Okafor", fromEmail: "t.okafor@okaforlane.example", to: "mailbox-central@client.example",
    received: "2026-10-01T08:10:00", subject: "4533 — second production, revised timeline",
    body: "Maria,\n\nAttached is our revised timeline for the agency's second production. We now expect to complete review by 6 November.\n\nT. Okafor",
    attachments: ["Meridian second production — timeline v2.pdf"],
    triage: { priority: "High", category: "Scope / budget change", confidence: 0.9, summary: "Revised timeline for the second production: review complete by 6 November." },
    candidates: [
      { kind: "Matter", id: "m4533", name: "Meridian Health regulatory inquiry", detail: "2026-REG-4533 · Okafor Lane LLP", confidence: 0.98, reason: "Matter number in the subject · rung 3", matterId: "m4533" },
    ],
    fields: [{ id: "f1", field: "Phase", from: "Phase 2 · Production", to: "Phase 2 · Second production", confidence: 0.74, cite: "the agency's second production" }],
    tasks: [],
    status: "To review",
  },
  {
    id: "COM-77623", from: "D. Pryce", fromEmail: "d.pryce@haldenpryce.example", to: "mailbox-central@client.example",
    received: "2026-10-01T08:45:00", subject: "Lumen audit — royalty schedule question",
    body: "Quick question on schedule C — should the 2025 true-up be shown separately? Happy to discuss.\n\nD. Pryce",
    triage: { priority: "Normal", category: "Status update", confidence: 0.84, summary: "Asks whether the 2025 true-up belongs in schedule C." },
    candidates: [
      { kind: "Matter", id: "m4417", name: "Lumen licensing audit", detail: "2026-IP-4417 · Halden & Pryce", confidence: 0.88, reason: "Sender works on this matter", matterId: "m4417" },
      { kind: "Contact", id: "CT-0931", name: "D. Pryce", detail: "Halden & Pryce", confidence: 0.72, reason: "Known participant" },
    ],
    fields: [], tasks: [],
    status: "To review",
  },
  {
    id: "COM-77625", from: "K. Marsh", fromEmail: "k.marsh@marshokoye.example", to: "mailbox-central@client.example",
    received: "2026-10-01T09:01:00", subject: "Tenant estoppel — draft for review",
    body: "Maria,\n\nDraft tenant estoppel attached for the Bayfield lease. Comments by Friday would be ideal.\n\nK. Marsh",
    attachments: ["Bayfield — tenant estoppel (draft).docx"],
    triage: { priority: "Normal", category: "Document delivery", confidence: 0.89, summary: "Draft tenant estoppel for review; comments wanted by Friday." },
    candidates: [
      { kind: "Matter", id: "m4490", name: "Bayfield lease restructuring", detail: "2026-RE-4490 · Marsh Okoye LLP", confidence: 0.93, reason: "Matter name in the body · rung 4", matterId: "m4490" },
      { kind: "Matter", id: "m4460", name: "Tessera employment arbitration", detail: "2026-EMP-4460 · Marsh Okoye LLP", confidence: 0.81, reason: "Sender works on this matter", matterId: "m4460" },
    ],
    fields: [],
    tasks: [{ id: "t1", name: "Comment on the tenant estoppel draft", due: "3 Oct", assignee: "Maria Reyes", cite: "Comments by Friday would be ideal." }],
    status: "To review",
  },
  {
    id: "COM-77627", from: "L. Brandt", fromEmail: "l.brandt@newco-legal.example", to: "mailbox-central@client.example",
    received: "2026-10-01T09:05:00", subject: "Signed engagement letter",
    body: "Please find the countersigned engagement letter attached.\n\nL. Brandt",
    attachments: ["Engagement letter (signed).pdf"],
    triage: { priority: "Normal", category: "Engagement / staffing", confidence: 0.82, summary: "Countersigned engagement letter from a sender we haven't seen before." },
    candidates: [],
    fields: [], tasks: [],
    status: "To review",
  },
];

/** Matters with a budget revision inside POL-COMMIT-BUDGET's 30-day window — clause 2 can't hold there. */
export const RECENT_BUDGET_REVISION: Record<string, string> = { m4460: "24 Sep", m4455: "27 Sep" };

/** Not matter work: why the match was wrong. Recorded, clustered, never counted toward suppression. */
export const NOT_MATTER_REASONS = ["Marketing or event", "Personal", "Not for this team", "Spam", "Other"];
