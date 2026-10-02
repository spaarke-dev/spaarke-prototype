import * as React from "react";
import type {
  DecisionKind, DecisionRecord, DecisionSurface, Flag, FlagStatus, GroupBy, Inquiry, Matter,
  Policy, StagedDecision, Suppression,
} from "./types";
import * as seed from "./mockData";
import { ACTIONS, ME } from "./mockData";
import { addDays, addMinutes, fmtDate, money, parseMoney } from "./format";
import { fill, groupFlags, plainSentence, policyOf, rankOpen, suppressionOf, workTypeOf } from "./derive";

export type WorkspaceTab = "worklist" | "record" | "policies";
export type ContextTab = "overview" | "links" | "flags" | "decisions";

export type Layout = "v2" | "v1";

/** Review mode (v2): one issue at a time. flagId null = everything decided. */
export interface Review {
  flagId: string | null;
  actionId?: string;
  recorded?: { drId: string; matterId: string; text: string };
}

/** The order review walks: worklist rank, a matter's issues kept together, narrowed by the view filter. */
export function reviewOrder(s: Pick<State, "flags" | "matters"> & { filter?: string | null }): string[] {
  const ranked = rankOpen(s.flags, s.matters).filter((f) => !s.filter || workTypeOf(f) === s.filter);
  return groupFlags(ranked, "matter", s.matters).flatMap((g) => g.flags.map((f) => f.id));
}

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
  seq: { dr: number; inq: number; sig: number; br: number; stage: number };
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
}

type UiPatch = Partial<Pick<State,
  "surface" | "narrative" | "groupBy" | "workspaceTab" | "contextTab" | "assistantCollapsed" | "contextCollapsed" | "reviewOpen" | "layout" | "kitOpen" | "filter">>;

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
  | { type: "review-open"; flagId?: string; actionId?: string }
  | { type: "review-move"; dir: 1 | -1 }
  | { type: "review-close" }
  | { type: "reset" };

// ── persistence of per-viewer prefs (conveniences only) ──────────────────────────────

