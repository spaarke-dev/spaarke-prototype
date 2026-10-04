// Scripted Assistant answers. The rule they all follow: the Assistant explains, drafts and
// proposes — it never selects, orders or decides. "Why not" answers quote the evaluation
// log, not the model's judgment.
import type { ContextTab, State } from "../model/store";
import { policyOf, rankOpen } from "../model/derive";
import { countWord, fmtDate, fmtTime, plural } from "../model/format";
import { buildBriefing } from "../workspace/narrative";

export interface Cite { label: string; matterId: string; tab?: ContextTab; highlight?: string }
export type Block =
  | { kind: "text"; text: string }
  | { kind: "cites"; items: Cite[] }
  | { kind: "trace"; title: string; lines: { ok: boolean | null; text: string }[]; foot?: string }
  | { kind: "proposals"; items: { flagId: string; actionId: string; note: string }[]; stageAll?: boolean }
  | { kind: "records"; ids: string[] }
  | { kind: "note"; text: string };

function findMatter(text: string, s: State) {
  const t = text.toLowerCase();
  return s.matters.find((m) => t.includes(m.number) || t.includes(m.name.toLowerCase()) || t.includes(m.name.split(" ")[0].toLowerCase()));
}

function brief(s: State): Block[] {
  const b = buildBriefing(s);
  const open = rankOpen(s.flags, s.matters);
  const ids = [...new Set(open.map((f) => f.matterId))];
  return [
    { kind: "text", text: `${b.lead} ${b.shape}` },
    ...(b.gaps ? [{ kind: "text" as const, text: b.gaps }] : []),
    { kind: "cites", items: ids.map((id) => { const m = s.matters.find((x) => x.id === id)!; return { label: `${m.number} · ${m.name}`, matterId: id }; }) },
    { kind: "note", text: `I summarized ${countWord(open.length, true)} open ${plural(open.length, "flag")}. The rules chose them and their order; I don't.` },
  ];
}

function whyFlagged(s: State, matterId: string): Block[] {
  const m = s.matters.find((x) => x.id === matterId)!;
  const open = s.flags.filter((f) => f.matterId === matterId && f.status === "Open");
  if (!open.length) {
    const last = s.decisions.find((d) => d.matterId === matterId);
    return [
      { kind: "text", text: `${m.name} has no open flags right now.` },
      ...(last ? [{ kind: "cites" as const, items: [{ label: `Last decision ${last.id}`, matterId, tab: "decisions" as const, highlight: last.id }] }] : []),
    ];
  }
  const blocks: Block[] = [{ kind: "text", text: `${m.name} has ${countWord(open.length, true)} open ${plural(open.length, "flag")}. Each fired because every clause of its rule held at the last evaluation:` }];
  for (const f of open) {
    const p = policyOf(s.policies, f.policyCode);
    const untested = f.evidence.filter((e) => !e.tests);
    blocks.push({
      kind: "trace",
      title: `${p.code} v${f.policyVersion} — “${p.name}”`,
      lines: f.clauses.map((c) => {
        const w = f.evidence.find((e) => e.id === c.witnessEvidenceId);
        return { ok: true, text: `${c.plain} — ${w?.tier}: ${w?.text}${w?.confidence !== undefined ? ` (confidence ${w.confidence})` : ""}` };
      }),
      foot: untested.length
        ? `Also shown, but not tested: ${untested.map((e) => e.text).join(" ")} This rule makes no comparison with ${untested.length === 1 ? "it" : "them"}.`
        : undefined,
    });
  }
  blocks.push({ kind: "note", text: "The sentence on each row claims only these clauses. Everything else on the row is evidence, not a conclusion." });
  return blocks;
}

