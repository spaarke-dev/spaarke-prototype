// Deterministic derivations. Membership and rank live here — never in the Assistant.
import type {
  ActionDef, DecisionSurface, Flag, GroupBy, Inquiry, Matter, Policy, Severity, Suppression,
} from "./types";
import { fmtDate, money } from "./format";
import { ACTIONS } from "./mockData";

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
  return action.params.every((p) => {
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

/**
 * §0.3 made mechanical: every piece of the sentence is either tied to a clause or is pure
 * connective. Anything else is a claim the predicate never tested.
 */
export function unmappedClaims(f: Flag): string[] {
  const connective = /^[\s,.;:·]*(and|but)?[\s,.;:·]*$/i;
  return f.sentence.filter((seg) => !seg.clause && !connective.test(seg.text)).map((seg) => seg.text.trim());
}
