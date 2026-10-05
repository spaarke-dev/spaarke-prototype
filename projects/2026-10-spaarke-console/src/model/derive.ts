// Deterministic derivations. Membership and rank live here — never in the Assistant.
import type {
  ActionDef, DecisionSurface, Flag, GroupBy, InboundEmail, Inquiry, Lane, Matter, ParamDef, Policy, RecordClass, Severity, Suppression,
} from "./types";
import { daysBetween, fmtDate, money, parseMoney } from "./format";
import { ACTIONS, NEXT_STEPS, POLICIES } from "./mockData";

const SEV_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

/** sprk_lane, from the rule that raised it. Decide always above Do (BR-5). */
export function laneOf(f: Flag): Lane {
  return POLICIES.find((p) => p.code === f.policyCode)?.lane ?? "Decide";
}

/** Rank: severity (high → low), then first raised (oldest first), then matter number. One lane at a time — v1/v2 only know Decide. */
export function rankOpen(flags: Flag[], matters: Matter[], lane: Lane = "Decide"): Flag[] {
  const num = (id: string) => matters.find((m) => m.id === id)?.number ?? "";
  return flags
    .filter((f) => f.status === "Open" && laneOf(f) === lane)
    .sort((a, b) =>
      SEV_ORDER[a.severity] - SEV_ORDER[b.severity] ||
      a.raisedAt.localeCompare(b.raisedAt) ||
      num(a.matterId).localeCompare(num(b.matterId)));
}

export interface FlagGroup {
  key: string;
  kind: GroupBy | "none";
  title: string;
  matter?: Matter;
  flags: Flag[];
}

/** Groups preserve rank: a group's position is its best-ranked flag. */
export function groupFlags(ranked: Flag[], groupBy: GroupBy, matters: Matter[]): FlagGroup[] {
  const m = (id: string) => matters.find((x) => x.id === id);
  if (groupBy === "flag") {
    return ranked.map((f) => ({ key: f.id, kind: "flag", title: f.id, matter: m(f.matterId), flags: [f] }));
  }
  const groups: FlagGroup[] = [];
  const noComm: Flag[] = [];
  for (const f of ranked) {
    if (groupBy === "communication" && !f.communicationId) { noComm.push(f); continue; }
    const key = groupBy === "matter" ? f.matterId : f.communicationId!;
    let g = groups.find((x) => x.key === key);
    if (!g) {
      const matter = m(f.matterId);
      const comm = matter?.links.find((l) => l.id === f.communicationId);
      g = { key, kind: groupBy, title: groupBy === "matter" ? matter?.name ?? key : comm?.title ?? key, matter, flags: [] };
      groups.push(g);
    }
    g.flags.push(f);
  }
  if (noComm.length) groups.push({ key: "__none", kind: "none", title: "Not about a communication", flags: noComm });
  return groups;
}

export interface ActionRate {
  decided: number;
  rate: number | null;
  tooFew: boolean;
  noisy: boolean;
}

/**
 * Action rate = acted ÷ (acted + dismissed), version in force, last 90 days.
 * Open, cleared, superseded and retired flags are excluded — see README finding on the
 * denominator: "acted ÷ surfaced" punishes policies whose flags are simply still open.
 */
export function actionRate(p: Policy): ActionRate {
  const decided = p.acted + p.dismissed;
  const rate = decided ? p.acted / decided : null;
  return { decided, rate, tooFew: decided < 5, noisy: rate !== null && decided >= 5 && rate < 0.5 };
}

export function policyOf(policies: Policy[], code: string): Policy {
  return policies.find((p) => p.code === code)!;
}

export function suppressionOf(sups: Suppression[], matterId: string, code: string): Suppression | undefined {
  return sups.find((s) => s.matterId === matterId && s.policyCode === code);
}

/** Where the gate opens. "adaptive" is the recommendation: gate weight follows side-effect class. */
export function containerFor(surface: DecisionSurface, action: ActionDef): "dialog" | "panel" | "inline" | "stage" {
  if (surface === "adaptive") return action.risk === "internal" ? "inline" : "dialog";
  return surface;
}

// ── Templating for gate text ─────────────────────────────────────────────────────────

export interface GateContext {
  flag: Flag;
  matter: Matter;
  inquiry?: Inquiry;
  nextInquiryId: string;
  values: Record<string, string>;
}

