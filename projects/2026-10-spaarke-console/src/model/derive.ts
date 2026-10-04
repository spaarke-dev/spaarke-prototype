// Deterministic derivations. Membership and rank live here — never in the Assistant.
import type {
  ActionDef, DecisionSurface, Flag, GroupBy, Inquiry, Matter, ParamDef, Policy, Severity, Suppression,
} from "./types";
import { fmtDate, money, parseMoney } from "./format";
import { ACTIONS, NEXT_STEPS } from "./mockData";

const SEV_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

/** Rank: severity (high → low), then first raised (oldest first), then matter number. */
export function rankOpen(flags: Flag[], matters: Matter[]): Flag[] {
  const num = (id: string) => matters.find((m) => m.id === id)?.number ?? "";
  return flags
    .filter((f) => f.status === "Open")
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

/** What has to be done: the work type of the rule's recommended (first) action. */
export function workTypeOf(f: Flag): string | undefined {
  return ACTIONS[f.actionIds[0]]?.workType;
}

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
    actions: f.actionIds.filter((a) => a !== "dismiss"),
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
  switch (id) {
    case "add-todo":
      return {
        title: taken.some((t) => t.actionId === "send-budget-inquiry") ? `Check ${firm}'s revised estimate is in`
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
        title: c.inquiry ? `Call with ${firm} about ${c.inquiry.id}` : `Budget check-in — ${c.matter.name}`,
        date: "8 Oct, 10:00", attendees: [attorney, contact?.name].filter(Boolean).join(", "),
      };
    case "assign-work":
      return { assignee: "J. Ortiz", description: `Reconcile the ${c.matter.name} budget with today's decision and the latest invoices.` };
    default:
      return {};
  }
}

/** One line describing a Next-steps item, for the Confirm step and the Decision Record. */
export function followOnSummary(id: string, v: Record<string, string>): string {
  switch (id) {
    case "add-todo": return `“${v.title}” · ${short(v.assignee).replace(" (me)", "")} · due ${v.due}`;
    case "send-email": return `To ${person(v.to)} — “${v.subject}”`;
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
