import * as React from "react";
import type {
  Category, DecisionKind, DecisionRecord, DecisionStep, DecisionSurface, Flag, FlagStatus, FollowOnRecord, GroupBy, InboundEmail, Inquiry,
  LinkedObject, Matter, Policy, PolicyVersion, StagedDecision, Suppression,
} from "./types";
import * as seed from "./mockData";
import { ACTIONS, FOLLOW_ONS, ME, RECENT_BUDGET_REVISION } from "./mockData";
import { addDays, addMinutes, fmtDate, money, parseMoney } from "./format";
import {
  dismissIdOf, factSnapshot, fill, followOnSummary, groupFlags, plainSentence, policyOf, rankOpen, recordClassOf, strongestGate,
  suppressionOf, workTypeOf,
} from "./derive";

export type WorkspaceTab = "worklist" | "email" | "record" | "policies";
export type AdminSection = "rules" | "categories" | "actions" | "suppression" | "health" | "access";
export type ContextTab = "overview" | "links" | "flags" | "decisions";

/** v3 = the decision-wizard layout: round 2's v3 and round 3's v4 (lanes, Email Review, Admin) both run on it, so the key
 *  stays "v3" and saved prefs keep working · v2 = in-pane review · v1 = first draft. */
export type Layout = "v3" | "v2" | "v1";

/** Review: one issue at a time. flagId null = everything decided. */
export interface Review {
  flagId: string | null;
  actionId?: string;
  recorded?: { drId: string; matterId: string; text: string };
  /** v3: the browse set — the list the wizard was opened from, fixed while it is open. ‹ › walk it; decided items stay in it. */
  ids?: string[];
}

/** One of the rule's actions as handled in the wizard. */
export interface PlannedStep {
  actionId: string;
  status: "done" | "skipped";
  values: Record<string, string>;
}

/** The order review walks: worklist rank, a matter's issues kept together, narrowed by the view filter. */
export function reviewOrder(s: Pick<State, "flags" | "matters"> & { filter?: string | null }): string[] {
  const ranked = rankOpen(s.flags, s.matters).filter((f) => !s.filter || workTypeOf(f) === s.filter);
  return groupFlags(ranked, "matter", s.matters).flatMap((g) => g.flags.map((f) => f.id));
}

/** Email Review: one email at a time, browsing the list it was opened from (same contract as Review). */
export interface EmailReview {
  emailId: string;
  ids: string[];
  recorded?: { drId: string; text: string; raised?: string };
}

/** What an Email Review decision chose. */
export interface EmailChoice {
  file?: { candidateId: string };
  notMatter?: { reason: string; note?: string };
  fields: { id: string; verdict: "apply" | "reject"; value: string }[];
  tasks: { id: string; verdict: "create" | "reject"; values: Record<string, string> }[];
  followOns: { id: string; values: Record<string, string> }[];
}

/** Admin changes are audited (Dataverse narrow auditing on the policy tables) — never a Decision Record. */
export interface AuditEntry { at: string; who: string; what: string; ref: string }

export interface ActiveDecision {
  flagId: string;
  actionId: string;
  container: "dialog" | "panel" | "inline";
  values: Record<string, string>;
}

export interface State {
  flags: Flag[];
  decisions: DecisionRecord[];
  suppressions: Suppression[];
  inquiries: Inquiry[];
  matters: Matter[];
  policies: Policy[];
  staged: StagedDecision[];
  clock: string;
  run: { id: string; at: string };
  seq: { dr: number; inq: number; sig: number; br: number; stage: number; fo: number };
  emails: InboundEmail[];
  categories: Category[];
  audit: AuditEntry[];
  // ui
  selectedMatterId: string;
  surface: DecisionSurface;
  narrative: boolean;
  groupBy: GroupBy;
  workspaceTab: WorkspaceTab;
  contextTab: ContextTab;
  expanded: string[];
  active: ActiveDecision | null;
  reviewOpen: boolean;
  highlight?: string;
  assistantCollapsed: boolean;
  contextCollapsed: boolean;
  ask: { n: number; text: string } | null;
  layout: Layout;
  review: Review | null;
  kitOpen: boolean;
  /** View filter (a work type). Narrows what you see and review — never what is on the list. Not persisted. */
  filter: string | null;
  /** The Do lane's own count filter (FR-34: each lane carries its own). */
  doFilter: string | null;
  emailFilter: string | null;
  emailReview: EmailReview | null;
  adminOpen: boolean;
  adminSection: AdminSection;
  /** Admin: the rule whose detail is open. */
  adminRule: string | null;
}

type UiPatch = Partial<Pick<State,
  "surface" | "narrative" | "groupBy" | "workspaceTab" | "contextTab" | "assistantCollapsed" | "contextCollapsed" | "reviewOpen" | "layout" | "kitOpen" | "filter"
  | "doFilter" | "emailFilter" | "adminOpen" | "adminSection" | "adminRule">>;

export type Action =
  | { type: "select-matter"; matterId: string; tab?: ContextTab; highlight?: string }
  | { type: "set"; patch: UiPatch }
  | { type: "toggle-expanded"; flagId: string; force?: boolean }
  | { type: "open-decision"; flagId: string; actionId: string; container: ActiveDecision["container"]; values: Record<string, string> }
  | { type: "update-active"; values: Record<string, string> }
  | { type: "close-decision" }
  | { type: "commit"; flagId: string; actionId: string; values: Record<string, string>; alsoResolves: string[]; stagedKey?: string }
  | { type: "reject"; flagId: string; actionId: string; reason: string; stagedKey?: string }
  | { type: "stage"; flagId: string; actionId: string; values: Record<string, string>; by: StagedDecision["stagedBy"] }
  | { type: "update-staged"; key: string; values: Record<string, string> }
  | { type: "unstage"; key: string }
  | { type: "sweep" }
  | { type: "reply-arrives" }
  | { type: "lift-suppression"; matterId: string; policyCode: string }
  | { type: "ask"; text: string }
  | { type: "review-open"; flagId?: string; actionId?: string; ids?: string[] }
  | { type: "review-move"; dir: 1 | -1 }
  | { type: "review-go"; flagId: string }
  | { type: "review-close" }
  | { type: "record-decision"; flagId: string; steps: PlannedStep[]; followOns: { id: string; values: Record<string, string> }[];
      dismiss?: Record<string, string>; alsoResolves: string[] }
  | { type: "email-open"; emailId: string; ids: string[] }
  | { type: "email-move"; dir: 1 | -1 }
  | { type: "email-go"; emailId: string }
  | { type: "email-close" }
  | { type: "record-email"; emailId: string; choice: EmailChoice }
  | { type: "policy-save"; policy: Policy; version: PolicyVersion; isNew: boolean; raise?: string[] }
  | { type: "policy-enable"; code: string; enabled: boolean }
  | { type: "policy-retire"; code: string; reason: string }
  | { type: "category-save"; category: Category; isNew: boolean }
  | { type: "reset" };