export function fill(template: string, c: GateContext): string {
  const over = c.matter.invoiced !== null ? c.matter.invoiced - c.matter.budget : 0;
  const due = c.values.sla === "10 business days" ? "15 Oct" : "8 Oct";
  const map: Record<string, string> = {
    subject: `“${c.flag.subject.label}”`,
    assignee: (c.flag.assignee ?? "").split(" (")[0],
    dueOn: c.flag.due ? fmtDate(c.flag.due) : "",
    firm: c.matter.firm,
    num: c.matter.number,
    budget: money(c.matter.budget),
    over: money(Math.max(over, 0)),
    inq: c.inquiry?.id ?? c.nextInquiryId,
    to: c.values.to || "the recipient",
    due,
  };
  return template.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? `{${k}}`);
}

// ── Assistant drafts (the model writes; a human confirms) ────────────────────────────

const CONTACTS: Record<string, { name: string; email: string; ask: string; topic: string }> = {
  m4471: { name: "R. Salazar", email: "r.salazar@fenwickcalder.example", ask: "adding three additional custodians to the review set", topic: "Acme v. Northwind" },
  m4502: { name: "A. Lindqvist", email: "a.lindqvist@kesslerbrandt.example", ask: "a 6% rate increase effective 1 November", topic: "Halvorsen data incident" },
  m4533: { name: "T. Okafor", email: "t.okafor@okaforlane.example", ask: "a second production requested by the agency", topic: "Meridian Health regulatory inquiry" },
  m4417: { name: "D. Pryce", email: "d.pryce@haldenpryce.example", ask: "", topic: "Lumen licensing audit" },
  m4388: { name: "S. Whitcombe", email: "s.whitcombe@whitcombeross.example", ask: "", topic: "Corvex supply dispute" },
};

export function contactFor(matterId: string) {
  return CONTACTS[matterId];
}

export function defaultValues(action: ActionDef, flag: Flag, matter: Matter): Record<string, string> {
  const c = CONTACTS[matter.id];
  const v: Record<string, string> = {};
  if (action.id === "send-budget-inquiry") {
    const sentDate = flag.evidence.find((e) => e.tier === "Observation")?.provenance.asOf;
    v.to = c ? `${c.name} <${c.email}>` : "";
    v.subject = `${matter.number} · ${matter.name} — revised estimate`;
    v.sla = "5 business days";
    v.body = c && c.ask
      ? `Dear ${c.name},\n\nYour email of ${sentDate ? fmtDate(sentDate) : "last week"} mentioned ${c.ask}. The budget for this matter has not been revised since that message.\n\nCould you send a revised estimate for the remaining work on ${c.topic}, reflecting that change, by 8 October?\n\nKind regards,\nMaria Reyes\nLegal Operations`
      : `Dear ${c?.name ?? "counsel"},\n\nCould you send a revised estimate for the remaining work on ${matter.name} by 8 October?\n\nKind regards,\nMaria Reyes\nLegal Operations`;
  }
  if (action.id === "approve-variance" && matter.invoiced !== null) v.amount = String(Math.max(matter.invoiced - matter.budget, 0));
  if (action.id === "escalate") v.to = "J. Whitfield (relationship partner)";
  if (action.id === "extend-sla") v.until = "6 Oct (3 business days)";
  if (action.id === "reschedule-item") v.until = "8 Oct";
  if (action.id === "extend-response") v.until = "6 Oct";
  if (action.id === "reassign-item") v.to = "J. Ortiz";
  if (action.id === "chase-response") {
    const who = (flag.assignee ?? "").split(" (")[0];
    const outside = /LLP|Ross|Pryce|Calder/.test(flag.assignee ?? "");
    const name = outside ? (flag.assignee ?? "").match(/\(([^)]+)\)/)?.[1] ?? who : who;
    v.to = outside ? `${name} <${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@${matter.firm.split(" ")[0].toLowerCase()}.example>` : `${name} <${name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@client.example>`;
    v.subject = `${matter.number} · ${flag.subject.label} — response overdue`;
    v.body = `Dear ${name},\n\nA response on “${flag.subject.label}” for ${matter.name} was due on ${flag.due ? fmtDate(flag.due) : "an earlier date"}. Could you send it, or let me know when to expect it, by 6 October?\n\nKind regards,\nMaria Reyes\nLegal Operations`;
  }
  return v;
}