const PREFS_KEY = "spaarke-console-proto-prefs";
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
    seq: { dr: 107, inq: 42, sig: 20951, br: 41, stage: 1 },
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
    layout: prefs.layout ?? "v2",
    review: null,
    kitOpen: false,
    filter: null,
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

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "select-matter":
      return { ...s, selectedMatterId: a.matterId, contextTab: a.tab ?? s.contextTab, highlight: a.highlight ?? s.highlight,
        contextCollapsed: false, active: s.active?.container === "panel" ? null : s.active };

    case "set":
      return { ...s, ...a.patch, review: a.patch.layout === "v1" ? null : s.review };

    case "review-open": {
      // Opening a specific issue outside the current filter drops the filter, so review can't strand you.
      if (a.flagId && s.filter) {
        const f = s.flags.find((x) => x.id === a.flagId);
        if (f && workTypeOf(f) !== s.filter) s = { ...s, filter: null };
      }
      const order = reviewOrder(s);
      const flagId = a.flagId ?? order[0] ?? null;
      const flag = flagId ? s.flags.find((f) => f.id === flagId) : undefined;
      return { ...s, workspaceTab: "worklist", review: { flagId, actionId: a.actionId }, active: null,
        selectedMatterId: flag?.matterId ?? s.selectedMatterId, contextTab: "overview" };
    }

    case "review-move": {
      if (!s.review?.flagId) return s;
      const order = reviewOrder(s);
      const i = order.indexOf(s.review.flagId);
      const next = order[(i + a.dir + order.length) % order.length];
      const flag = s.flags.find((f) => f.id === next)!;
      return { ...s, review: { flagId: next }, selectedMatterId: flag.matterId };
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
      const policy = policyOf(s.policies, flag.policyCode);
      const inquiry = flag.subject.kind === "Inquiry" ? s.inquiries.find((i) => i.id === flag.subject.id) : undefined;
      const at = addMinutes(s.clock, 3);
      const drId = nextDecisionId(s);
      const seq = { ...s.seq, dr: s.seq.dr + 1 };
      const ctx = { flag, matter, inquiry, nextInquiryId: nextInquiryId(s), values: a.values };
      let { matters, inquiries, suppressions } = s;
      let outcome = "";
      let kind: DecisionKind = "Authorized";
      let reason: string | undefined;
      const resolves = a.actionId === "dismiss" ? [flag.id] : [flag.id, ...a.alsoResolves];

      switch (a.actionId) {
        case "send-budget-inquiry": {
          const id = nextInquiryId(s); seq.inq++;
          const due = a.values.sla === "10 business days" ? "2026-10-15T17:00:00" : "2026-10-08T17:00:00";
          const toName = (a.values.to || "").split("<")[0].trim() || "counsel";
          inquiries = [...inquiries, { id, matterId: matter.id, to: toName, firm: matter.firm, subject: a.values.subject, sentAt: at, dueAt: due, status: "Awaiting reply" }];
          matters = updateMatter(matters, matter.id, (m) => ({ ...m, links: [
            { id, kind: "Inquiry", title: `${id} · ${a.values.subject}`, meta: `Sent ${fmtDate(at)} · reply due ${fmtDate(due)}`, linkedBy: `Created by decision ${drId}` }, ...m.links] }));
          outcome = `${id} created · email sent to ${toName} · SLA due ${fmtDate(due)}`;
          break;
        }
        case "revise-budget": {
          const amt = parseMoney(a.values.amount) ?? matter.budget;
          const brId = `BR-${pad(seq.br)}`; seq.br++;
          matters = updateMatter(matters, matter.id, (m) => ({ ...setBudget(m, amt, at), links: [
            { id: brId, kind: "Budget revision", title: `${money(m.budget)} → ${money(amt)}`, meta: `${fmtDate(at)} · ${ME.short} · “${a.values.reason}”`, linkedBy: `Recorded through the gate — decision ${drId}` }, ...m.links] }));
          outcome = `Budget revised ${money(matter.budget)} → ${money(amt)} (${brId})`;
          break;
        }
        case "approve-variance":
          outcome = `Variance of ${money(parseMoney(a.values.amount) ?? 0)} approved · budget unchanged`;
          break;
        case "escalate":
          inquiries = inquiries.map((i) => (i.id === inquiry?.id ? { ...i, status: "Escalated" } : i));
          outcome = `${inquiry?.id} escalated to ${a.values.to.split(" (")[0]} · SLA clock still running`;
          break;
        case "extend-sla": {
          const label = a.values.until.split(" (")[0];
          const due = label.startsWith("6") ? "2026-10-06T17:00:00" : label.startsWith("8") ? "2026-10-08T17:00:00" : "2026-10-15T17:00:00";
          inquiries = inquiries.map((i) => (i.id === inquiry?.id ? { ...i, dueAt: due } : i));
          outcome = `${inquiry?.id} SLA extended to ${label}`;
          break;
        }
        case "close-inquiry":
          inquiries = inquiries.map((i) => (i.id === inquiry?.id ? { ...i, status: "Closed", outcome: a.values.outcome } : i));
          outcome = `${inquiry?.id} closed · typed outcome: ${a.values.outcome}`;
          break;
        case "dismiss": {
          kind = "Dismissed";
          reason = a.values.reason + (a.values.note ? ` — ${a.values.note}` : "");
          if (a.values.reason.startsWith("Wrong matter")) {
            outcome = "Flag closed · sent to Resolution review · not counted toward suppression";
            break;
          }
          const prior = suppressionOf(suppressions, matter.id, policy.code);
          const count = (prior?.dismissals ?? 0) + 1;
          const permanent = count >= policy.suppression.maxDismissals;
          const until = addDays(at, policy.suppression.windowDays);
          const next: Suppression = {
            matterId: matter.id, policyCode: policy.code, dismissals: count, until, permanent,
            wouldFireNow: permanent ? `${plainSentence(flag)} — the rule would fire today.` : undefined,
            reasons: [...(prior?.reasons ?? []), a.values.reason],
          };
          suppressions = [...suppressions.filter((x) => x !== prior), next];
          outcome = permanent
            ? `Flag closed · ${ordinal(count)} dismissal — matter suppressed for this rule`
            : `Flag closed · suppression window ${policy.suppression.windowDays} days, until ${fmtDate(until)} (${count} of ${policy.suppression.maxDismissals})`;
          break;
        }
      }

      const status: FlagStatus = kind === "Dismissed" ? "Dismissed" : "Acted";
      const closing = s.flags.filter((f) => resolves.includes(f.id));
      const flags = s.flags.map((f) => (resolves.includes(f.id)
        ? { ...f, status, closedAt: at, closedBy: ME.name, closedNote: kind === "Dismissed" ? `${reason}. ${outcome}` : outcome, decisionId: drId }
        : f));
      const policies = s.policies.map((p) => {
        const n = closing.filter((f) => f.policyCode === p.code).length;
        if (!n) return p;
        return status === "Acted" ? { ...p, acted: p.acted + n } : { ...p, dismissed: p.dismissed + n };
      });
      const record: DecisionRecord = {
        id: drId, at, matterId: matter.id, flagIds: resolves, kind,
        proposed: kind === "Dismissed" ? "Dismiss flag" : fill(action.verbPhrase, ctx),
        because: plainSentence(flag),
        policyCode: flag.policyCode, policyVersion: flag.policyVersion,
        gate: action.gate, decidedBy: ME.name, role: ME.role,
        outcome, reason, actionRef: kind === "Dismissed" ? null : action.id,
        factSnapshot: flag.evidence.map((e) =>
          e.tier === "Gap" ? `GAP — ${e.text}` : e.confidence !== undefined ? `${e.text} (confidence ${e.confidence})` : e.text),
      };
      // Review mode: move to the next open issue in review order, after the current one.
      let review = s.review;
      if (review && review.flagId && resolves.includes(review.flagId)) {
        const prev = reviewOrder(s);
        const i = prev.indexOf(review.flagId);
        const stillOpen = new Set(flags.filter((f) => f.status === "Open").map((f) => f.id));
        const next = [...prev.slice(i + 1), ...prev.slice(0, i)].find((id) => stillOpen.has(id)) ?? null;
        const nextFlag = next ? flags.find((f) => f.id === next) : undefined;
        review = { flagId: next, recorded: { drId, matterId: matter.id, text: `${matter.name} — ${kind === "Dismissed" ? "dismissed" : action.label.toLowerCase()}` } };
        if (nextFlag) s = { ...s, selectedMatterId: nextFlag.matterId };
      }
      return {
        ...s, flags, matters, inquiries, suppressions, policies, seq, clock: at, review,
        decisions: [record, ...s.decisions],
        active: null,
        staged: s.staged.filter((x) => x.key !== a.stagedKey && !resolves.includes(x.flagId)),
        expanded: s.expanded.filter((id) => !resolves.includes(id)),
        highlight: drId,
        reviewOpen: s.reviewOpen && s.staged.filter((x) => x.key !== a.stagedKey && !resolves.includes(x.flagId)).length > 0,
      };
    }

    case "reject": {
      const action = ACTIONS[a.actionId];
      const flag = s.flags.find((f) => f.id === a.flagId)!;
      const matter = s.matters.find((m) => m.id === flag.matterId)!;
      const at = addMinutes(s.clock, 2);
      const drId = nextDecisionId(s);
      const record: DecisionRecord = {
        id: drId, at, matterId: matter.id, flagIds: [], kind: "Rejected",
        proposed: fill(action.verbPhrase, { flag, matter, nextInquiryId: nextInquiryId(s), values: {} }),
        because: plainSentence(flag), policyCode: flag.policyCode, policyVersion: flag.policyVersion,
        gate: action.gate, decidedBy: ME.name, role: ME.role,
        outcome: "Rejected at gate — nothing executed · flag stays open", reason: a.reason, actionRef: action.id,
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
        review: s.review?.flagId === target.id ? { flagId: reviewOrder({ flags, matters, filter: s.filter })[0] ?? null } : s.review };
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
        review: s.review?.flagId === target.id ? { flagId: reviewOrder({ flags, matters, filter: s.filter })[0] ?? null } : s.review };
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
        id: drId, at, matterId: a.matterId, flagIds: [sigId], kind: "Authorized",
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