// ── persistence of per-viewer prefs (conveniences only) ──────────────────────────────

// Bumped for v3 so a browser that last used v2 opens on the wizard.
const PREFS_KEY = "spaarke-console-proto-prefs.v3";
function loadPrefs(): Partial<Pick<State, "surface" | "narrative" | "groupBy" | "layout">> {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}"); } catch { return {}; }
}
function savePrefs(s: State) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify({ surface: s.surface, narrative: s.narrative, groupBy: s.groupBy, layout: s.layout })); } catch { /* ignore */ }
}

function initialState(prefs = loadPrefs()): State {
  const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  return {
    flags: clone(seed.FLAGS),
    decisions: clone(seed.DECISIONS).reverse(),
    suppressions: clone(seed.SUPPRESSIONS),
    inquiries: clone(seed.INQUIRIES),
    matters: clone(seed.MATTERS),
    policies: clone(seed.POLICIES),
    staged: [],
    clock: seed.NOW,
    run: { id: seed.LAST_RUN.id, at: seed.LAST_RUN.at },
    seq: { dr: 108, inq: 42, sig: 20951, br: 41, stage: 1, fo: 1 },
    emails: clone(seed.EMAILS),
    categories: clone(seed.CATEGORIES),
    audit: [
      { at: "2026-10-02T15:12:00", who: "A. Chen", what: "Created category (saved disabled)", ref: "Conflict check request" },
      { at: "2026-10-01T08:00:00", who: "A. Chen", what: "Created and enabled", ref: "POL-EMAIL-MATCH v1" },
      { at: "2026-09-30T05:40:00", who: "A. Chen", what: "Enabled 4 Do-lane rules", ref: "POL-TASK-OVERDUE · POL-TASK-DUESOON · POL-WA-RESPONSE · POL-TODO-OVERDUE" },
      { at: "2026-09-22T05:55:00", who: "A. Chen", what: "Published v2 — open items under v1 superseded", ref: "POL-COMMIT-BUDGET v2" },
      { at: "2026-09-15T09:00:00", who: "A. Chen", what: "Retired — open items closed without a decision", ref: "POL-RATE-CARD" },
    ],
    selectedMatterId: "m4471",
    surface: prefs.surface ?? "adaptive",
    narrative: prefs.narrative ?? true,
    groupBy: prefs.groupBy ?? "matter",
    workspaceTab: "worklist",
    contextTab: "overview",
    expanded: prefs.layout === "v1" ? ["SIG-20931"] : [],
    active: null,
    reviewOpen: false,
    assistantCollapsed: false,
    contextCollapsed: false,
    ask: null,
    layout: prefs.layout ?? "v3",
    review: null,
    kitOpen: false,
    filter: null,
    doFilter: null,
    emailFilter: null,
    emailReview: null,
    adminOpen: false,
    adminSection: "rules",
    adminRule: null,
  };
}

