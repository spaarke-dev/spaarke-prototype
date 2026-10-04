// All data is invented. "Now" is fixed so relative times are stable in screenshots.
import type {
  ActionDef, DecisionRecord, Flag, FollowOnDef, Inquiry, Matter, Policy, Source, Suppression, WorkType,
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
  {
    code: "POL-COMMIT-BUDGET", name: "Classified fee or scope change, with no budget revision since", shortName: "Change without budget revision",
    status: "In force", shape: "Correlation", ruleType: "Existence", severity: "high",
    reads: ["exchange", "spaarke"],
    versions: [
      { version: 1, from: "2026-09-13", to: "2026-09-22", summary: "A message classified fee / scope change in 30 days.",
        retiredBecause: "Its message said the budget was “unreconciled”, but the predicate read no budget field — single-source. v2 adds the budget-revision clause." },
      { version: 2, from: "2026-09-22", summary: "A message classified fee / scope change in 30 days AND no budget revision in the same 30 days." },
    ],
    suppression: { windowDays: 14, maxDismissals: 3, reRaiseOn: "a new classified message, or a budget revision" },
    acted: 4, dismissed: 1,
  },
  {
    code: "POL-BUDGET-THR", name: "Invoiced spend at or above 115% of budget", shortName: "Spend threshold",
    status: "In force", shape: "Threshold", ruleType: "Threshold", severity: "medium",
    reads: ["legaltracker", "spaarke"],
    versions: [
      { version: 1, from: "2026-01-05", to: "2026-08-01", summary: "Invoiced ÷ budget ≥ 1.10" },
      { version: 2, from: "2026-08-01", summary: "Invoiced ÷ budget ≥ 1.15" },
    ],
    suppression: { windowDays: 14, maxDismissals: 3, reRaiseOn: "a budget revision" },
    acted: 4, dismissed: 7,
  },
  {
    code: "POL-INQ-SLA", name: "Inquiry with no linked reply after 5 business days", shortName: "Inquiry reply SLA",
    status: "In force", shape: "Temporal", ruleType: "SlaDefinition", severity: "high",
    reads: ["spaarke", "exchange"],
    versions: [{ version: 1, from: "2026-09-01", summary: "Outbound inquiry awaiting reply, sent > 5 business days ago, no inbound message linked." }],
    suppression: { windowDays: 5, maxDismissals: 3, reRaiseOn: "the SLA lapsing again after an extension" },
    acted: 3, dismissed: 1,
  },
  {
    code: "POL-OCG-TRAVEL", name: "Travel billed without a pre-approval reference", shortName: "Travel pre-approval",
    status: "Dormant", shape: "Deviation", ruleType: "AllowList", severity: "medium",
    reads: ["ledes-lines"],
    versions: [{ version: 1, from: "2026-09-20", summary: "Invoice line activity = travel AND no pre-approval reference extracted." }],
    dormantBecause: "Requires LEDES invoice lines, which are not connected. It is not evaluating, so it cannot fire — this is not the same as “nothing to report”.",
    suppression: { windowDays: 14, maxDismissals: 3, reRaiseOn: "—" },
    acted: 0, dismissed: 0,
  },
  {
    code: "POL-RATE-CARD", name: "Timekeeper rate above the firm's rate card", shortName: "Rate card",
    status: "Retired", shape: "Deviation", ruleType: "AllowList", severity: "medium",
    reads: ["legaltracker"],
    versions: [{ version: 1, from: "2026-03-01", to: "2026-09-15", summary: "Billed rate > rate card rate.", retiredBecause: "Legal Tracker already enforces rate cards at invoice intake." }],
    suppression: { windowDays: 14, maxDismissals: 3, reRaiseOn: "—" },
    acted: 2, dismissed: 9,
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
  ] },
  { id: "m4455", number: "4455", name: "Orion joint venture", practice: "Corporate", phase: "Diligence", firm: "Fenwick & Calder LLP", budget: 160000, invoiced: 92000, attributes: [], links: [] },
  { id: "m4402", number: "4402", name: "Northgate panel review", practice: "Commercial", phase: "Closing", firm: "Whitcombe Ross", budget: 40000, invoiced: 38100, attributes: [], links: [] },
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
];

// ── Suppression ──────────────────────────────────────────────────────────────────────