function whyNot(s: State, matterId: string): Block[] {
  const m = s.matters.find((x) => x.id === matterId)!;
  const open = s.flags.filter((f) => f.matterId === matterId && f.status === "Open");
  if (open.length) {
    return [{ kind: "text", text: `${m.name} is on your list — ${countWord(open.length, true)} open ${plural(open.length, "flag")}.` }, { kind: "cites", items: [{ label: `${m.number} · ${m.name}`, matterId }] }];
  }
  const run = `${fmtDate(s.run.at)} ${fmtTime(s.run.at)}, run ${s.run.id}`;
  if (matterId === "m4460") {
    return [
      { kind: "text", text: `${m.name} was evaluated by all three rules in force and none fired. From the evaluation log (${run}):` },
      { kind: "trace", title: "POL-COMMIT-BUDGET v2 — did not fire", lines: [
        { ok: true, text: "Clause 1 held — Marsh Okoye's email of 22 Sep was classified Fee / rate change (0.86)." },
        { ok: false, text: "Clause 2 failed — budget revision BR-0031 was recorded on 24 Sep by J. Ortiz ($110,000 → $140,000)." },
      ], foot: "All clauses must hold, so the rule did not fire. The revision is the reason this matter is not on your list." },
      { kind: "trace", title: "POL-BUDGET-THR v2 — did not fire", lines: [{ ok: false, text: "Invoiced $97,600 ÷ budget $140,000 = 70%, below 115%." }] },
      { kind: "trace", title: "POL-INQ-SLA v1 — not applicable", lines: [{ ok: null, text: "No inquiries on this matter." }] },
      { kind: "cites", items: [{ label: `${m.number} · ${m.name}`, matterId, tab: "links" }] },
      { kind: "note", text: "This answer is quoted from the evaluation log, not from my judgment." },
    ];
  }
  if (matterId === "m4388") {
    return [
      { kind: "text", text: `${m.name} would be on your list, but it is suppressed. From the evaluation log (${run}):` },
      { kind: "trace", title: "POL-BUDGET-THR v2 — true, suppressed", lines: [
        { ok: true, text: "Invoiced $73,200 ÷ budget $60,000 = 122%, at or above 115%." },
        { ok: false, text: "Suppressed after 3 dismissals (DR-0101, DR-0102, DR-0104), each “Already approved offline”." },
      ], foot: "It is listed under “Not raised because of dismissals” at the bottom of the worklist, where you can lift the suppression." },
      { kind: "cites", items: [{ label: `${m.number} · decisions`, matterId, tab: "decisions" }] },
    ];
  }
  const cleared = s.flags.find((f) => f.matterId === matterId && f.status === "ConditionCleared");
  if (cleared) {
    return [
      { kind: "text", text: `${m.name} had a flag that cleared on its own:` },
      { kind: "trace", title: `${cleared.policyCode} v${cleared.policyVersion} — condition cleared`, lines: [{ ok: false, text: cleared.closedNote ?? "The predicate stopped holding." }] },
      { kind: "cites", items: [{ label: `${m.number} · flags`, matterId, tab: "flags" }] },
    ];
  }
  const decided = s.flags.find((f) => f.matterId === matterId && (f.status === "Acted" || f.status === "Dismissed"));
  if (decided) {
    return [
      { kind: "text", text: `${m.name}'s flag was ${decided.status === "Acted" ? "acted on" : "dismissed"} — ${decided.closedNote}` },
      ...(decided.decisionId ? [{ kind: "cites" as const, items: [{ label: decided.decisionId, matterId, tab: "decisions" as const, highlight: decided.decisionId }] }] : []),
    ];
  }
  return [{ kind: "text", text: `Every rule in force evaluated false for ${m.name} at ${run}. One rule is dormant and evaluated nothing.` }];
}

function draft(s: State, matterId: string): Block[] {
  const m = s.matters.find((x) => x.id === matterId)!;
  const f = rankOpen(s.flags, s.matters).find((x) => x.matterId === matterId && x.actionIds.includes("send-budget-inquiry"));
  if (!f) return [{ kind: "text", text: `Nothing open on ${m.name} proposes a budget inquiry right now.` }];
  return [
    { kind: "text", text: `${f.policyCode} proposes “Send budget inquiry” for ${f.id}. I drafted the message from the classified email using only facts in the evidence — it states no variance, because the rule computed none.` },
    { kind: "proposals", items: [{ flagId: f.id, actionId: "send-budget-inquiry", note: `${m.number} · ${m.name} — draft ready` }] },
    { kind: "note", text: "Nothing is sent until you confirm in the gate." },
  ];
}