const pad = (n: number) => String(n).padStart(4, "0");
const updateMatter = (ms: Matter[], id: string, fn: (m: Matter) => Matter) => ms.map((m) => (m.id === id ? fn(m) : m));
const ordinal = (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`);

function setBudget(m: Matter, amount: number, when: string): Matter {
  return {
    ...m, budget: amount,
    attributes: m.attributes.map((a) => (a.label === "Budget" ? { ...a, value: `${money(amount)} · revised ${fmtDate(when)}`, provenance: { ...a.provenance, asOf: when } } : a)),
  };
}

export function nextDecisionId(s: State) { return `DR-${pad(s.seq.dr)}`; }
export function nextInquiryId(s: State) { return `INQ-${pad(s.seq.inq)}`; }

// ── Side effects of a decision ───────────────────────────────────────────────────────
// One decision can now run several actions (v3 wizard), so the effects of each action are applied to a working copy
// of the state ("world") and the Decision Record is written once at the end.

interface World { matters: Matter[]; inquiries: Inquiry[]; suppressions: Suppression[]; seq: State["seq"] }

/** Rewrites the meta line of the subject's link on its matter (the task / To Do / assignment the item is about). */
function touchSubject(w: World, flag: Flag, meta: (old: string) => string) {
  w.matters = updateMatter(w.matters, flag.matterId, (m) => ({ ...m, links: m.links.map((l) => (l.id === flag.subject.id ? { ...l, meta: meta(l.meta) } : l)) }));
}

function runAction(w: World, s: State, actionId: string, values: Record<string, string>, flag: Flag, at: string, drId: string): { outcome: string; reason?: string } {
  const matter = w.matters.find((m) => m.id === flag.matterId)!;
  const policy = policyOf(s.policies, flag.policyCode);
  const inquiry = flag.subject.kind === "Inquiry" ? w.inquiries.find((i) => i.id === flag.subject.id) : undefined;
  const subj = flag.subject.id;
  const was = flag.due ? fmtDate(flag.due) : "";
  switch (actionId) {
    case "complete-item":
      touchSubject(w, flag, () => `${ME.name} · completed ${fmtDate(at)}`);
      return { outcome: `${subj} completed` };
    case "reschedule-item":
      touchSubject(w, flag, (m) => m.replace(/due [0-9]+ [A-Z][a-z]{2}/, `due ${values.until}`));
      return { outcome: `${subj} now due ${values.until} (was ${was})` };
    case "reassign-item":
      touchSubject(w, flag, (m) => m.replace(/^[^·]+/, `${values.to} `));
      return { outcome: `${subj} reassigned to ${values.to}` };
    case "chase-response": {
      const n = w.seq.fo;
      w.seq = { ...w.seq, fo: n + 1 };
      const to = (values.to || "").split("<")[0].trim();
      w.matters = updateMatter(w.matters, matter.id, (m) => ({ ...m, links: [
        { id: `COM-${77600 + n}`, kind: "Communication", title: `${ME.short} — ${values.subject}`, meta: `${fmtDate(at)} · sent to ${to}`, linkedBy: `Sent by decision ${drId}` }, ...m.links] }));
      return { outcome: `Reminder sent to ${to} · response still due ${was}` };
    }
    case "extend-response":
      touchSubject(w, flag, (m) => m.replace(/response due [0-9]+ [A-Z][a-z]{2}/, `response due ${values.until}`));
      return { outcome: `${subj} response now due ${values.until} (was ${was})` };
    case "record-response":
      touchSubject(w, flag, (m) => `${m.split(" · ")[0]} · closed — ${values.outcome}`);
      return { outcome: `${subj} closed — ${values.outcome}` };
    case "send-budget-inquiry": {
      const id = `INQ-${pad(w.seq.inq)}`;
      w.seq = { ...w.seq, inq: w.seq.inq + 1 };
      const due = values.sla === "10 business days" ? "2026-10-15T17:00:00" : "2026-10-08T17:00:00";
      const toName = (values.to || "").split("<")[0].trim() || "counsel";
      w.inquiries = [...w.inquiries, { id, matterId: matter.id, to: toName, firm: matter.firm, subject: values.subject, sentAt: at, dueAt: due, status: "Awaiting reply" }];
      w.matters = updateMatter(w.matters, matter.id, (m) => ({ ...m, links: [
        { id, kind: "Inquiry", title: `${id} · ${values.subject}`, meta: `Sent ${fmtDate(at)} · reply due ${fmtDate(due)}`, linkedBy: `Created by decision ${drId}` }, ...m.links] }));
      return { outcome: `${id} created · email sent to ${toName} · SLA due ${fmtDate(due)}` };
    }
    case "revise-budget": {
      const amt = parseMoney(values.amount) ?? matter.budget;
      const brId = `BR-${pad(w.seq.br)}`;
      w.seq = { ...w.seq, br: w.seq.br + 1 };
      w.matters = updateMatter(w.matters, matter.id, (m) => ({ ...setBudget(m, amt, at), links: [
        { id: brId, kind: "Budget revision", title: `${money(m.budget)} → ${money(amt)}`, meta: `${fmtDate(at)} · ${ME.short} · “${values.reason}”`, linkedBy: `Recorded through the gate — decision ${drId}` }, ...m.links] }));
      return { outcome: `Budget revised ${money(matter.budget)} → ${money(amt)} (${brId})` };
    }
    case "approve-variance":
      return { outcome: `Variance of ${money(parseMoney(values.amount) ?? 0)} approved · budget unchanged` };
    case "escalate":
      w.inquiries = w.inquiries.map((i) => (i.id === inquiry?.id ? { ...i, status: "Escalated" } : i));
      return { outcome: `${inquiry?.id} escalated to ${values.to.split(" (")[0]} · SLA clock still running` };
    case "extend-sla": {
      const label = values.until.split(" (")[0];
      const due = label.startsWith("6") ? "2026-10-06T17:00:00" : label.startsWith("8") ? "2026-10-08T17:00:00" : "2026-10-15T17:00:00";
      w.inquiries = w.inquiries.map((i) => (i.id === inquiry?.id ? { ...i, dueAt: due } : i));
      return { outcome: `${inquiry?.id} SLA extended to ${label}` };
    }
    case "close-inquiry":
      w.inquiries = w.inquiries.map((i) => (i.id === inquiry?.id ? { ...i, status: "Closed", outcome: values.outcome } : i));
      return { outcome: `${inquiry?.id} closed · typed outcome: ${values.outcome}` };
    case "dismiss":
    case "dismiss-work": {
      const reason = values.reason + (values.note ? ` — ${values.note}` : "");
      if (values.reason.startsWith("Wrong matter")) return { reason, outcome: "Flag closed · sent to Resolution review · not counted toward suppression" };
      if (!policy.countsTowardSuppression) return { reason, outcome: "Closed · recorded · this rule's dismissals don't count toward suppression" };
      const prior = suppressionOf(w.suppressions, matter.id, policy.code);
      const count = (prior?.dismissals ?? 0) + 1;
      const permanent = count >= policy.suppression.maxDismissals;
      // D-11: the third dismissal on a matter suppresses the rule there for 30 days — then it may fire again.
      const until = addDays(at, permanent ? policy.suppression.suppressDays : policy.suppression.windowDays);
      const next: Suppression = {
        matterId: matter.id, policyCode: policy.code, dismissals: count, until, permanent,
        wouldFireNow: permanent ? `${plainSentence(flag)} — the rule would fire today.` : undefined,
        reasons: [...(prior?.reasons ?? []), values.reason],
      };
      w.suppressions = [...w.suppressions.filter((x) => x !== prior), next];
      return { reason, outcome: permanent
        ? `Flag closed · ${ordinal(count)} dismissal — not raised on this matter for ${policy.suppression.suppressDays} days, until ${fmtDate(until)}`
        : `Flag closed · suppression window ${policy.suppression.windowDays} days, until ${fmtDate(until)} (${count} of ${policy.suppression.maxDismissals})` };
    }
  }
  return { outcome: "" };
}

/** A Next-steps item: not gated, created with the decision and linked to it on the matter. */
function runFollowOn(w: World, id: string, values: Record<string, string>, matterId: string, at: string, drId: string): FollowOnRecord {
  const n = w.seq.fo;
  w.seq = { ...w.seq, fo: n + 1 };
  const linkedBy = `Created by decision ${drId}`;
  const link: LinkedObject =
    id === "add-todo" ? { id: `TD-${pad(n)}`, kind: "To Do", title: values.title, meta: `${values.assignee.replace(" (me)", "")} · due ${values.due}`, linkedBy }
    : id === "send-email" || id === "reply" ? { id: `COM-${77600 + n}`, kind: "Communication", title: `${ME.short} — ${values.subject}`, meta: `${fmtDate(at)} · sent to ${values.to.split("<")[0].trim()}`, linkedBy }
    : id === "create-event" ? { id: `EV-${pad(n)}`, kind: "Event", title: values.title, meta: `${values.date}${values.attendees ? ` · ${values.attendees}` : ""}`, linkedBy }
    : { id: `WA-${pad(n)}`, kind: "Work assignment", title: values.description.split("\n")[0].slice(0, 90), meta: `Assigned to ${values.assignee}`, linkedBy };
  w.matters = updateMatter(w.matters, matterId, (m) => ({ ...m, links: [link, ...m.links] }));
  return { id, label: FOLLOW_ONS[id].label, summary: followOnSummary(id, values), values };
}

/** Writes the record, closes the flags it resolves, and moves review on (v2) or leaves it on the decided item (v3). */
function closeWithRecord(s: State, w: World, record: DecisionRecord, resolves: string[], note: string, recordedText: string, stagedKey?: string): State {
  const status: FlagStatus = record.kind === "Dismissed" ? "Dismissed" : "Acted";
  const closing = s.flags.filter((f) => resolves.includes(f.id));
  const flags = s.flags.map((f) => (resolves.includes(f.id)
    ? { ...f, status, closedAt: record.at, closedBy: ME.name, closedNote: note, decisionId: record.id }
    : f));
  const policies = s.policies.map((p) => {
    const n = closing.filter((f) => f.policyCode === p.code).length;
    if (!n) return p;
    return status === "Acted" ? { ...p, acted: p.acted + n } : { ...p, dismissed: p.dismissed + n };
  });
  let review = s.review;
  let selectedMatterId = s.selectedMatterId;
  if (review && review.flagId && resolves.includes(review.flagId)) {
    const recorded = { drId: record.id, matterId: record.matterId, text: recordedText };
    if (review.ids) {
      // v3: stay on the item — it now shows as decided, with a status bar.
      review = { ...review, recorded };
    } else {
      // v2: move to the next open issue in review order, after the current one.
      const prev = reviewOrder(s);
      const i = prev.indexOf(review.flagId);
      const stillOpen = new Set(flags.filter((f) => f.status === "Open").map((f) => f.id));
      const next = [...prev.slice(i + 1), ...prev.slice(0, i)].find((id) => stillOpen.has(id)) ?? null;
      const nextFlag = next ? flags.find((f) => f.id === next) : undefined;
      review = { flagId: next, recorded };
      if (nextFlag) selectedMatterId = nextFlag.matterId;
    }
  }
  const staged = s.staged.filter((x) => x.key !== stagedKey && !resolves.includes(x.flagId));
  return {
    ...s, flags, matters: w.matters, inquiries: w.inquiries, suppressions: w.suppressions, policies, seq: w.seq, clock: record.at,
    review, selectedMatterId,
    decisions: [record, ...s.decisions],
    active: null,
    staged,
    expanded: s.expanded.filter((id) => !resolves.includes(id)),
    highlight: record.id,
    reviewOpen: s.reviewOpen && staged.length > 0,
  };
}

/** A spend-threshold item, worded for the limit in force. */
function spendItem(m: Matter, code: string, version: number, id: string, at: string, limit: number): Flag {
  const t = seed.FLAGS.find((f) => f.id === "SIG-20877")!;
  const ratio = m.invoiced !== null ? Math.round((m.invoiced / m.budget) * 100) : 0;
  const pct = `${Math.round(limit * 100)}%`;
  return {
    ...t, id, policyCode: code, policyVersion: version, matterId: m.id, subject: { kind: "Matter", id: m.id, label: `Matter ${m.number}` },
    raisedAt: at, evaluatedAt: at, status: "Open",
    headline: [{ text: `Invoiced ${ratio}% of budget, at or above ${pct}`, clause: "1" }],
    sentence: [{ text: `Invoiced spend is ${ratio}% of budget, at or above this rule's ${pct} threshold`, clause: "1" }, { text: "." }],
    clauses: [{ ...t.clauses[0], plain: `Invoiced to date ÷ budget is ${limit} or more.`, formal: `sprk_matter.invoicedtodate / sprk_matter.budget >= ${limit}` }],
    evidence: [{ id: "e1", tier: "Fact", text: `${money(m.invoiced ?? 0)} invoiced against a ${money(m.budget)} budget (${ratio}%).`, tests: "1",
      provenance: { sourceId: "legaltracker", asOf: "2026-10-01T05:10:00" } }],
  };
}

