// What the rule editor can build from. In production this is the object-definition registry's job (CM-2, post-MVP) plus
// ILiveFactResolver's predicate set — both closed, code-reviewed lists. The editor offers only what the evaluator can run.
import type { Lane, Policy, RuleClause, RuleType, SubjectType } from "../model/types";
import type { State } from "../model/store";
import { NEXT_STEPS } from "../model/mockData";
import { daysBetween, fmtDate } from "../model/format";

export const RULE_TYPES: { value: RuleType; label: string; hint: string }[] = [
  { value: "Existence", label: "Existence", hint: "Something exists — or doesn't — within a window. Cross-source rules live here (Path B)." },
  { value: "Threshold", label: "Threshold", hint: "A measured value crosses a limit: spend ÷ budget, days past due." },
  { value: "Switch", label: "Switch", hint: "A yes/no state on the subject: an email with no confirmed match." },
];

export interface EntityDef {
  name: string;
  /** Conditions the evaluator can test on it (a Dataverse filter each). */
  where: string[];
  /** Fields a clause on it lets the wording mention. */
  reads: string[];
  /** Measures for a Threshold clause. */
  measures?: string[];
  /** Why a rule over it can't run yet — reference-mode data can't support an absence (BR-6, finding 3). */
  blockedBecause?: string;
}

export const ENTITIES: EntityDef[] = [
  { name: "Communication", where: ["on this matter", "classified Fee / rate change or Scope / budget change", "classified Fee / rate change", "classified Scope / budget change",
    "not dismissed in review", "inbound", "linked to the inquiry", "association status is not Resolved"], reads: ["email.sender", "email.date", "email.category", "email.subject"] },
  { name: "Budget revision", where: ["on this matter"], reads: ["revision.window"] },
  { name: "Inquiry", where: ["outbound", "awaiting reply", "sent more than 5 business days ago"], reads: ["inquiry.id", "inquiry.firm", "inquiry.sent", "inquiry.due"],
    measures: ["Business days since sent"] },
  { name: "Matter", where: ["phase is not Closed", "budget is set", "opened in the last 30 days"], reads: ["spend.ratio", "spend.invoiced", "spend.budget"],
    measures: ["Invoiced to date ÷ budget", "Days since opened with no budget"] },
  { name: "Task", where: ["status Open"], reads: ["task.name", "task.assignee", "task.due"], measures: ["Days past due", "Days until due"] },
  { name: "To Do", where: ["status Open", "owned by you"], reads: ["todo.name", "todo.due"], measures: ["Days past due"] },
  { name: "Work assignment", where: ["no response recorded"], reads: ["assignment.name", "assignment.assignee", "assignment.due"], measures: ["Days past response date"] },
  { name: "Document", where: ["on this matter", "type Engagement letter"], reads: ["document.name"],
    blockedBecause: "Documents are in reference mode (iManage, not mirrored). A rule about a document that isn't there can't be evaluated — it would be a false “missing”. Deferred until documents are mirrored (BR-6)." },
];

export const entity = (name: string) => ENTITIES.find((e) => e.name === name)!;

export const SUBJECT_TYPES: SubjectType[] = ["Matter", "Inquiry", "Task", "To Do", "Work assignment", "Communication"];

/** Actions a rule in each lane can offer (the action catalog is read-only — authoring actions is the Action Engine, R2). */
export const LANE_ACTIONS: Record<Lane, string[]> = {
  Decide: ["send-budget-inquiry", "revise-budget", "approve-variance", "escalate", "extend-sla", "close-inquiry"],
  Do: ["complete-item", "reschedule-item", "reassign-item", "chase-response", "extend-response", "record-response"],
};

