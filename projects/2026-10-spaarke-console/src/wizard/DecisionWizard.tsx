// The decision wizard (v3) — owner feedback round 2: the review/decision surface is the shared wizard modal.
//
//   Steps     What was found → one step per rule action (Skip what you don't need) → Next steps → [follow-ons] → Confirm
//   Header    ‹ N of M › browses the list it was opened from; decided items stay in it
//   Decided   the same wizard, read-only, with a status bar saying how the issue closed
//   Closing   explicit only (× or Cancel — owner, round 3). With unrecorded choices on any item, it asks before discarding.
//   Lanes     Decide-lane issues and Do-lane items (tasks, To Dos, work assignments) use this same wizard; only the plan differs.
//
// The steps come from data (decisionPlan): the rule's action catalog, which actions can't coexist, and the Next-steps
// cards for the issue's work type. Nothing in this file switches on a rule or a signal shape.
import * as React from "react";
import {
  Badge, Button, Caption1, MessageBar, MessageBarBody, MessageBarTitle, Text, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  CalendarAddRegular, CheckmarkCircleFilled, MailRegular, PersonArrowRightRegular, SubtractCircleRegular, TaskListAddRegular,
} from "@fluentui/react-icons";
import type { DecisionRecord, DecisionStep, Evidence, Flag } from "../model/types";
import { ACTIONS, FOLLOW_ONS, ME } from "../model/mockData";
import { daysBetween, fmtDate, fmtTime } from "../model/format";
import {
  RECORD_CLASS_TEXT, decisionPlan, defaultValues, dismissIdOf, excludes, factSnapshot, fill, followOnDefaults, followOnSummary, isValid,
  laneOf, liveActions, paramsValid, plainSentence, policyOf, recordClassOf, stepSummary, strongestGate,
} from "../model/derive";
import { matterById, nextDecisionId, nextInquiryId, useConsole } from "../model/store";
import { AlsoResolves, Effects, Fields, useGate } from "../decision/Gate";
import { useToast } from "../decision/useDecide";
import { WhyFiredBody } from "../workspace/Evidence";
import { DecisionEntry } from "../ui/DecisionEntry";
import { SectionLabel, SeverityIcon } from "../ui/bits";
import { Disclosure, EvidenceLine, ObjectLink, StatusChip } from "../kit/Kit";
import { FollowOnGrid } from "./FollowOnGrid";
import { DiscardDialog, WizardDialog, WizardFooter, WizardMain, type FrameStep } from "./WizardFrame";

const FOLLOW_ON_ICON: Record<string, React.ReactElement> = {
  "add-todo": <TaskListAddRegular />, "send-email": <MailRegular />, "create-event": <CalendarAddRegular />, "assign-work": <PersonArrowRightRegular />,
};

type Kind = "review" | "action" | "next" | "followOn" | "confirm" | "record" | "outcome";
type Mark = "done" | "skipped";
interface StepDef { id: string; label: string; kind: Kind; ref?: string }

/** Everything entered for one issue. Kept per issue while the wizard is open, so browsing away and back loses nothing. */
interface Draft {
  at: string;
  status: Record<string, Mark>;
  values: Record<string, Record<string, string>>;
  followOns: string[];
  dismiss: Record<string, string>;
  also: string[];
  /** Something was chosen or entered — closing would lose it. */
  touched?: boolean;
}

/** Every close (×, Cancel, Close, Done) goes through the host, which checks for unrecorded choices first. */
const CloseCtx = React.createContext<() => void>(() => undefined);
const noun = (f: Flag) => (laneOf(f) === "Do" ? "item" : "issue");

const foKey = (id: string) => `fo:${id}`;
const when = (iso?: string) => (iso ? `${fmtDate(iso)} ${fmtTime(iso)}` : "");