export function isValid(action: ActionDef, values: Record<string, string>): boolean {
  return paramsValid(action.params, values);
}

export function paramsValid(params: ParamDef[], values: Record<string, string>): boolean {
  return params.every((p) => {
    const required = p.required || (p.requiredWhen && values[p.requiredWhen.param] === p.requiredWhen.equals);
    if (!required) return true;
    const val = (values[p.id] ?? "").trim();
    if (!val) return false;
    if (p.kind === "money") return Number(val.replace(/[$,]/g, "")) > 0;
    return true;
  });
}

/** What has to be done. A Do-lane rule declares it (overdue and due-soon share "Mark complete", so the action can't say);
 *  a Decide-lane issue takes it from the rule's recommended (first) action. */
export function workTypeOf(f: Flag): string | undefined {
  return POLICIES.find((p) => p.code === f.policyCode)?.workType ?? ACTIONS[f.actionIds[0]]?.workType;
}

/** The dismiss action for an item's lane: Do-lane reasons are about the work, not the rule's judgement. */
export function dismissIdOf(f: Flag): "dismiss" | "dismiss-work" {
  return laneOf(f) === "Do" ? "dismiss-work" : "dismiss";
}

/** Due-date wording for a Do-lane item, measured against the clock. */
export function dueText(f: Flag, clock: string): string | null {
  if (!f.due) return null;
  const days = daysBetween(f.due, clock.slice(0, 10));
  if (days > 0) return `${days}d ${f.subject.kind === "Work assignment" ? "late" : "overdue"}`;
  if (days === 0) return "due today";
  return `due ${fmtDate(f.due)}`;
}

/**
 * sprk_recordclass, derived from what the decision did (spec A-2) — never chosen by the user.
 * Dismissal: nothing taken. Routine: only bare completions / reschedules / reassignments of one's own work.
 * Judgement: anything else — a Decide-lane action, an outbound email, closing a record, or any Next step.
 */
export function recordClassOf(taken: string[], followOns: number): RecordClass {
  if (!taken.length) return "Dismissal";
  if (followOns > 0) return "Judgement";
  return taken.every((a) => ACTIONS[a]?.recordClass === "Routine") ? "Routine" : "Judgement";
}

export const RECORD_CLASS_TEXT: Record<RecordClass, string> = {
  Judgement: "Judgement — a choice the rule asked for. Counts in the Matter Report Card.",
  Routine: "Routine — your own work, done. In the audit trail; filtered out of the Report Card.",
  Dismissal: "Dismissal — no action, with a reason the rule can learn from.",
};

/** Overdue = the evidence shows a missed due date (e.g. a lapsed SLA). Read from data, not from the rule type. */
export function isOverdue(f: Flag): boolean {
  return f.evidence.some((e) => e.timeline?.some((t) => t.state === "missed"));
}

export function plainSentence(f: Flag): string {
  return f.sentence.map((s) => s.text).join("");
}

/** What the data said at decision time — captured into the Decision Record (D-2). */
export function factSnapshot(f: Flag): string[] {
  return f.evidence.map((e) =>
    e.tier === "Gap" ? `GAP — ${e.text}` : e.confidence !== undefined ? `${e.text} (confidence ${e.confidence})` : e.text);
}

// ── The decision plan (v3 wizard) ────────────────────────────────────────────────────
// The wizard shell is generic. What it shows for an issue comes from data: the rule's action catalog (one step per
// action, recommendation first), which actions can't coexist, and the Next-steps cards for the issue's work type.

export interface DecisionPlan {
  actions: string[];
  nextSteps: string[];
}

export function decisionPlan(f: Flag): DecisionPlan {
  return {
    actions: f.actionIds.filter((a) => a !== "dismiss" && a !== "dismiss-work"),
    nextSteps: NEXT_STEPS[workTypeOf(f) ?? ""] ?? NEXT_STEPS.ask,
  };
}

export function excludes(a: string, b: string): boolean {
  return !!(ACTIONS[a]?.excludes?.includes(b) || ACTIONS[b]?.excludes?.includes(a));
}

/** Actions still in play: a step drops out when an earlier step it can't coexist with is taken. */
export function liveActions(actions: string[], status: Record<string, "done" | "skipped">): string[] {
  const live: string[] = [];
  for (const a of actions) if (!live.some((b) => status[b] === "done" && excludes(a, b))) live.push(a);
  return live;
}