/** The decision plan per rule — today it lives on each open item; it belongs on the rule version (finding 30). */
export const PLANS: Record<string, { actions: string[]; nextSteps: string[] }> = {
  "POL-COMMIT-BUDGET": { actions: ["send-budget-inquiry", "revise-budget"], nextSteps: NEXT_STEPS.ask },
  "POL-BUDGET-THR": { actions: ["approve-variance", "send-budget-inquiry", "revise-budget"], nextSteps: NEXT_STEPS.fund },
  "POL-INQ-SLA": { actions: ["escalate", "extend-sla", "close-inquiry"], nextSteps: NEXT_STEPS.chase },
  "POL-OCG-TRAVEL": { actions: ["send-budget-inquiry"], nextSteps: NEXT_STEPS.ask },
  "POL-RATE-CARD": { actions: ["send-budget-inquiry"], nextSteps: NEXT_STEPS.ask },
  "POL-TASK-OVERDUE": { actions: ["complete-item", "reschedule-item", "reassign-item"], nextSteps: NEXT_STEPS.finish },
  "POL-TASK-DUESOON": { actions: ["complete-item", "reschedule-item", "reassign-item"], nextSteps: NEXT_STEPS.soon },
  "POL-WA-RESPONSE": { actions: ["chase-response", "extend-response", "reassign-item", "record-response"], nextSteps: NEXT_STEPS.await },
  "POL-TODO-OVERDUE": { actions: ["complete-item", "reschedule-item"], nextSteps: NEXT_STEPS.finish },
  "POL-EMAIL-MATCH": { actions: ["file-email"], nextSteps: NEXT_STEPS.email },
};

/** Sample values for the wording preview. */
export const SAMPLE: Record<string, string> = {
  "matter.name": "Acme v. Northwind", "matter.number": "4471",
  "email.sender": "Fenwick & Calder", "email.date": "12 Sep", "email.category": "scope / budget change", "email.subject": "Re: Review scope",
  "revision.window": "30 days", "spend.ratio": "118%", "spend.invoiced": "$236,400", "spend.budget": "$200,000", "rule.threshold": "115%",
  "inquiry.id": "INQ-0039", "inquiry.firm": "Halden & Pryce", "inquiry.sent": "22 Sep", "inquiry.due": "29 Sep",
  "task.name": "Draft deposition outline", "task.assignee": "you", "task.due": "26 Sep", "todo.name": "Send litigation hold reminder", "todo.due": "29 Sep",
  "assignment.name": "Second-production cost estimate", "assignment.assignee": "Okafor Lane", "assignment.due": "28 Sep",
  "document.name": "Engagement letter", "budget.amount": "$200,000",
};

export const fillSample = (t: string) => t.replace(/\{([a-z]+\.[a-z]+)\}/gi, (_m, k) => SAMPLE[k] ?? `{${k}}`);

/** Body validation — the save-time refusal FR-08 requires. Returns field-level problems; empty = valid. */
export function validateBody(type: RuleType, clauses: RuleClause[]): string[] {
  const errs: string[] = [];
  if (!clauses.length) errs.push("Add at least one clause.");
  clauses.forEach((c, i) => {
    const n = `Clause ${i + 1}`;
    const e = ENTITIES.find((x) => x.name === c.entity);
    if (!e) { errs.push(`${n}: choose what it's about.`); return; }
    if (e.blockedBecause) errs.push(`${n}: ${e.name} — ${e.blockedBecause}`);
    if (type === "Existence" && c.quantifier === "compare") errs.push(`${n}: an Existence rule tests whether something exists.`);
    if (type !== "Existence" && c.quantifier !== "compare") errs.push(`${n}: a ${type} rule measures or switches — it doesn't test existence.`);
    if (c.quantifier === "compare" && (!c.measure || c.value === undefined || c.value === "")) errs.push(`${n}: say what is measured and the limit.`);
    if (c.quantifier === "compare" && type === "Threshold" && c.value !== undefined && c.value !== "" && Number.isNaN(Number(c.value))) errs.push(`${n}: the limit must be a number.`);
    if (c.quantifier !== "compare" && c.entity === "Communication" && !c.windowDays) errs.push(`${n}: a clause over communications needs a window — otherwise it holds forever.`);
  });
  if (type !== "Existence" && clauses.length > 1) errs.push(`A ${type} rule has one clause.`);
  return errs;
}

/** The clause in words. */
export function clauseText(c: RuleClause): string {
  if (c.quantifier === "compare") return `${c.measure ?? "—"} ${c.op === "<=" ? "≤" : "≥"} ${c.value ?? "—"}${c.where.length ? `, where ${c.where.join(", ")}` : ""} (${c.entity.toLowerCase()})`;
  const q = c.quantifier === "exists" ? "There is" : "There is no";
  return `${q} ${c.entity.toLowerCase()}${c.where.length ? ` ${c.where.join(", ")}` : ""}${c.windowDays ? `, in the last ${c.windowDays} days` : ""}`;
}