function openSteps(flag: Flag, d: Draft): StepDef[] {
  const plan = decisionPlan(flag);
  return [
    { id: "review", label: "What was found", kind: "review" },
    ...liveActions(plan.actions, d.status).map((a): StepDef => ({ id: a, label: ACTIONS[a].label, kind: "action", ref: a })),
    { id: "next", label: "Next steps", kind: "next" },
    ...d.followOns.map((f): StepDef => ({ id: foKey(f), label: FOLLOW_ONS[f].label, kind: "followOn", ref: f })),
    { id: "confirm", label: "Confirm", kind: "confirm" },
  ];
}

/** Older entries have no steps: show the one action they name, if any. */
function recordedSteps(dr: DecisionRecord): DecisionStep[] {
  if (dr.steps) return dr.steps;
  return dr.actionRef && ACTIONS[dr.actionRef]
    ? [{ actionRef: dr.actionRef, label: ACTIONS[dr.actionRef].label, status: "done", gate: dr.gate, outcome: dr.outcome }]
    : [];
}

const useStyles = makeStyles({
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  titleRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  muted: { color: tokens.colorNeutralForeground3 },
  claim: { display: "grid", gridTemplateColumns: "24px minmax(0, 1fr)", gap: tokens.spacingHorizontalS, alignItems: "start" },
  evidence: { display: "flex", flexDirection: "column" },
  form: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, maxWidth: "640px" },
  list: { ...shorthands.margin(0), paddingLeft: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", gap: "2px" },
  summary: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2),
    borderRadius: tokens.borderRadiusMedium, overflow: "hidden" },
  sumRow: { display: "grid", gridTemplateColumns: "20px minmax(120px, 190px) minmax(0, 1fr)", columnGap: tokens.spacingHorizontalS, alignItems: "start",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke3),
    ":last-child": { ...shorthands.borderBottom("0px", "solid", "transparent") } },
  sumIcon: { fontSize: "18px", paddingTop: "1px" },
  ok: { color: tokens.colorBrandForeground1 },
  skip: { color: tokens.colorNeutralForeground3 },
  kv: { display: "grid", gridTemplateColumns: "140px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, rowGap: tokens.spacingVerticalS },
  kvVal: { whiteSpace: "pre-wrap", wordBreak: "break-word" },
  snapshot: { ...shorthands.margin(0), ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM, tokens.spacingVerticalS, tokens.spacingHorizontalXL),
    backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusMedium, display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  row: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
});

const StepHead: React.FC<{ title: string; sub?: React.ReactNode; badge?: React.ReactNode }> = ({ title, sub, badge }) => {
  const s = useStyles();
  return (
    <div className={s.head}>
      <div className={s.titleRow}>
        <Text as="h2" size={500} weight="semibold">{title}</Text>
        {badge}
      </div>
      {sub && <Text size={200} className={s.muted}>{sub}</Text>}
    </div>
  );
};

/** The Confirm step's list: every action the rule offered and every Next step, taken or skipped. */
const StepSummary: React.FC<{ rows: { key: string; label: string; done: boolean; detail: string }[] }> = ({ rows }) => {
  const s = useStyles();
  return (
    <div className={s.summary} role="list" aria-label="What recording does">
      {rows.map((r) => (
        <div key={r.key} role="listitem" className={s.sumRow}>
          {r.done
            ? <CheckmarkCircleFilled className={mergeClasses(s.sumIcon, s.ok)} aria-label="Will run" />
            : <SubtractCircleRegular className={mergeClasses(s.sumIcon, s.skip)} aria-label="Skipped" />}
          <Text weight={r.done ? "semibold" : "regular"} className={r.done ? undefined : s.muted}>{r.label}</Text>
          <Caption1 className={s.muted}>{r.detail}</Caption1>
        </div>
      ))}
    </div>
  );
};

// ── Host ─────────────────────────────────────────────────────────────────────────────