const RISK_ORDER: Record<ActionDef["risk"], number> = { external: 0, financial: 1, internal: 2 };

/** The gate a multi-action decision passes: the strictest of its actions'. */
export function strongestGate(actionIds: string[]): string {
  const [first] = [...actionIds].sort((a, b) => RISK_ORDER[ACTIONS[a].risk] - RISK_ORDER[ACTIONS[b].risk]);
  return first ? ACTIONS[first].gate : "";
}

const short = (choice: string | undefined) => (choice ?? "").split(" (")[0];
const person = (to: string | undefined) => (to ?? "").split("<")[0].trim();

/** One line for the Confirm step: what this action will do with the values entered. */
export function stepSummary(actionId: string, values: Record<string, string>, c: GateContext): string {
  switch (actionId) {
    case "send-budget-inquiry": return `Creates ${c.inquiry?.id ?? c.nextInquiryId} · emails ${person(values.to) || "the firm"} · reply due ${values.sla === "10 business days" ? "15 Oct" : "8 Oct"}`;
    case "revise-budget": return `${money(c.matter.budget)} → ${values.amount ? money(parseMoney(values.amount) ?? 0) : "new amount"}`;
    case "approve-variance": return `Approves ${money(parseMoney(values.amount) ?? 0)} above budget · budget stays ${money(c.matter.budget)}`;
    case "escalate": return `To ${short(values.to)} · the reply clock keeps running`;
    case "extend-sla": return `New reply date ${short(values.until)}`;
    case "close-inquiry": return `Outcome: ${values.outcome}`;
    case "complete-item": return `Completed${values.note ? ` — “${values.note}”` : ""}`;
    case "reschedule-item": return `Due ${values.until ?? "—"}${c.flag.due ? ` (was ${fmtDate(c.flag.due)})` : ""}`;
    case "reassign-item": return `To ${values.to ?? "—"}`;
    case "chase-response": return `Emails ${person(values.to) || "the assignee"} — “${values.subject ?? ""}”`;
    case "extend-response": return `Response due ${values.until ?? "—"}${c.flag.due ? ` (was ${fmtDate(c.flag.due)})` : ""}`;
    case "record-response": return `Closed — ${values.outcome ?? ""}`;
    default: return "";
  }
}

/** The taken actions as a phrase, for an Assistant-drafted message. */
function takenPhrase(taken: { actionId: string; values: Record<string, string> }[], c: GateContext): string {
  const bits = taken.map(({ actionId, values }) => {
    switch (actionId) {
      case "send-budget-inquiry": return `sent ${c.matter.firm} a budget inquiry (reply due ${values.sla === "10 business days" ? "15 Oct" : "8 Oct"})`;
      case "revise-budget": return `revised the budget to ${money(parseMoney(values.amount) ?? c.matter.budget)}`;
      case "approve-variance": return `approved ${money(parseMoney(values.amount) ?? 0)} above budget`;
      case "escalate": return `escalated ${c.inquiry?.id} to ${short(values.to)}`;
      case "extend-sla": return `moved the reply date on ${c.inquiry?.id} to ${short(values.until)}`;
      case "close-inquiry": return `closed ${c.inquiry?.id} (${(values.outcome ?? "").toLowerCase()})`;
      case "complete-item": return `marked “${c.flag.subject.label}” complete`;
      case "reschedule-item": return `moved “${c.flag.subject.label}” to ${values.until}`;
      case "reassign-item": return `reassigned “${c.flag.subject.label}” to ${values.to}`;
      case "chase-response": return `sent ${(c.flag.assignee ?? "").split(" (")[0]} a reminder`;
      case "extend-response": return `moved the response date on “${c.flag.subject.label}” to ${values.until}`;
      case "record-response": return `closed “${c.flag.subject.label}” (${(values.outcome ?? "").toLowerCase()})`;
      default: return "";
    }
  }).filter(Boolean);
  if (!bits.length) return "I'm not taking any action on it for now.";
  return `I have ${bits.length === 1 ? bits[0] : `${bits.slice(0, -1).join(", ")} and ${bits[bits.length - 1]}`}.`;
}