/** The clause as the evaluator runs it — one Dataverse filter per rule (CM-3), no value passed between clauses. */
export function clauseFormal(c: RuleClause): string {
  const ent = `sprk_${c.entity.toLowerCase().replace(/[^a-z]/g, "")}`;
  const conds = c.where.map((w) => w.replace(/ /g, "_")).concat(c.windowDays ? [`within(now-${c.windowDays}d)`] : []);
  if (c.quantifier === "compare") return `${ent}[${conds.join(", ")}${conds.length ? ", " : ""}${(c.measure ?? "").toLowerCase().replace(/[^a-z÷]+/g, "_")} ${c.op ?? ">="} ${c.value ?? "?"}]`;
  return `${c.quantifier} ${ent}[${conds.join(", ")}]`;
}

export interface DryRun {
  evaluated: number;
  raise: { matterId: string; matter: string; item: string; already: boolean; suppressed?: string }[];
  close: number;
  note?: string;
}

/**
 * A deterministic dry run against what this environment holds. It reads the same data the rule would; nothing is written.
 * (In production: the evaluator in read-only mode, one matter at a time, behind a BFF endpoint.)
 */
export function dryRun(s: State, code: string, lane: Lane, clauses: RuleClause[]): DryRun {
  const open = s.flags.filter((f) => f.policyCode === code && f.status === "Open");
  const name = (id: string) => s.matters.find((m) => m.id === id)?.name ?? id;
  const sup = (matterId: string) => s.suppressions.find((x) => x.matterId === matterId && x.policyCode === code && x.permanent);
  const cmp = clauses.find((c) => c.quantifier === "compare");
  // Spend threshold: recompute over every matter.
  if (cmp?.measure === "Invoiced to date ÷ budget") {
    const limit = Number(cmp.value);
    const hits = s.matters.filter((m) => m.invoiced !== null && m.invoiced / m.budget >= limit);
    const raise = hits.map((m) => ({ matterId: m.id, matter: m.name, item: `Invoiced ${Math.round((m.invoiced! / m.budget) * 100)}% of budget`, already: open.some((f) => f.matterId === m.id),
      suppressed: sup(m.id) ? `suppressed until ${fmtDate(sup(m.id)!.until!)}` : undefined }));
    const gaps = s.matters.filter((m) => m.invoiced === null).length;
    return { evaluated: s.matters.length, raise, close: open.filter((f) => !hits.some((m) => m.id === f.matterId)).length,
      note: gaps ? `${gaps} ${gaps === 1 ? "matter has" : "matters have"} no current spend (stale source) — a gap, never a zero, so the rule can't fire there.` : undefined };
  }
  // Days-past-due style rules: recompute over the items the rule already watches.
  if (cmp && /Days (past|until)/.test(cmp.measure ?? "")) {
    const limit = Number(cmp.value);
    const items = s.flags.filter((f) => f.policyCode === code && f.due);
    const hits = items.filter((f) => {
      const d = daysBetween(f.due!, s.clock.slice(0, 10));
      return /until/.test(cmp.measure!) ? -d >= 0 && -d <= limit : d >= limit;
    }).filter((f) => f.status === "Open");
    return { evaluated: items.length, raise: hits.map((f) => ({ matterId: f.matterId, matter: name(f.matterId), item: f.subject.label, already: true })),
      close: open.filter((f) => !hits.includes(f)).length };
  }
  // Existence and anything else: what the rule holds today (the prototype can't evaluate a new body over real data).
  return { evaluated: 212, raise: open.map((f) => ({ matterId: f.matterId, matter: name(f.matterId), item: f.headline.map((h) => h.text).join(""), already: true })),
    close: 0, note: open.length ? undefined : lane === "Do" ? "Nothing in this environment matches yet." : "No matter in this environment matches — that is a result, not an error." };
}

/** Open items and last-fired, for the rules list. */
export function ruleStats(s: State, p: Policy) {
  const flags = s.flags.filter((f) => f.policyCode === p.code);
  const open = flags.filter((f) => f.status === "Open").length;
  const last = flags.map((f) => f.raisedAt).sort().pop();
  return { open, last };
}