export const DecisionWizard: React.FC = () => {
  const { state, dispatch } = useConsole();
  const drafts = React.useRef(new Map<string, Draft>());
  const [confirming, setConfirming] = React.useState<string[] | null>(null);
  const r = state.review;
  const open = state.layout === "v3" && !!r?.flagId;
  React.useEffect(() => { if (!open) { drafts.current.clear(); setConfirming(null); } }, [open]);
  if (!open) return null;
  const flag = state.flags.find((f) => f.id === r!.flagId)!;
  const matter = matterById(state, flag.matterId);
  const policy = policyOf(state.policies, flag.policyCode);
  const ids = r!.ids ?? [flag.id];
  const close = () => dispatch({ type: "review-close" });
  // Explicit dismiss keeps a stray Escape from closing; this keeps a deliberate × from silently losing work.
  const requestClose = () => {
    const pending = [...drafts.current.entries()]
      .filter(([id, d]) => d.touched && state.flags.find((f) => f.id === id)?.status === "Open")
      .map(([id]) => { const f = state.flags.find((x) => x.id === id)!; return `${matterById(state, f.matterId).name} — ${policyOf(state.policies, f.policyCode).shortName}`; });
    if (pending.length) setConfirming(pending); else close();
  };
  return (
    <CloseCtx.Provider value={requestClose}>
      <WizardDialog title={`${matter.name} — ${policy.shortName}`}
        nav={{ index: ids.indexOf(flag.id), total: ids.length, noun: noun(flag), onNavigate: (d) => dispatch({ type: "review-move", dir: d === "next" ? 1 : -1 }) }}
        onClose={requestClose}>
        {flag.status === "Open"
          ? <OpenItem key={`open-${flag.id}`} flag={flag} drafts={drafts.current} />
          : <DecidedItem key={`done-${flag.id}`} flag={flag} />}
        {confirming && (
          // Nested, not beside: a sibling modal leaves this one aria-hidden after it closes (README finding 40).
          <DiscardDialog
            title="Discard what you haven't recorded?"
            items={confirming}
            body="You've made choices on these, but nothing has been recorded. Closing discards those choices; the items stay on your worklist."
            keepLabel="Keep deciding" discardLabel="Discard and close"
            onKeep={() => setConfirming(null)} onDiscard={() => { setConfirming(null); close(); }} />
        )}
      </WizardDialog>
    </CloseCtx.Provider>
  );
};

// ── An issue to decide ───────────────────────────────────────────────────────────────