/** Assistant drafts for a Next-steps card, written from what the earlier steps decided. */
export function followOnDefaults(id: string, c: GateContext, policy: Policy, taken: { actionId: string; values: Record<string, string> }[]): Record<string, string> {
  const contact = CONTACTS[c.matter.id];
  const attorney = c.matter.attributes.find((a) => a.label === "Responsible attorney")?.value ?? "J. Whitfield";
  const firm = c.matter.firm.replace(/ LLP$/, "");
  const item = c.flag.due ? c.flag.subject.label : null; // Do-lane: write the follow-on about the task, not the rule
  switch (id) {
    case "add-todo":
      return {
        title: item ? `Follow up: ${item}`
          : taken.some((t) => t.actionId === "send-budget-inquiry") ? `Check ${firm}'s revised estimate is in`
          : c.inquiry ? `Follow up with ${contact?.name ?? firm} on ${c.inquiry.id}` : `Follow up: ${policy.shortName.toLowerCase()} on ${c.matter.name}`,
        assignee: "Maria Reyes (me)", due: "8 Oct",
      };
    case "send-email":
      return {
        to: `${attorney} <${attorney.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "")}@client.example>`,
        subject: `${c.matter.number} · ${c.matter.name} — ${policy.shortName}`,
        body: `${attorney},\n\nFor your information, on ${c.matter.name}: ${plainSentence(c.flag)}\n\n${takenPhrase(taken, c)}\n\nMaria`,
      };
    case "create-event":
      return {
        title: item ? `Check-in — ${item}` : c.inquiry ? `Call with ${firm} about ${c.inquiry.id}` : `Budget check-in — ${c.matter.name}`,
        date: "8 Oct, 10:00", attendees: [attorney, contact?.name].filter(Boolean).join(", "),
      };
    case "assign-work":
      return { assignee: "J. Ortiz", description: item ? `Pick up the remaining work on “${item}” for ${c.matter.name}.` : `Reconcile the ${c.matter.name} budget with today's decision and the latest invoices.` };
    default:
      return {};
  }
}

/** One line describing a Next-steps item, for the Confirm step and the Decision Record. */
export function followOnSummary(id: string, v: Record<string, string>): string {
  switch (id) {
    case "add-todo": return `“${v.title}” · ${short(v.assignee).replace(" (me)", "")} · due ${v.due}`;
    case "send-email":
    case "reply": return `To ${person(v.to)} — “${v.subject}”`;
    case "create-event": return `“${v.title}” · ${v.date}`;
    case "assign-work": return `${v.assignee} — ${(v.description ?? "").slice(0, 70)}${(v.description ?? "").length > 70 ? "…" : ""}`;
    default: return "";
  }
}

/**
 * §0.3 made mechanical: every piece of the sentence is either tied to a clause or is pure
 * connective. Anything else is a claim the predicate never tested.
 */
export function unmappedClaims(f: Flag): string[] {
  const connective = /^[\s,.;:·]*(and|but)?[\s,.;:·]*$/i;
  return f.sentence.filter((seg) => !seg.clause && !connective.test(seg.text)).map((seg) => seg.text.trim());
}

// ── Email Review ─────────────────────────────────────────────────────────────────────

/** What has to be done with an email: confirm a strong match, choose between close ones, or find the record. */
export function emailWorkOf(e: InboundEmail): "confirm" | "choose" | "find" {
  const records = e.candidates.filter((c) => c.kind !== "Contact").sort((a, b) => b.confidence - a.confidence);
  if (records.length > 1 && records[1].confidence >= 0.75) return "choose";
  if (records[0] && records[0].confidence >= 0.85) return "confirm";
  return "find";
}

/** Fields a rule's wording may mention: what its clauses read, plus the subject's own identity (§0.3, made mechanical). */
export function readableTokens(clauses: { reads: string[] }[]): string[] {
  return [...new Set(["matter.name", "matter.number", ...clauses.flatMap((c) => c.reads)])];
}

/** Tokens in a template that the condition never reads — each one a claim the rule can't back. */
export function unreadTokens(template: string, clauses: { reads: string[] }[]): string[] {
  const ok = readableTokens(clauses).concat(["rule.threshold"]);
  return [...template.matchAll(/\{([a-z]+\.[a-z]+)\}/gi)].map((m) => m[1]).filter((t) => !ok.includes(t));
}