function prepare(s: State): Block[] {
  const open = rankOpen(s.flags, s.matters);
  if (!open.length) return [{ kind: "text", text: "There is nothing open to prepare." }];
  return [
    { kind: "text", text: "Each rule proposes a first action for its flag. I've prepared drafts in the same order as your worklist — nothing is staged or sent until you choose." },
    { kind: "proposals", stageAll: s.layout === "v1" && s.surface === "stage", items: open.map((f) => {
      const m = s.matters.find((x) => x.id === f.matterId)!;
      return { flagId: f.id, actionId: f.actionIds[0], note: `${m.number} · ${m.name}` };
    }) },
    { kind: "note", text: s.layout === "v3" ? "Each opens the decision wizard on that issue. Nothing happens until you record it." : s.layout === "v2" ? "Each opens in review with the rule's recommendation selected. Nothing happens until you confirm." : s.surface === "stage" ? "You're in Stage & commit mode, so you can stage all of these and review them one by one." : "Switch “Decide in” to Stage & commit to collect these into a review tray." },
  ];
}

function records(s: State, matterId: string): Block[] {
  const m = s.matters.find((x) => x.id === matterId)!;
  const ds = s.decisions.filter((d) => d.matterId === matterId);
  if (!ds.length) {
    const br = m.links.some((l) => l.kind === "Budget revision");
    return [{ kind: "text", text: `No decisions are recorded on ${m.name}.${br ? " Its budget revisions were made in Matter Management, outside any gate, so they are links — not decisions." : ""}` }];
  }
  const by = (k: string) => ds.filter((d) => d.kind === k).length;
  return [
    { kind: "text", text: `${countWord(ds.length)} ${plural(ds.length, "decision")} on ${m.name}: ${by("Authorized")} authorized, ${by("Dismissed")} dismissed, ${by("Rejected")} rejected.` },
    { kind: "records", ids: ds.slice(0, 4).map((d) => d.id) },
  ];
}

export function respond(text: string, s: State): Block[] {
  const t = text.toLowerCase();
  const m = findMatter(text, s);
  const sel = m?.id ?? s.selectedMatterId;
  if (/brief|morning|summar/.test(t)) return brief(s);
  if (/why (isn'?t|not|didn'?t|wasn'?t)|not on my/.test(t)) return whyNot(s, m?.id ?? "m4460");
  if (/why/.test(t)) return whyFlagged(s, sel);
  if (/prepare|triage|propos/.test(t)) return prepare(s);
  if (/draft|inquiry|write/.test(t)) return draft(s, sel);
  if (/decid|record|history/.test(t)) return records(s, sel);
  return [{ kind: "text", text: "In this prototype I answer a handful of questions. I can brief you, explain why something is flagged, say why something isn't on your list, draft an action, or summarize what was decided. Try a suggestion below." }];
}

export function suggestions(s: State): string[] {
  const m = s.matters.find((x) => x.id === s.selectedMatterId)!;
  const open = s.flags.some((f) => f.matterId === m.id && f.status === "Open");
  const canDraft = s.flags.some((f) => f.matterId === m.id && f.status === "Open" && f.actionIds.includes("send-budget-inquiry"));
  return [
    "Brief me",
    open ? `Why is ${m.name} flagged?` : `What did we decide on ${m.name}?`,
    "Why isn't Tessera (4460) on my list?",
    canDraft ? `Draft the budget inquiry for ${m.name}` : "Prepare my decisions",
    canDraft ? "Prepare my decisions" : null,
  ].filter((x): x is string => !!x);
}