export const SUPPRESSIONS: Suppression[] = [
  {
    matterId: "m4388", policyCode: "POL-BUDGET-THR", dismissals: 3, permanent: true,
    wouldFireNow: "Invoiced spend is 122% of budget — the rule would fire today.",
    reasons: ["Already approved offline", "Already approved offline", "Already approved offline"],
  },
];

// ── Decision Record (append-only) ────────────────────────────────────────────────────

export const DECISIONS: DecisionRecord[] = [
  { id: "DR-0101", at: "2026-08-14T15:30:00", matterId: "m4388", flagIds: ["SIG-20388"], kind: "Dismissed",
    proposed: "Dismiss flag", because: "Invoiced spend 112% of budget (Legal Tracker, 14 Aug).",
    policyCode: "POL-BUDGET-THR", policyVersion: 2, gate: "Reason required", decidedBy: "K. Patel", role: "Legal Ops Analyst",
    outcome: "Flag closed · suppression 14 days (1 of 3)", reason: "Already approved offline", actionRef: null,
    factSnapshot: ["invoiced $67,200", "budget $60,000", "ratio 1.12"] },
  { id: "DR-0102", at: "2026-09-02T09:48:00", matterId: "m4388", flagIds: ["SIG-20561"], kind: "Dismissed",
    proposed: "Dismiss flag", because: "Invoiced spend 118% of budget (Legal Tracker, 1 Sep).",
    policyCode: "POL-BUDGET-THR", policyVersion: 2, gate: "Reason required", decidedBy: "Maria Reyes", role: "Legal Ops Manager",
    outcome: "Flag closed · suppression 14 days (2 of 3)", reason: "Already approved offline", actionRef: null,
    factSnapshot: ["invoiced $70,800", "budget $60,000", "ratio 1.18"] },
  { id: "DR-0103", at: "2026-09-08T16:12:00", matterId: "m4417", flagIds: [], kind: "Rejected",
    proposed: "Approve accrual of $18,500 (staged by Assistant)", because: "Quarter-end accrual request with no firm confirmation.",
    policyCode: "POL-INQ-SLA", policyVersion: 1, gate: "Confirmation required · financial", decidedBy: "K. Patel", role: "Legal Ops Analyst",
    outcome: "Rejected at gate — nothing executed", reason: "Need the firm to confirm the figure first", actionRef: "approve-accrual",
    factSnapshot: ["requested accrual $18,500", "no firm confirmation on file"] },
  { id: "DR-0104", at: "2026-09-18T11:05:00", matterId: "m4388", flagIds: ["SIG-20790"], kind: "Dismissed",
    proposed: "Dismiss flag", because: "Invoiced spend 122% of budget (Legal Tracker, 17 Sep).",
    policyCode: "POL-BUDGET-THR", policyVersion: 2, gate: "Reason required", decidedBy: "K. Patel", role: "Legal Ops Analyst",
    outcome: "Flag closed · 3rd dismissal — matter suppressed for this rule", reason: "Already approved offline", actionRef: null,
    factSnapshot: ["invoiced $73,200", "budget $60,000", "ratio 1.22"] },
  { id: "DR-0105", at: "2026-09-22T10:40:00", matterId: "m4417", flagIds: [], kind: "Authorized",
    proposed: "Send inquiry to Halden & Pryce — confirm Q3 accrual", because: "Prior rejection DR-0103 needed firm confirmation.",
    policyCode: "POL-INQ-SLA", policyVersion: 1, gate: "Confirmation required · external", decidedBy: "Maria Reyes", role: "Legal Ops Manager",
    outcome: "INQ-0039 created · email sent · SLA due 29 Sep", actionRef: "send-inquiry",
    factSnapshot: ["requested accrual $18,500", "SLA 5 business days"] },
  { id: "DR-0106", at: "2026-09-29T14:22:00", matterId: "m4490", flagIds: ["SIG-20850"], kind: "Authorized",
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
];

// ── Action catalog ───────────────────────────────────────────────────────────────────

// What has to be done — the count filters. Partitions the list: every open issue has exactly one.
export const WORK_TYPES: WorkType[] = [
  { id: "ask", label: "Ask outside counsel", hint: "The rule recommends an inquiry to the firm" },
  { id: "fund", label: "Approve or rebudget", hint: "The rule recommends approving spend or revising the budget" },
  { id: "chase", label: "Chase a reply", hint: "An inquiry is waiting on the firm" },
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
};