/** Email Review: file the email (or record it isn't matter work), apply what was accepted, write one Decision Record.
 *  Filing can make a rule true — the classification hook only sees the email once it has a matter (README finding 39). */
function recordEmail(s: State, emailId: string, c: EmailChoice): State {
  const email = s.emails.find((e) => e.id === emailId)!;
  if (email.status !== "To review") return s;
  const at = addMinutes(s.clock, 2);
  const drId = nextDecisionId(s);
  // A record found with "Look up another record" arrives as lookup:<matterId>.
  const looked = c.file?.candidateId.startsWith("lookup:") ? s.matters.find((m) => m.id === c.file!.candidateId.slice(7)) : undefined;
  const cand = looked
    ? { kind: "Matter" as const, id: looked.id, name: looked.name, detail: `${looked.number} · ${looked.firm}`, confidence: 1, reason: "Chosen with Look up another record", matterId: looked.id }
    : c.file ? email.candidates.find((x) => x.id === c.file!.candidateId) : undefined;
  const matterId = cand?.matterId ?? "";
  const w: World = { matters: s.matters, inquiries: s.inquiries, suppressions: s.suppressions, seq: { ...s.seq, dr: s.seq.dr + 1 } };
  const steps: DecisionStep[] = [];
  const gate = "Your review — recorded, no approval";
  let flags = s.flags;
  let raised: string | undefined;
  if (cand) {
    steps.push({ actionRef: "file-email", label: "Related to", status: "done", gate, outcome: `Filed to ${cand.name} (${cand.kind.toLowerCase()} · ${Math.round(cand.confidence * 100)}%)`,
      values: { record: `${cand.name} — ${cand.detail}`, why: cand.reason } });
    if (matterId) {
      w.matters = updateMatter(w.matters, matterId, (m) => ({ ...m, links: [
        { id: email.id, kind: "Communication", title: `${email.from} — ${email.subject}`, meta: `${fmtDate(email.received)} · classified ${email.triage.category} (${email.triage.confidence})`,
          linkedBy: `Confirmed in Email Review by ${ME.short} · ${cand.reason}` }, ...m.links] }));
    }
    for (const f of c.fields) {
      const p = email.fields.find((x) => x.id === f.id)!;
      steps.push({ actionRef: `field:${p.id}`, label: `Field — ${p.field}`, status: f.verdict === "apply" ? "done" : "skipped", gate,
        outcome: f.verdict === "apply" ? `${p.from} → ${f.value}` : "Rejected", values: f.verdict === "apply" ? { [p.field]: f.value } : undefined });
    }
    for (const t of c.tasks) {
      const p = email.tasks.find((x) => x.id === t.id)!;
      if (t.verdict === "create" && matterId) {
        const n = w.seq.fo;
        w.seq = { ...w.seq, fo: n + 1 };
        w.matters = updateMatter(w.matters, matterId, (m) => ({ ...m, links: [
          { id: `EV-${3400 + n}`, kind: "Task", title: t.values.name, meta: `${t.values.assignee} · due ${t.values.due} · Open`, linkedBy: `Created by decision ${drId}` }, ...m.links] }));
      }
      steps.push({ actionRef: `task:${p.id}`, label: `Task — ${t.values.name ?? p.name}`, status: t.verdict === "create" ? "done" : "skipped", gate,
        outcome: t.verdict === "create" ? `Created · ${t.values.assignee} · due ${t.values.due}` : "Rejected", values: t.verdict === "create" ? t.values : undefined });
    }
    // The classification only becomes a rule input once the email has a matter.
    const ruleReads = ["Fee / rate change", "Scope / budget change"].includes(email.triage.category);
    if (ruleReads && matterId) {
      const m = w.matters.find((x) => x.id === matterId)!;
      const open = flags.find((f) => f.matterId === matterId && f.policyCode === "POL-COMMIT-BUDGET" && f.status === "Open");
      if (open) raised = `${m.name} already has the “Change without budget revision” issue open — this email is added to its evidence.`;
      else if (RECENT_BUDGET_REVISION[matterId]) raised = `The “Change without budget revision” rule doesn't fire on ${m.name}: its budget was revised on ${RECENT_BUDGET_REVISION[matterId]}.`;
      else {
        const template = seed.FLAGS.find((f) => f.id === "SIG-20931")!;
        const id = `SIG-${w.seq.sig}`;
        w.seq = { ...w.seq, sig: w.seq.sig + 1 };
        const firm = m.firm.replace(/ LLP$/, "");
        const day = fmtDate(email.received);
        const ratio = m.invoiced !== null ? Math.round((m.invoiced / m.budget) * 100) : 0;
        const cat = email.triage.category.toLowerCase();
        flags = [...flags, {
          ...template, id, matterId, subject: { kind: "Matter", id: matterId, label: `Matter ${m.number}` }, communicationId: email.id,
          raisedAt: addMinutes(at, 1), evaluatedAt: addMinutes(at, 1), status: "Open",
          headline: [{ text: `Email classified as ${cat}, ${day}`, clause: "1" }, { text: " · " }, { text: "no budget revision since", clause: "2" }],
          sentence: [{ text: `${firm}'s email of ${day} was classified as a ${cat}`, clause: "1" }, { text: ", and " }, { text: "the budget has not been revised since", clause: "2" }, { text: "." }],
          evidence: [
            { id: "e1", tier: "Fact", text: `${money(m.invoiced ?? 0)} invoiced against a ${money(m.budget)} budget (${ratio}%).`, provenance: { sourceId: "legaltracker", asOf: "2026-10-01T05:10:00" } },
            { id: "e2", tier: "Observation", text: `Email from ${email.from} (${firm}), ${day}, classified ${email.triage.category}.`, quote: `…${email.fields.find((f) => f.gatedBy)?.cite ?? email.triage.summary}…`,
              confidence: email.triage.confidence, tests: "1", provenance: { sourceId: "exchange", asOf: email.received, via: `confirmed in Email Review · ${cand.reason}` }, objectLink: "View message" },
            { id: "e3", tier: "Fact", text: "No budget revision recorded since 1 Sep (the 30-day window).", tests: "2", provenance: { sourceId: "spaarke", asOf: at } },
          ],
          actionIds: ["send-budget-inquiry", "revise-budget", "dismiss"],
        }];
        raised = `Filing it made the “Change without budget revision” rule true for ${m.name} — it's on your worklist under Decide.`;
      }
    }
  } else {
    steps.push({ actionRef: "file-email", label: "Related to", status: "skipped", gate, outcome: "Not matter work" });
  }
  const followOns = c.followOns.map((fo) => runFollowOn(w, fo.id, fo.values, matterId, at, drId));
  const best = email.candidates[0];
  const reason = c.notMatter ? c.notMatter.reason + (c.notMatter.note ? ` — ${c.notMatter.note}` : "") : undefined;
  const applied = c.fields.filter((f) => f.verdict === "apply").length;
  const created = c.tasks.filter((t) => t.verdict === "create").length;
  const outcome = cand
    ? [`Filed to ${cand.name}`, applied ? `${applied} field ${applied === 1 ? "update" : "updates"} applied` : "", created ? `${created} ${created === 1 ? "task" : "tasks"} created` : ""].filter(Boolean).join(" · ")
    : "Marked not matter work · association closed · doesn't count toward suppression";
  const record: DecisionRecord = {
    id: drId, at, matterId, flagIds: [], kind: cand ? "Authorized" : "Dismissed", recordClass: cand ? "Judgement" : "Dismissal",
    proposed: cand ? `File to ${cand.name}` : "Not matter work",
    because: `${email.from}'s email of ${fmtDate(email.received)}, “${email.subject}”, had no confirmed match${best ? ` — best suggestion ${best.name}, ${Math.round(best.confidence * 100)}%` : ""}.`,
    policyCode: "POL-EMAIL-MATCH", policyVersion: 1, gate, decidedBy: ME.name, role: ME.role, outcome, reason,
    actionRef: cand ? "file-email" : null,
    factSnapshot: [
      `Classified ${email.triage.category} (confidence ${email.triage.confidence}) · priority ${email.triage.priority}`,
      ...email.candidates.map((x) => `Candidate: ${x.name} (${x.kind}) ${Math.round(x.confidence * 100)}% — ${x.reason}`),
    ],
    steps, followOns, emailId,
  };
  const emails = s.emails.map((e) => (e.id === emailId ? { ...e, status: cand ? "Filed" as const : "Not matter work" as const, filedTo: matterId || undefined, decisionId: drId } : e));
  return {
    ...s, clock: at, flags, emails, matters: w.matters, seq: w.seq, decisions: [record, ...s.decisions], highlight: drId,
    policies: s.policies.map((p) => (p.code === "POL-EMAIL-MATCH" ? { ...p, acted: p.acted + (cand ? 1 : 0), dismissed: p.dismissed + (cand ? 0 : 1) } : p)),
    emailReview: s.emailReview && s.emailReview.emailId === emailId
      ? { ...s.emailReview, recorded: { drId, text: outcome, raised } } : s.emailReview,
  };
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "select-matter":
      return { ...s, selectedMatterId: a.matterId, contextTab: a.tab ?? s.contextTab, highlight: a.highlight ?? s.highlight,
        contextCollapsed: false, active: s.active?.container === "panel" ? null : s.active };

    case "set":
      return { ...s, ...a.patch, review: a.patch.layout ? null : s.review };

    case "review-open": {
      // Opening a specific issue outside the current filter drops the filter, so review can't strand you.
      if (a.flagId && s.filter && !a.ids) {
        const f = s.flags.find((x) => x.id === a.flagId);
        if (f && workTypeOf(f) !== s.filter) s = { ...s, filter: null };
      }
      const order = a.ids ?? reviewOrder(s);
      const flagId = a.flagId ?? order[0] ?? null;
      const flag = flagId ? s.flags.find((f) => f.id === flagId) : undefined;
      if (s.layout === "v3") {
        // The wizard is a modal: it keeps the list it was opened from as its browse set, and leaves the tab alone.
        const ids = flagId && !order.includes(flagId) ? [flagId, ...order] : order;
        return { ...s, review: { flagId, ids }, active: null, selectedMatterId: flag?.matterId ?? s.selectedMatterId, contextTab: "overview" };
      }
      return { ...s, workspaceTab: "worklist", review: { flagId, actionId: a.actionId }, active: null,
        selectedMatterId: flag?.matterId ?? s.selectedMatterId, contextTab: "overview" };
    }

    case "review-move": {
      if (!s.review?.flagId) return s;
      if (s.review.ids) {
        // v3: walk the fixed browse set, no wrap — the header's ‹ › are disabled at the ends.
        const j = s.review.ids.indexOf(s.review.flagId) + a.dir;
        return j < 0 || j >= s.review.ids.length ? s : reducer(s, { type: "review-go", flagId: s.review.ids[j] });
      }
      const order = reviewOrder(s);
      const i = order.indexOf(s.review.flagId);
      const next = order[(i + a.dir + order.length) % order.length];
      const flag = s.flags.find((f) => f.id === next)!;
      return { ...s, review: { flagId: next }, selectedMatterId: flag.matterId };
    }

    case "review-go": {
      const flag = s.flags.find((f) => f.id === a.flagId);
      if (!s.review || !flag) return s;
      return { ...s, review: { ...s.review, flagId: flag.id, recorded: undefined }, selectedMatterId: flag.matterId };
    }

    case "review-close":
      return { ...s, review: null };

    case "toggle-expanded": {
      const on = a.force ?? !s.expanded.includes(a.flagId);
      return { ...s, expanded: on ? [...s.expanded.filter((x) => x !== a.flagId), a.flagId] : s.expanded.filter((x) => x !== a.flagId) };
    }

    case "open-decision": {
      const flag = s.flags.find((f) => f.id === a.flagId)!;
      return {
        ...s, active: { flagId: a.flagId, actionId: a.actionId, container: a.container, values: a.values },
        selectedMatterId: flag.matterId,
        contextCollapsed: a.container === "panel" ? false : s.contextCollapsed,
        expanded: a.container === "inline" && !s.expanded.includes(a.flagId) ? [...s.expanded, a.flagId] : s.expanded,
      };
    }

    case "update-active":
      return s.active ? { ...s, active: { ...s.active, values: a.values } } : s;

    case "close-decision":
      return { ...s, active: null };

    case "commit": {
      const action = ACTIONS[a.actionId];
      const flag = s.flags.find((f) => f.id === a.flagId)!;
      const matter = s.matters.find((m) => m.id === flag.matterId)!;
      const inquiry = flag.subject.kind === "Inquiry" ? s.inquiries.find((i) => i.id === flag.subject.id) : undefined;
      const at = addMinutes(s.clock, 3);
      const drId = nextDecisionId(s);
      const ctx = { flag, matter, inquiry, nextInquiryId: nextInquiryId(s), values: a.values };
      const w: World = { matters: s.matters, inquiries: s.inquiries, suppressions: s.suppressions, seq: { ...s.seq, dr: s.seq.dr + 1 } };
      const { outcome, reason } = runAction(w, s, a.actionId, a.values, flag, at, drId);
      const kind: DecisionKind = a.actionId === "dismiss" ? "Dismissed" : "Authorized";
      const resolves = a.actionId === "dismiss" ? [flag.id] : [flag.id, ...a.alsoResolves];
      const record: DecisionRecord = {
        id: drId, at, matterId: matter.id, flagIds: resolves, kind, recordClass: recordClassOf(kind === "Dismissed" ? [] : [action.id], 0),
        proposed: kind === "Dismissed" ? "Dismiss flag" : fill(action.verbPhrase, ctx),
        because: plainSentence(flag),
        policyCode: flag.policyCode, policyVersion: flag.policyVersion,
        gate: action.gate, decidedBy: ME.name, role: ME.role,
        outcome, reason, actionRef: kind === "Dismissed" ? null : action.id,
        factSnapshot: factSnapshot(flag),
      };
      return closeWithRecord(s, w, record, resolves, kind === "Dismissed" ? `${reason}. ${outcome}` : outcome,
        `${matter.name} — ${kind === "Dismissed" ? "dismissed" : action.label.toLowerCase()}`, a.stagedKey);
    }

    case "record-decision": {
      // v3: one review can take several of the rule's actions, skip others, and add Next steps — one Decision Record.
      const flag = s.flags.find((f) => f.id === a.flagId)!;
      if (flag.status !== "Open") return s;
      const matter = s.matters.find((m) => m.id === flag.matterId)!;
      const at = addMinutes(s.clock, 3);
      const drId = nextDecisionId(s);
      const w: World = { matters: s.matters, inquiries: s.inquiries, suppressions: s.suppressions, seq: { ...s.seq, dr: s.seq.dr + 1 } };
      const steps: DecisionStep[] = a.steps.map((x) => {
        const act = ACTIONS[x.actionId];
        if (x.status !== "done") return { actionRef: act.id, label: act.label, status: "skipped", gate: act.gate };
        const r = runAction(w, s, act.id, x.values, flag, at, drId);
        return { actionRef: act.id, label: act.label, status: "done", gate: act.gate, outcome: r.outcome, values: x.values };
      });
      const taken = steps.filter((x) => x.status === "done");
      const acting = taken.length > 0;
      let outcome = taken.map((x) => x.outcome).join(" · ");
      let reason: string | undefined;
      const dismissId = dismissIdOf(flag);
      if (!acting) ({ outcome, reason } = runAction(w, s, dismissId, a.dismiss ?? {}, flag, at, drId));
      const followOns = a.followOns.map((fo) => runFollowOn(w, fo.id, fo.values, matter.id, at, drId));
      const resolves = acting ? [flag.id, ...a.alsoResolves] : [flag.id];
      const record: DecisionRecord = {
        id: drId, at, matterId: matter.id, flagIds: resolves, kind: acting ? "Authorized" : "Dismissed",
        recordClass: recordClassOf(taken.map((x) => x.actionRef), followOns.length),
        proposed: acting ? taken.map((x) => x.label).join(" + ") : "Dismiss",
        because: plainSentence(flag),
        policyCode: flag.policyCode, policyVersion: flag.policyVersion,
        gate: acting ? strongestGate(taken.map((x) => x.actionRef)) : ACTIONS[dismissId].gate,
        decidedBy: ME.name, role: ME.role, outcome, reason,
        actionRef: acting ? taken[0].actionRef : null,
        factSnapshot: factSnapshot(flag), steps, followOns,
      };
      return closeWithRecord(s, w, record, resolves, acting ? outcome : `${reason}. ${outcome}`,
        `${matter.name} — ${acting ? record.proposed.toLowerCase() : "dismissed"}`);
    }

    case "reject": {
      const action = ACTIONS[a.actionId];
      const flag = s.flags.find((f) => f.id === a.flagId)!;
      const matter = s.matters.find((m) => m.id === flag.matterId)!;
      const at = addMinutes(s.clock, 2);
      const drId = nextDecisionId(s);
      const record: DecisionRecord = {
        id: drId, at, matterId: matter.id, flagIds: [], kind: "Denied", recordClass: "Judgement",
        proposed: fill(action.verbPhrase, { flag, matter, nextInquiryId: nextInquiryId(s), values: {} }),
        because: plainSentence(flag), policyCode: flag.policyCode, policyVersion: flag.policyVersion,
        gate: action.gate, decidedBy: ME.name, role: ME.role,
        outcome: "Denied at the gate — nothing executed · flag stays open", reason: a.reason, actionRef: action.id,
        factSnapshot: flag.evidence.map((e) => e.text),
      };
      const staged = s.staged.filter((x) => x.key !== a.stagedKey);
      return { ...s, clock: at, seq: { ...s.seq, dr: s.seq.dr + 1 }, decisions: [record, ...s.decisions], staged, highlight: drId, reviewOpen: s.reviewOpen && staged.length > 0 };
    }

    case "stage": {
      if (s.staged.some((x) => x.flagId === a.flagId && x.actionId === a.actionId)) return s;
      const key = `STG-${s.seq.stage}`;
      return { ...s, seq: { ...s.seq, stage: s.seq.stage + 1 }, staged: [...s.staged, { key, flagId: a.flagId, actionId: a.actionId, values: a.values, stagedBy: a.by }] };
    }

    case "update-staged":
      return { ...s, staged: s.staged.map((x) => (x.key === a.key ? { ...x, values: a.values } : x)) };

    case "unstage": {
      const staged = s.staged.filter((x) => x.key !== a.key);
      return { ...s, staged, reviewOpen: s.reviewOpen && staged.length > 0 };
    }

    case "sweep": {
      const at = addMinutes(s.clock, 1);
      const target = s.flags.find((f) => f.id === "SIG-20940" && f.status === "Open");
      const run = { id: "#2292", at };
      if (!target) return { ...s, clock: at, run };
      const revisedAt = addMinutes(s.clock, -2);
      const matters = updateMatter(s.matters, "m4533", (m) => ({ ...setBudget(m, 150000, revisedAt), links: [
        { id: "BR-0040", kind: "Budget revision", title: "$120,000 → $150,000", meta: `${fmtDate(revisedAt)} · J. Ortiz · “Second production”`, linkedBy: "Recorded in Matter Management — no gate, so no Decision Record" }, ...m.links] }));
      const flags = s.flags.map((f) => (f.id === target.id ? {
        ...f, status: "ConditionCleared" as const, closedAt: at, closedBy: `Evaluation sweep run ${run.id}`,
        closedNote: "J. Ortiz recorded a budget revision ($120,000 → $150,000) in Matter Management; clause 2 stopped holding. No one dismissed this — it does not count toward suppression, and no Decision Record is written because no one decided anything.",
      } : f));
      return { ...s, clock: at, run, matters, flags, active: s.active?.flagId === target.id ? null : s.active, staged: s.staged.filter((x) => x.flagId !== target.id),
        review: s.review?.flagId === target.id && !s.review.ids ? { flagId: reviewOrder({ flags, matters, filter: s.filter })[0] ?? null } : s.review };
    }

    case "reply-arrives": {
      const at = addMinutes(s.clock, 1);
      const target = s.flags.find((f) => f.id === "SIG-20902" && f.status === "Open");
      const inquiries = s.inquiries.map((i) => (i.id === "INQ-0039" && i.status !== "Closed" ? { ...i, status: "Replied" as const } : i));
      const matters = updateMatter(s.matters, "m4417", (m) => ({ ...m, links: [
        { id: "COM-77511", kind: "Communication", title: "D. Pryce — Re: INQ-0039 Q3 accrual confirmed", meta: `${fmtDate(at)} · reply to INQ-0039`, linkedBy: "In-Reply-To header ↔ INQ-0039 · rung 1 · deterministic" }, ...m.links] }));
      if (!target) return { ...s, clock: at, inquiries, matters };
      const flags = s.flags.map((f) => (f.id === target.id ? {
        ...f, status: "ConditionCleared" as const, closedAt: at, closedBy: "Evaluation on reply",
        closedNote: "A reply from D. Pryce was linked to INQ-0039; clause 2 stopped holding. The inquiry now awaits a typed outcome. No Decision Record — no one decided anything.",
      } : f));
      return { ...s, clock: at, inquiries, matters, flags, active: s.active?.flagId === target.id ? null : s.active, staged: s.staged.filter((x) => x.flagId !== target.id),
        review: s.review?.flagId === target.id && !s.review.ids ? { flagId: reviewOrder({ flags, matters, filter: s.filter })[0] ?? null } : s.review };
    }

    case "lift-suppression": {
      const sup = suppressionOf(s.suppressions, a.matterId, a.policyCode);
      if (!sup) return s;
      const at = addMinutes(s.clock, 2);
      const drId = nextDecisionId(s);
      const sigId = `SIG-${s.seq.sig}`;
      const matter = s.matters.find((m) => m.id === a.matterId)!;
      const ratio = matter.invoiced !== null ? Math.round((matter.invoiced / matter.budget) * 100) : 0;
      const flag: Flag = {
        id: sigId, policyCode: a.policyCode, policyVersion: 2, matterId: a.matterId,
        subject: { kind: "Matter", id: a.matterId, label: `Matter ${matter.number}` },
        severity: "medium", raisedAt: at, evaluatedAt: at, status: "Open",
        sentence: [{ text: `Invoiced spend is ${ratio}% of budget, at or above this rule's 115% threshold`, clause: "1" }, { text: "." }],
        headline: [{ text: `Invoiced ${ratio}% of budget, at or above 115%`, clause: "1" }],
        clauses: [{ id: "1", plain: "Invoiced to date ÷ budget is 1.15 or more.", formal: "sprk_matter.invoicedtodate / sprk_matter.budget >= 1.15", witnessEvidenceId: "e1", readsSourceId: "legaltracker" }],
        evidence: [{ id: "e1", tier: "Fact", text: `${money(matter.invoiced ?? 0)} invoiced against a ${money(matter.budget)} budget (${ratio}%).`, tests: "1", provenance: { sourceId: "legaltracker", asOf: "2026-10-01T05:10:00" } }],
        actionIds: ["approve-variance", "send-budget-inquiry", "revise-budget", "dismiss"],
      };
      const record: DecisionRecord = {
        id: drId, at, matterId: a.matterId, flagIds: [sigId], kind: "Authorized", recordClass: "Judgement",
        proposed: "Lift suppression and re-raise", because: sup.wouldFireNow ?? "Suppressed after repeated dismissals.",
        policyCode: a.policyCode, policyVersion: 2, gate: "Confirmation required · internal", decidedBy: ME.name, role: ME.role,
        outcome: `Suppression lifted · ${sigId} raised`, actionRef: "lift-suppression",
        factSnapshot: [`${sup.dismissals} prior dismissals: ${sup.reasons.join("; ")}`],
      };
      return {
        ...s, clock: at, seq: { ...s.seq, dr: s.seq.dr + 1, sig: s.seq.sig + 1 },
        suppressions: s.suppressions.filter((x) => x !== sup), flags: [...s.flags, flag],
        decisions: [record, ...s.decisions], highlight: sigId, selectedMatterId: a.matterId,
      };
    }

    case "ask":
      return { ...s, assistantCollapsed: false, ask: { n: (s.ask?.n ?? 0) + 1, text: a.text } };

    // ── Email Review ──
    case "email-open":
      return { ...s, emailReview: { emailId: a.emailId, ids: a.ids.includes(a.emailId) ? a.ids : [a.emailId, ...a.ids] } };
    case "email-move": {
      if (!s.emailReview) return s;
      const j = s.emailReview.ids.indexOf(s.emailReview.emailId) + a.dir;
      return j < 0 || j >= s.emailReview.ids.length ? s : { ...s, emailReview: { ...s.emailReview, emailId: s.emailReview.ids[j], recorded: undefined } };
    }
    case "email-go":
      return s.emailReview ? { ...s, emailReview: { ...s.emailReview, emailId: a.emailId, recorded: undefined } } : s;
    case "email-close":
      return { ...s, emailReview: null };
    case "record-email":
      return recordEmail(s, a.emailId, a.choice);

    // ── Admin (audited — never a Decision Record) ──
    case "policy-save": {
      const at = addMinutes(s.clock, 1);
      const existing = s.policies.find((p) => p.code === a.policy.code);
      const version: PolicyVersion = { ...a.version, from: at, authoredBy: ME.name };
      if (a.isNew || !existing) {
        return { ...s, clock: at, policies: [...s.policies, { ...a.policy, versions: [version] }], adminRule: a.policy.code,
          audit: [{ at, who: ME.name, what: a.policy.enabled ? "Created and enabled" : "Created (saved disabled — not evaluating)", ref: `${a.policy.code} v${version.version}` }, ...s.audit] };
      }
      // A new version: the old one ends; its open items close as Superseded and re-raise under the new version (FR-16).
      const prevV = existing.versions[existing.versions.length - 1].version;
      const versions = existing.versions.map((v, i) => (i === existing.versions.length - 1 ? { ...v, to: at } : v)).concat(version);
      let sig = s.seq.sig;
      const carried: Flag[] = [];
      // A spend-threshold item's wording states the limit, so it is rewritten under the new one (the prototype can do this
      // for the one measure it can recompute; the evaluator does it for every rule).
      const limit = version.clauses?.find((c) => c.measure === "Invoiced to date ÷ budget")?.value;
      const restate = (f: Flag, id: string): Flag => (limit ? spendItem(s.matters.find((m) => m.id === f.matterId)!, existing.code, version.version, id, at, Number(limit)) : { ...f, id, policyVersion: version.version, raisedAt: at, evaluatedAt: at });
      const flags = s.flags.map((f) => {
        if (f.policyCode !== existing.code || f.status !== "Open") return f;
        const id = `SIG-${sig++}`;
        carried.push(restate(f, id));
        return { ...f, status: "Superseded" as const, closedAt: at, closedBy: `Policy v${version.version} published`, supersededBy: id,
          closedNote: `Re-evaluated under v${version.version} on publication; replaced by ${id}. This item keeps citing v${prevV}.` };
      });
      const raised = limit ? (a.raise ?? []).filter((mid) => !carried.some((f) => f.matterId === mid))
        .map((mid) => spendItem(s.matters.find((m) => m.id === mid)!, existing.code, version.version, `SIG-${sig++}`, at, Number(limit))) : [];
      carried.push(...raised);
      return { ...s, clock: at, flags: [...flags, ...carried], seq: { ...s.seq, sig },
        policies: s.policies.map((p) => (p.code === existing.code ? { ...existing, ...a.policy, versions } : p)), adminRule: existing.code,
        audit: [{ at, who: ME.name, what: carried.length ? `Published v${version.version} — ${carried.length} open ${carried.length === 1 ? "item" : "items"} carried forward, superseding v${prevV}` : `Published v${version.version}`,
          ref: `${existing.code} v${version.version}` }, ...s.audit] };
    }
    case "policy-enable": {
      const at = addMinutes(s.clock, 1);
      return { ...s, clock: at, policies: s.policies.map((p) => (p.code === a.code ? { ...p, enabled: a.enabled } : p)),
        audit: [{ at, who: ME.name, what: a.enabled ? "Enabled — evaluates from the next run" : "Disabled — stops raising; open items stay until the next run closes them", ref: a.code }, ...s.audit] };
    }
    case "policy-retire": {
      const at = addMinutes(s.clock, 1);
      const closing = s.flags.filter((f) => f.policyCode === a.code && f.status === "Open").length;
      return { ...s, clock: at,
        policies: s.policies.map((p) => (p.code === a.code ? { ...p, status: "Retired", enabled: false,
          versions: p.versions.map((v, i) => (i === p.versions.length - 1 ? { ...v, to: at, retiredBecause: a.reason } : v)) } : p)),
        flags: s.flags.map((f) => (f.policyCode === a.code && f.status === "Open" ? { ...f, status: "PolicyRetired" as const, closedAt: at,
          closedBy: `${ME.name} retired ${a.code}`, closedNote: "The rule was retired; its open items closed without a decision. Nothing was decided about this matter." } : f)),
        audit: [{ at, who: ME.name, what: `Retired — ${closing} open ${closing === 1 ? "item" : "items"} closed without a decision · “${a.reason}”`, ref: a.code }, ...s.audit] };
    }
    case "category-save": {
      const at = addMinutes(s.clock, 1);
      return { ...s, clock: at,
        categories: a.isNew ? [...s.categories, a.category] : s.categories.map((c) => (c.id === a.category.id ? a.category : c)),
        audit: [{ at, who: ME.name, what: a.isNew ? `Created category${a.category.enabled ? "" : " (saved disabled)"}` : "Updated category — live on the next classification", ref: a.category.name }, ...s.audit] };
    }

    case "reset":
      return { ...initialState({ surface: s.surface, narrative: s.narrative, groupBy: s.groupBy, layout: s.layout }) };
  }
}

const Ctx = React.createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export const ConsoleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = React.useReducer(reducer, undefined, () => initialState());
  React.useEffect(() => savePrefs(state), [state.surface, state.narrative, state.groupBy, state.layout]);
  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
};

export function useConsole() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useConsole outside ConsoleProvider");
  return c;
}

// Convenience lookups
export const matterById = (s: State, id: string) => s.matters.find((m) => m.id === id)!;
export const flagById = (s: State, id: string) => s.flags.find((f) => f.id === id);
export const sourceById = (id: string) => seed.SOURCES.find((x) => x.id === id)!;
