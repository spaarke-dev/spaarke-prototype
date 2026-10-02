// The narrative wrapper. In production the Assistant writes this; here it is templated so
// the prototype can show the constraint that matters: the narrative may only restate what
// the flags already say. It never selects, orders, or adds to rows.
import type { Flag, Matter } from "../model/types";
import type { State } from "../model/store";
import { countWord, plural } from "../model/format";
import { rankOpen } from "../model/derive";
import { ME } from "../model/mockData";

const PHRASE: Record<string, (n: number) => string> = {
  "POL-COMMIT-BUDGET": (n) => `${countWord(n, true)} ${n === 1 ? "is a message" : "are messages"} classified as a fee or scope change with no budget revision since`,
  "POL-INQ-SLA": (n) => `${countWord(n, true)} ${n === 1 ? "is an inquiry" : "are inquiries"} with no linked reply past ${n === 1 ? "its" : "their"} SLA`,
  "POL-BUDGET-THR": (n) => `${countWord(n, true)} ${n === 1 ? "is" : "are"} invoiced spend at or above threshold`,
};

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join("; ")}; and ${items[items.length - 1]}`;
}

export interface Briefing {
  greeting: string;
  lead: string;
  shape: string;
  gaps: string | null;
  since: string[];
  open: number;
}

export function buildBriefing(s: State, noun = "flag"): Briefing {
  const open = rankOpen(s.flags, s.matters);
  const matters = new Set(open.map((f) => f.matterId));
  const byPolicy = new Map<string, number>();
  open.forEach((f) => byPolicy.set(f.policyCode, (byPolicy.get(f.policyCode) ?? 0) + 1));
  const first = ME.name.split(" ")[0];

  const lead = open.length === 0
    ? "Nothing needs a decision right now."
    : `${countWord(open.length)} ${plural(open.length, "flag")} ${open.length === 1 ? "needs" : "need"} a decision, across ${countWord(matters.size, true)} ${plural(matters.size, "matter")}, from ${countWord(byPolicy.size, true)} of your rules.`;

  const parts = [...byPolicy.entries()].map(([code, n]) => PHRASE[code]?.(n) ?? `${n} from ${code}`);
  const shape = parts.length ? `${joinList(parts).replace(/^./, (c) => c.toUpperCase())}.` : "";

  const gapFlags = open.filter((f) => f.evidence.some((e) => e.tier === "Gap"));
  const gaps = gapFlags.length
    ? `${countWord(gapFlags.length)} ${plural(gapFlags.length, noun)} ${gapFlags.length === 1 ? "has" : "have"} a stale source, so part of the evidence is shown as missing.`
    : null;

  const name = (id: string) => s.matters.find((m) => m.id === id)?.name ?? id;
  const since = s.flags
    .filter((f) => f.closedAt && f.closedAt >= "2026-09-29T00:00:00")
    .sort((a, b) => (a.closedAt! < b.closedAt! ? 1 : -1))
    .map((f) => {
      const who = f.closedBy === ME.name ? "you" : f.closedBy;
      if (f.status === "Acted") return `${who} acted on ${name(f.matterId)} — ${(f.closedNote?.split(" · ")[0] ?? "").replace(/\.$/, "")}`;
      if (f.status === "Dismissed") return `${who} dismissed a flag on ${name(f.matterId)}`;
      if (f.status === "ConditionCleared") return `${name(f.matterId)}'s flag cleared on its own`;
      return `${name(f.matterId)}: ${f.status}`;
    });

  return { greeting: `Good morning, ${first}.`, lead, shape, gaps, since, open: open.length };
}

/** One lead line per matter group — only when the group says something the rows don't. */
export function groupLead(matter: Matter | undefined, flags: Flag[]): string | null {
  if (!matter) return null;
  const policies = new Set(flags.map((f) => f.policyCode));
  if (flags.length > 1) return `${matter.name} has ${countWord(flags.length, true)} open flags from ${countWord(policies.size, true)} different ${plural(policies.size, "rule")}.`;
  if (flags.some((f) => f.evidence.some((e) => e.tier === "Gap"))) return `${matter.name}'s spend source is stale; the flag stands because the rule does not read spend.`;
  return null;
}