const OpenItem: React.FC<{ flag: Flag; drafts: Map<string, Draft> }> = ({ flag, drafts }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const matter = matterById(state, flag.matterId);
  const policy = policyOf(state.policies, flag.policyCode);
  const inquiry = flag.subject.kind === "Inquiry" ? state.inquiries.find((i) => i.id === flag.subject.id) : undefined;
  const plan = decisionPlan(flag);
  const [d, setD] = React.useState<Draft>(() => drafts.get(flag.id) ?? {
    at: "review", status: {}, followOns: [], dismiss: {}, also: [],
    values: Object.fromEntries(plan.actions.map((a) => [a, defaultValues(ACTIONS[a], flag, matter)])),
  });
  React.useEffect(() => { drafts.set(flag.id, d); }, [d, drafts, flag.id]);
  const dId = dismissIdOf(flag);
  const gDismiss = useGate(flag.id, dId, d.dismiss, []);
  const edit = (fn: (p: Draft) => Draft) => setD((p) => ({ ...fn(p), touched: true }));

  const steps = openSteps(flag, d);
  const cur = Math.max(0, steps.findIndex((x) => x.id === d.at));
  const step = steps[cur];
  const live = steps.filter((x) => x.kind === "action").map((x) => x.ref!);
  const taken = live.filter((a) => d.status[a] === "done");
  const acting = taken.length > 0;
  const ctxFor = (a?: string) => ({ flag, matter, inquiry, nextInquiryId: nextInquiryId(state), values: a ? d.values[a] ?? {} : {} });
  const takenValues = taken.map((a) => ({ actionId: a, values: d.values[a] ?? {} }));
  const chosen = d.followOns.filter((f) => d.status[foKey(f)] !== "skipped");
  // Deciding one issue can answer another on the same matter; finishing one task never finishes another — Decide lane only.
  const others = laneOf(flag) === "Do" ? [] : state.flags.filter((f) => f.status === "Open" && f.matterId === matter.id && f.id !== flag.id && laneOf(f) === "Decide");
  const also = d.also.filter((id) => others.some((o) => o.id === id));
  const drId = nextDecisionId(state);
  const recordClass = recordClassOf(taken, chosen.length);
  const close = React.useContext(CloseCtx);

  // Stepper: production semantics (earlier = completed, later = pending) plus "skipped" for a step you left out.
  const frame: FrameStep[] = steps.map((x, i) => ({
    id: x.id, label: x.label, state: i === cur ? "active" : i > cur ? "pending" : d.status[x.id] === "skipped" ? "skipped" : "done",
  }));

  const advance = (mark?: Mark) => (mark ? edit : setD)((p) => {
    const status = mark ? { ...p.status, [step.id]: mark } : p.status;
    const next = openSteps(flag, { ...p, status }); // taking a step can take a later one out of play
    const i = next.findIndex((x) => x.id === step.id);
    return { ...p, status, at: next[Math.min(i + 1, next.length - 1)].id };
  });
  const back = () => setD((p) => ({ ...p, at: steps[cur - 1].id }));
  const setValues = (key: string, v: Record<string, string>) => edit((p) => ({ ...p, values: { ...p.values, [key]: v } }));
  const toggleFollowOn = (id: string) => edit((p) => {
    const on = p.followOns.includes(id);
    const key = foKey(id);
    const status = { ...p.status };
    delete status[key];
    return {
      ...p, status,
      followOns: on ? p.followOns.filter((x) => x !== id) : plan.nextSteps.filter((x) => x === id || p.followOns.includes(x)),
      values: on || p.values[key] ? p.values : { ...p.values, [key]: followOnDefaults(id, ctxFor(), policy, takenValues) },
    };
  });

  const skippable = step.kind === "action" || step.kind === "followOn";
  const isLast = step.kind === "confirm";
  const canAdvance = step.kind === "action" ? isValid(ACTIONS[step.ref!], d.values[step.ref!] ?? {})
    : step.kind === "followOn" ? paramsValid(FOLLOW_ONS[step.ref!].params, d.values[step.id] ?? {})
    : step.kind === "confirm" ? acting || isValid(ACTIONS[dId], d.dismiss)
    : true;

  const record = () => dispatch({
    type: "record-decision", flagId: flag.id,
    steps: live.map((a) => ({ actionId: a, status: d.status[a] === "done" ? "done" : "skipped", values: d.values[a] ?? {} })),
    followOns: chosen.map((f) => ({ id: f, values: d.values[foKey(f)] ?? {} })),
    dismiss: acting ? undefined : d.dismiss,
    alsoResolves: acting ? also : [],
  });

  let body: React.ReactNode = null;
  if (step.kind === "review") body = <FoundStep flag={flag} />;

  if (step.kind === "action") {
    const a = ACTIONS[step.ref!];
    const ctx = ctxFor(a.id);
    const effects = a.effects.filter((t) => !t.startsWith("Writes "))
      .map((t) => state.policies.reduce((x, p) => x.split(p.code).join(`the “${p.shortName}” rule`), fill(t, ctx)));
    const rulesOut = plan.actions.slice(plan.actions.indexOf(a.id) + 1).filter((b) => excludes(a.id, b));
    body = (
      <>
        <StepHead title={a.label}
          badge={plan.actions[0] === a.id ? <Badge size="small" appearance="tint" color="brand">Rule's recommendation</Badge> : undefined}
          sub={`${fill(a.summary, ctx)} Runs when you record the decision — skip it if you don't need it.`} />
        <div className={s.form}>
          <Fields params={a.params} values={d.values[a.id] ?? {}} onValues={(v) => setValues(a.id, v)}
            draft={defaultValues(a, flag, matter)} hint={(h) => fill(h, ctx)} />
        </div>
        <div>
          <SectionLabel>What it does</SectionLabel>
          <ul className={s.list}>
            {effects.map((t) => <li key={t}><Text size={200}>{t}</Text></li>)}
            {rulesOut.map((b) => (
              <li key={b}><Text size={200}>Takes “{ACTIONS[b].label}” out of this review — the two can't both apply.</Text></li>
            ))}
          </ul>
        </div>
      </>
    );
  }

  if (step.kind === "next") {
    body = (
      <FollowOnGrid
        cards={plan.nextSteps.map((id) => ({ id, label: FOLLOW_ONS[id].label, description: FOLLOW_ONS[id].description, icon: FOLLOW_ON_ICON[id] }))}
        selected={d.followOns} onToggle={toggleFollowOn}
        subtitle={`Optionally add follow-on actions outside the decision itself. Each one adds a step; they're created when you record the decision, linked to ${matter.name}.`}
        emptyHint="No follow-on actions selected — click Next to confirm." />
    );
  }

  if (step.kind === "followOn") {
    const def = FOLLOW_ONS[step.ref!];
    body = (
      <>
        <StepHead title={def.label} sub={`${def.description} Created when you record the decision, linked to ${matter.name}.`} />
        <div className={s.form}>
          <Fields params={def.params} values={d.values[step.id] ?? {}} onValues={(v) => setValues(step.id, v)}
            draft={followOnDefaults(def.id, ctxFor(), policy, takenValues)} />
        </div>
      </>
    );
  }

  if (step.kind === "confirm") {
    const rows = [
      ...live.map((a) => ({ key: a, label: ACTIONS[a].label, done: d.status[a] === "done",
        detail: d.status[a] === "done" ? stepSummary(a, d.values[a] ?? {}, ctxFor(a)) : "Skipped" })),
      ...d.followOns.map((f) => ({ key: foKey(f), label: FOLLOW_ONS[f].label, done: chosen.includes(f),
        detail: chosen.includes(f) ? followOnSummary(f, d.values[foKey(f)] ?? {}) : "Skipped — won't be created" })),
    ];
    const preview: DecisionRecord = {
      id: drId, at: state.clock, matterId: matter.id, flagIds: acting ? [flag.id, ...also] : [flag.id],
      kind: acting ? "Authorized" : "Dismissed", recordClass, proposed: acting ? taken.map((a) => ACTIONS[a].label).join(" + ") : "Dismiss",
      because: plainSentence(flag), policyCode: flag.policyCode, policyVersion: flag.policyVersion,
      gate: acting ? strongestGate(taken) : ACTIONS[dId].gate, decidedBy: ME.name, role: ME.role,
      outcome: "Written when you record",
      reason: !acting && d.dismiss.reason ? d.dismiss.reason + (d.dismiss.note ? ` — ${d.dismiss.note}` : "") : undefined,
      actionRef: acting ? taken[0] : null, factSnapshot: factSnapshot(flag),
      steps: live.map((a) => ({ actionRef: a, label: ACTIONS[a].label, status: d.status[a] === "done" ? "done" : "skipped", gate: ACTIONS[a].gate,
        outcome: d.status[a] === "done" ? stepSummary(a, d.values[a] ?? {}, ctxFor(a)) : undefined })),
      followOns: chosen.map((f) => ({ id: f, label: FOLLOW_ONS[f].label, summary: followOnSummary(f, d.values[foKey(f)] ?? {}), values: d.values[foKey(f)] ?? {} })),
    };
    body = (
      <>
        <StepHead title="Confirm" sub={acting
          ? <>Nothing has happened yet. Recording runs the steps marked ✓ and writes <strong>{drId}</strong> to the Decision Record, which can't be edited or deleted.</>
          : <>You're not taking any of the rule's actions. Give a reason so the rule can learn from it — or Cancel to decide later. Recording writes <strong>{drId}</strong> to the Decision Record.</>} />
        <StepSummary rows={rows} />
        {acting ? (
          <>
            <Caption1 className={s.muted}>Closes this {noun(flag)}{also.length ? ` and ${also.length} other on this matter` : ""} as acted on. You confirm as {ME.name}.</Caption1>
            <Caption1 className={s.muted}>Recorded as <strong>{recordClass}</strong> — {RECORD_CLASS_TEXT[recordClass].split(" — ")[1]}
              {recordClass === "Routine" ? " Adding a Next step makes it a Judgement." : ""}</Caption1>
            <AlsoResolves others={others} also={also} setAlso={(v) => edit((p) => ({ ...p, also: v }))} plain />
          </>
        ) : (
          <>
            <div className={s.form}>
              <Fields params={ACTIONS[dId].params} values={d.dismiss} onValues={(v) => edit((p) => ({ ...p, dismiss: v }))} />
            </div>
            <Effects g={gDismiss} plain />
          </>
        )}
        <Disclosure label="Preview the Decision Record entry">
          <DecisionEntry record={preview} preview />
        </Disclosure>
      </>
    );
  }

  return (
    <>
      <WizardMain steps={frame}>{body}</WizardMain>
      <WizardFooter
        start={<Button appearance="secondary" onClick={close}>Cancel</Button>}
        end={
          <>
            {skippable && <Button appearance="transparent" onClick={() => advance("skipped")}>Skip</Button>}
            {cur > 0 && <Button appearance="secondary" onClick={back}>Back</Button>}
            <Button appearance="primary" disabled={!canAdvance} onClick={isLast ? record : () => advance(skippable ? "done" : undefined)}>
              {isLast ? (acting ? "Record decision" : "Dismiss & record") : "Next"}
            </Button>
          </>
        } />
    </>
  );
};

const FoundStep: React.FC<{ flag: Flag }> = ({ flag }) => {
  const s = useStyles();
  const { state } = useConsole();
  const toast = useToast();
  const matter = matterById(state, flag.matterId);
  const policy = policyOf(state.policies, flag.policyCode);
  const age = daysBetween(flag.raisedAt, state.clock);
  const tested = flag.clauses.map((c) => flag.evidence.find((e) => e.id === c.witnessEvidenceId)).filter(Boolean) as Evidence[];
  const context = flag.evidence.filter((e) => !e.tests);
  const otherOpen = state.flags.filter((f) => f.status === "Open" && f.matterId === matter.id && f.id !== flag.id && laneOf(f) === laneOf(flag));
  const n = noun(flag);
  return (
    <>
      <StepHead title="What was found"
        sub={`${policy.shortName} · raised ${fmtDate(flag.raisedAt)} · ${age} ${age === 1 ? "day" : "days"} open${flag.subject.kind === "Inquiry" ? ` · about ${flag.subject.label}`
          : flag.subject.kind !== "Matter" ? ` · about ${flag.subject.kind.toLowerCase()} ${flag.subject.id}` : ""}`} />
      <div className={s.claim}>
        <SeverityIcon severity={flag.severity} />
        <Text size={400} weight="semibold">{plainSentence(flag)}</Text>
      </div>
      <div className={s.evidence} aria-label="Evidence">
        {[...tested, ...context].map((e) => (
          <EvidenceLine key={e.id} e={e} onOpen={e.objectLink ? () => toast(e.objectLink!, "Opens the source object — resolved and linked, not a search.") : undefined} />
        ))}
      </div>
      <Disclosure label="How this was determined">
        <WhyFiredBody flag={flag} />
      </Disclosure>
      {otherOpen.length > 0 && (
        <Caption1 className={s.muted}>
          {matter.name} has {otherOpen.length} other open {otherOpen.length === 1 ? n : `${n}s`} — {otherOpen.map((f) => `“${f.headline.map((h) => h.text).join("")}”`).join(", ")}.
          {" "}You can resolve {otherOpen.length === 1 ? "it" : "them"} with this decision on the Confirm step.
        </Caption1>
      )}
    </>
  );
};

// ── A decided issue: the same wizard, read-only ──────────────────────────────────────

/** How a decided item closed — one bar, at the top of every step. Kit: StatusBar. */
export const StatusBar = React.forwardRef<HTMLDivElement, { flag: Flag; dr?: DecisionRecord; justRecorded: boolean; openLeft: number }>(
  ({ flag, dr, justRecorded, openLeft }, ref) => {
    let intent: "success" | "info" = "info";
    let title = "";
    let body = "";
    const by = dr ? ` · ${dr.id} · ${dr.recordClass} · ${dr.decidedBy}, ${when(dr.at)}` : "";
    const n = noun(flag);
    switch (flag.status) {
      case "Acted":
        intent = "success"; title = justRecorded ? "Recorded" : dr?.recordClass === "Routine" ? "Done" : "Decided"; body = `${dr?.proposed ?? "Acted on"}${by}`; break;
      case "Dismissed":
        intent = justRecorded ? "success" : "info"; title = justRecorded ? "Dismissal recorded" : "Dismissed"; body = `“${dr?.reason ?? "no reason recorded"}”${by}`; break;
      case "ConditionCleared":
        title = "Cleared on its own"; body = `No one decided — the rule stopped being true (${flag.closedBy}, ${when(flag.closedAt)}). There is no Decision Record.`; break;
      case "Superseded":
        title = "Superseded"; body = `Replaced by ${flag.supersededBy} when the rule changed (${when(flag.closedAt)}). Nothing was decided here.`; break;
      case "PolicyRetired":
        title = "Closed — rule retired"; body = `${flag.closedBy}, ${when(flag.closedAt)}. Nothing was decided about this matter.`; break;
    }
    if (justRecorded) body += openLeft ? ` · ${openLeft} open ${openLeft === 1 ? n : `${n}s`} left in this review` : ` · that was the last open ${n} in this review`;
    return (
      <MessageBar ref={ref} intent={intent} layout="multiline" tabIndex={-1} aria-live="polite">
        <MessageBarBody>
          <MessageBarTitle>{title}</MessageBarTitle>
          {body}
        </MessageBarBody>
      </MessageBar>
    );
  });

const DecidedItem: React.FC<{ flag: Flag }> = ({ flag }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const toast = useToast();
  const matter = matterById(state, flag.matterId);
  const policy = policyOf(state.policies, flag.policyCode);
  const dr = flag.decisionId ? state.decisions.find((x) => x.id === flag.decisionId) : undefined;
  const recSteps = dr ? recordedSteps(dr) : [];
  const steps: (StepDef & { mark: Mark })[] = [
    { id: "review", label: "What was found", kind: "review", mark: "done" },
    ...recSteps.map((x): StepDef & { mark: Mark } => ({ id: x.actionRef, label: x.label, kind: "action", ref: x.actionRef, mark: x.status })),
    ...(dr?.followOns?.length ? [{ id: "next", label: "Next steps", kind: "next" as Kind, mark: "done" as Mark }] : []),
    dr ? { id: "record", label: "Decision record", kind: "record", mark: "done" } : { id: "outcome", label: "How it closed", kind: "outcome", mark: "done" },
  ];
  // Opens on the last step — the record, or how it closed — the summary of a decided item.
  const [cur, setCur] = React.useState(steps.length - 1);
  const step = steps[Math.min(cur, steps.length - 1)];
  const last = steps.length - 1;
  const ids = state.review?.ids ?? [flag.id];
  const i = ids.indexOf(flag.id);
  const isOpen = (id: string) => state.flags.find((f) => f.id === id)?.status === "Open";
  const nextOpen = [...ids.slice(i + 1), ...ids.slice(0, i)].find(isOpen);
  const openLeft = ids.filter(isOpen).length;
  const justRecorded = !!dr && state.review?.recorded?.drId === dr.id;
  const barRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { if (justRecorded) barRef.current?.focus(); }, [justRecorded]);
  const close = React.useContext(CloseCtx);
  const frame: FrameStep[] = steps.map((x, j) => ({ id: x.id, label: x.label, state: j === cur ? "active" : x.mark }));

  let body: React.ReactNode = null;
  if (step.kind === "review") {
    body = (
      <>
        <StepHead title="What was found" sub={dr
          ? `As recorded in ${dr.id}, ${when(dr.at)} — what the data said then, not what it says now.`
          : `${policy.shortName} · raised ${fmtDate(flag.raisedAt)}`} />
        <div className={s.claim}>
          <SeverityIcon severity={flag.severity} />
          <Text size={400} weight="semibold">{plainSentence(flag)}</Text>
        </div>
        {dr && dr.factSnapshot.length > 0 && (
          <ul className={s.snapshot} aria-label="Fact snapshot">
            {dr.factSnapshot.map((f, k) => <li key={k}><Text size={200}>{f}</Text></li>)}
          </ul>
        )}
        {!dr && flag.evidence.map((e) => (
          <EvidenceLine key={e.id} e={e} onOpen={e.objectLink ? () => toast(e.objectLink!, "Opens the source object.") : undefined} />
        ))}
      </>
    );
  }
  if (step.kind === "action") {
    const x = recSteps.find((r) => r.actionRef === step.ref)!;
    const a = ACTIONS[x.actionRef];
    body = (
      <>
        <StepHead title={x.label} sub={x.status === "done" ? `Done · ${x.gate}` : "Skipped — not part of this decision."} />
        {x.status === "done" && (
          <div className={s.kv}>
            <Caption1 className={s.muted}>Result</Caption1>
            <Text size={300} weight="semibold">{x.outcome}</Text>
            {a && x.values && a.params.filter((p) => x.values![p.id]).map((p) => (
              <React.Fragment key={p.id}>
                <Caption1 className={s.muted}>{p.label}</Caption1>
                <Text size={300} className={s.kvVal}>{x.values![p.id]}</Text>
              </React.Fragment>
            ))}
          </div>
        )}
      </>
    );
  }
  if (step.kind === "next" && dr?.followOns) {
    body = (
      <>
        <StepHead title="Next steps" sub="Created with this decision and linked to it on the matter." />
        <StepSummary rows={dr.followOns.map((f) => ({ key: f.id, label: f.label, done: true, detail: f.summary }))} />
      </>
    );
  }
  if (step.kind === "record" && dr) {
    body = (
      <>
        <StepHead title="Decision record" sub="Append-only. A correction is a new entry, never an edit." />
        <DecisionEntry record={dr} />
      </>
    );
  }
  if (step.kind === "outcome") {
    body = (
      <>
        <StepHead title="How it closed" />
        <div className={s.row}>
          <StatusChip state={flag.status} />
          <Caption1 className={s.muted}>{flag.closedBy} · {when(flag.closedAt)}</Caption1>
        </div>
        {flag.closedNote && <Text size={300}>{flag.closedNote}</Text>}
        {flag.supersededBy && state.flags.some((f) => f.id === flag.supersededBy) && (
          <div><ObjectLink onClick={() => dispatch({ type: "review-open", flagId: flag.supersededBy })}>Open the issue that replaced it</ObjectLink></div>
        )}
      </>
    );
  }

  const primary = cur < last
    ? <Button appearance="primary" onClick={() => setCur(cur + 1)}>Next</Button>
    : nextOpen
      ? <Button appearance="primary" onClick={() => dispatch({ type: "review-go", flagId: nextOpen })}>Next open {noun(flag)}</Button>
      : <Button appearance="primary" onClick={close}>Done</Button>;

  return (
    <>
      <WizardMain steps={frame} statusBar={<StatusBar ref={barRef} flag={flag} dr={dr} justRecorded={justRecorded} openLeft={openLeft} />}>
        {body}
      </WizardMain>
      <WizardFooter
        start={cur < last || nextOpen ? <Button appearance="secondary" onClick={close}>Close</Button> : undefined}
        end={
          <>
            {cur > 0 && <Button appearance="secondary" onClick={() => setCur(cur - 1)}>Back</Button>}
            {primary}
          </>
        } />
    </>
  );
};
