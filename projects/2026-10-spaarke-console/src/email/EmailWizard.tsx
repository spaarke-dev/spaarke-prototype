// Email Review in the decision-wizard pattern — the round-3 suggestion for the deployed reconciliation modal
// (Spaarke.Communication.Components · ReconciliationBrowseShell). Same chrome, same contract:
//
//   Header    ‹ N of M › over the list it was opened from · subject · maximize · ×   (as deployed — SprkModal `nav`)
//   Left      the stepper, replacing the header chips (Related • · Fields 0/0 · Tasks 0/0)
//   Middle    the email, always visible while you decide — classification shown as an interpretation, with its confidence
//   Right     one step at a time: Related to → Field updates → Tasks → Next steps → [follow-ons] → Confirm
//   Commit    nothing is written until Confirm — then one Decision Record (deployed: every Confirm/Accept writes at once,
//             Save only closes, and filing leaves no record)
//   Decided   the same wizard, read-only, under a status bar; ‹ › keeps going
//
// "Not matter work" is a choice on Related to, with a reason: recorded and clustered, never counted toward suppression.
import * as React from "react";
import {
  Badge, Button, Caption1, Combobox, Field, Input, MessageBar, MessageBarBody, MessageBarTitle, Option, Radio, RadioGroup, Select, Text,
  Textarea, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArrowReplyRegular, AttachRegular, CalendarAddRegular, CheckmarkCircleFilled, PersonArrowRightRegular, SubtractCircleRegular,
  TaskListAddRegular,
} from "@fluentui/react-icons";
import type { DecisionRecord, Evidence, InboundEmail, MatchCandidate } from "../model/types";
import { ACTIONS, FOLLOW_ONS, ME, NEXT_STEPS, NOT_MATTER_REASONS } from "../model/mockData";
import { fmtDate, fmtTime } from "../model/format";
import { RECORD_CLASS_TEXT, followOnSummary, paramsValid } from "../model/derive";
import { nextDecisionId, useConsole, type EmailChoice } from "../model/store";
import { Fields } from "../decision/Gate";
import { DecisionEntry } from "../ui/DecisionEntry";
import { Disclosure, EvidenceLine, ObjectLink } from "../kit/Kit";
import { FollowOnGrid } from "../wizard/FollowOnGrid";
import { DiscardDialog, WizardDialog, WizardFooter, WizardStepper, type FrameStep } from "../wizard/WizardFrame";

const ICON: Record<string, React.ReactElement> = {
  reply: <ArrowReplyRegular />, "add-todo": <TaskListAddRegular />, "create-event": <CalendarAddRegular />, "assign-work": <PersonArrowRightRegular />,
};
const RULE_CATEGORIES = ["Fee / rate change", "Scope / budget change"];
const DUES = ["3 Oct", "5 Oct", "7 Oct", "9 Oct", "14 Oct"];
const PEOPLE = ["Maria Reyes", "J. Whitfield", "J. Ortiz", "K. Patel"];

type Verdict = "apply" | "reject" | "leave";
interface Draft {
  at: string;
  related: string;                       // candidate id · "lookup:<matterId>" · "none" · ""
  lookup: string;                        // matter id chosen in the lookup
  notMatter: Record<string, string>;
  fields: Record<string, { verdict: Verdict; value: string }>;
  tasks: Record<string, { verdict: Verdict; values: Record<string, string> }>;
  followOns: string[];
  values: Record<string, Record<string, string>>;
  skipped: string[];
  touched?: boolean;
}
type Kind = "related" | "fields" | "tasks" | "next" | "followOn" | "confirm";
interface StepDef { id: string; label: string; kind: Kind; ref?: string }

const foKey = (id: string) => `fo:${id}`;
const pct = (n: number) => `${Math.round(n * 100)}%`;
const CloseCtx = React.createContext<() => void>(() => undefined);

const useStyles = makeStyles({
  main: { display: "flex", flex: "1 1 auto", overflow: "hidden", minHeight: 0 },
  reader: { flex: "0 0 42%", minWidth: 0, display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, overflowY: "auto",
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalL), ...shorthands.borderRight("1px", "solid", tokens.colorNeutralStroke2),
    backgroundColor: tokens.colorNeutralBackground1 },
  content: { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, overflowY: "auto",
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL), "& > *": { flexShrink: 0 } },
  meta: { display: "grid", gridTemplateColumns: "64px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalS, rowGap: "2px" },
  muted: { color: tokens.colorNeutralForeground3 },
  body: { whiteSpace: "pre-wrap", lineHeight: tokens.lineHeightBase400 },
  attach: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  options: { display: "flex", flexDirection: "column", alignItems: "stretch", gap: tokens.spacingVerticalS },
  option: { width: "100%", boxSizing: "border-box", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1 },
  optionRadio: { width: "100%" },
  optionOn: { ...shorthands.borderColor(tokens.colorBrandStroke1), outlineWidth: "1px", outlineStyle: "solid", outlineColor: tokens.colorBrandStroke1 },
  optionLabel: { display: "flex", flexDirection: "column", gap: "1px" },
  optionTitle: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  optionBody: { ...shorthands.padding(0, tokens.spacingHorizontalL, tokens.spacingVerticalM, "44px"), display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  proposal: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge },
  propHead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  quote: { color: tokens.colorNeutralForeground2, fontStyle: "italic" },
  change: { display: "grid", gridTemplateColumns: "auto auto minmax(0, 1fr)", gap: tokens.spacingHorizontalS, alignItems: "center" },
  was: { color: tokens.colorNeutralForeground3, textDecorationLine: "line-through" },
  two: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.spacingHorizontalM },
  summary: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium, overflow: "hidden" },
  sumRow: { display: "grid", gridTemplateColumns: "20px minmax(120px, 190px) minmax(0, 1fr)", columnGap: tokens.spacingHorizontalS, alignItems: "start",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke3),
    ":last-child": { ...shorthands.borderBottom("0px", "solid", "transparent") } },
  ok: { color: tokens.colorBrandForeground1, fontSize: "18px" },
  skip: { color: tokens.colorNeutralForeground3, fontSize: "18px" },
  bars: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
});

/** The email itself — the evidence. Kept beside every step, so a citation can be checked while you decide. */
const Reader: React.FC<{ email: InboundEmail }> = ({ email }) => {
  const s = useStyles();
  const triage: Evidence = {
    id: "t", tier: "Observation", text: `Classified ${email.triage.category} · ${email.triage.priority} priority`, detail: email.triage.summary,
    confidence: email.triage.confidence, tests: "category", // the category is what rules read; the line below says whether one does
    provenance: { sourceId: "exchange", asOf: email.received },
  };
  return (
    <section className={s.reader} aria-label="The email">
      <div className={s.meta}>
        <Caption1 className={s.muted}>From</Caption1><Text size={200}>{email.from} &lt;{email.fromEmail}&gt;</Text>
        <Caption1 className={s.muted}>To</Caption1><Text size={200}>{email.to}</Text>
        <Caption1 className={s.muted}>Received</Caption1><Text size={200}>{fmtDate(email.received)} · {fmtTime(email.received)}</Text>
      </div>
      <EvidenceLine e={triage} />
      {!RULE_CATEGORIES.includes(email.triage.category) && <Caption1 className={s.muted}>No rule reads this category.</Caption1>}
      <Text className={s.body}>{email.body}</Text>
      {email.attachments && (
        <div className={s.attach}>
          {email.attachments.map((a) => <Badge key={a} appearance="outline" color="informative" icon={<AttachRegular />}>{a}</Badge>)}
        </div>
      )}
      <Caption1 className={s.muted}>Replying is a Next step here — it's sent with the review, and the record says so.</Caption1>
    </section>
  );
};

export const EmailWizard: React.FC = () => {
  const { state, dispatch } = useConsole();
  const drafts = React.useRef(new Map<string, Draft>());
  const [confirming, setConfirming] = React.useState<string[] | null>(null);
  const r = state.emailReview;
  React.useEffect(() => { if (!r) { drafts.current.clear(); setConfirming(null); } }, [r]);
  if (!r) return null;
  const email = state.emails.find((e) => e.id === r.emailId)!;
  const close = () => dispatch({ type: "email-close" });
  const requestClose = () => {
    const pending = [...drafts.current.entries()]
      .filter(([id, d]) => d.touched && state.emails.find((e) => e.id === id)?.status === "To review")
      .map(([id]) => state.emails.find((e) => e.id === id)!.subject);
    if (pending.length) setConfirming(pending); else close();
  };
  return (
    <CloseCtx.Provider value={requestClose}>
      <WizardDialog title={email.subject} size="wide" onClose={requestClose}
        nav={{ index: r.ids.indexOf(email.id), total: r.ids.length, noun: "email", onNavigate: (d) => dispatch({ type: "email-move", dir: d === "next" ? 1 : -1 }) }}>
        {email.status === "To review"
          ? <OpenEmail key={`open-${email.id}`} email={email} drafts={drafts.current} />
          : <DecidedEmail key={`done-${email.id}`} email={email} />}
        {confirming && (
          <DiscardDialog title="Discard what you haven't recorded?" items={confirming}
            body="You've made choices on these emails, but nothing has been recorded. Closing discards those choices; the emails stay in Email Review."
            keepLabel="Keep reviewing" discardLabel="Discard and close"
            onKeep={() => setConfirming(null)} onDiscard={() => { setConfirming(null); close(); }} />
        )}
      </WizardDialog>
    </CloseCtx.Provider>
  );
};

function candidateOf(email: InboundEmail, related: string, matters: { id: string; name: string; number: string; firm: string }[]): MatchCandidate | undefined {
  if (related.startsWith("lookup:")) {
    const m = matters.find((x) => x.id === related.slice(7));
    return m ? { kind: "Matter", id: m.id, name: m.name, detail: `${m.number} · ${m.firm}`, confidence: 1, reason: "Chosen with Look up another record", matterId: m.id } : undefined;
  }
  return email.candidates.find((c) => c.id === related);
}

function stepsFor(email: InboundEmail, d: Draft, filesToMatter: boolean, notMatter: boolean): StepDef[] {
  return [
    { id: "related", label: "Related to", kind: "related" },
    ...(filesToMatter && email.fields.length ? [{ id: "fields", label: `Field updates (${email.fields.length})`, kind: "fields" as Kind }] : []),
    ...(filesToMatter && email.tasks.length ? [{ id: "tasks", label: `Tasks (${email.tasks.length})`, kind: "tasks" as Kind }] : []),
    ...(notMatter ? [] : [{ id: "next", label: "Next steps", kind: "next" as Kind },
      ...d.followOns.map((f): StepDef => ({ id: foKey(f), label: FOLLOW_ONS[f].label, kind: "followOn", ref: f }))]),
    { id: "confirm", label: "Confirm", kind: "confirm" },
  ];
}

const OpenEmail: React.FC<{ email: InboundEmail; drafts: Map<string, Draft> }> = ({ email, drafts }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const close = React.useContext(CloseCtx);
  const [d, setD] = React.useState<Draft>(() => drafts.get(email.id) ?? {
    at: "related", related: email.candidates[0]?.confidence >= 0.85 && !(email.candidates[1] && email.candidates[1].kind !== "Contact" && email.candidates[1].confidence >= 0.75) ? email.candidates[0].id : "",
    lookup: "", notMatter: {}, followOns: [], values: {}, skipped: [],
    fields: Object.fromEntries(email.fields.map((f) => [f.id, { verdict: "leave" as Verdict, value: f.to }])),
    tasks: Object.fromEntries(email.tasks.map((t) => [t.id, { verdict: "leave" as Verdict, values: { name: t.name, due: t.due, assignee: t.assignee } }])),
  });
  React.useEffect(() => { drafts.set(email.id, d); }, [d, drafts, email.id]);
  const edit = (fn: (p: Draft) => Draft) => setD((p) => ({ ...fn(p), touched: true }));
  const cand = candidateOf(email, d.related, state.matters);
  const notMatter = d.related === "none";
  const filesToMatter = !!cand?.matterId;
  const steps = stepsFor(email, d, filesToMatter, notMatter);
  const cur = Math.max(0, steps.findIndex((x) => x.id === d.at));
  const step = steps[cur];
  const isLast = step.kind === "confirm";
  const matter = cand?.matterId ? state.matters.find((m) => m.id === cand.matterId) : undefined;
  const chosen = d.followOns.filter((f) => !d.skipped.includes(foKey(f)));
  const drId = nextDecisionId(state);
  const frame: FrameStep[] = steps.map((x, i) => ({ id: x.id, label: x.label, state: i === cur ? "active" : i > cur ? "pending" : d.skipped.includes(x.id) ? "skipped" : "done" }));
  const go = (i: number) => setD((p) => ({ ...p, at: steps[Math.max(0, Math.min(i, steps.length - 1))].id }));
  const advance = (skip?: boolean) => (skip ? edit : setD)((p) => {
    const skipped = skip ? [...p.skipped.filter((x) => x !== step.id), step.id] : p.skipped.filter((x) => x !== step.id);
    const next = stepsFor(email, { ...p, skipped }, filesToMatter, notMatter);
    const i = next.findIndex((x) => x.id === step.id);
    return { ...p, skipped, at: next[Math.min(i + 1, next.length - 1)].id };
  });
  const toggleFollowOn = (id: string) => edit((p) => {
    const on = p.followOns.includes(id);
    const plan = NEXT_STEPS.email;
    const key = foKey(id);
    const defaults: Record<string, Record<string, string>> = {
      reply: { to: `${email.from} <${email.fromEmail}>`, subject: `Re: ${email.subject}`,
        body: `Dear ${email.from},\n\nThank you — received${matter ? ` and filed to ${matter.name}` : ""}. We'll come back to you shortly.\n\nKind regards,\nMaria Reyes\nLegal Operations` },
      "add-todo": { title: `Follow up: ${email.subject}`, assignee: "Maria Reyes (me)", due: "8 Oct" },
      "create-event": { title: `Discuss: ${email.subject}`, date: "8 Oct, 10:00", attendees: email.from },
      "assign-work": { assignee: "J. Ortiz", description: `Handle “${email.subject}” from ${email.from}${matter ? ` on ${matter.name}` : ""}.` },
    };
    return { ...p, skipped: p.skipped.filter((x) => x !== key),
      followOns: on ? p.followOns.filter((x) => x !== id) : plan.filter((x) => x === id || p.followOns.includes(x)),
      values: on || p.values[key] ? p.values : { ...p.values, [key]: defaults[id] } };
  });

  const relatedValid = notMatter ? !!d.notMatter.reason && (d.notMatter.reason !== "Other" || !!d.notMatter.note?.trim()) : !!cand;
  const canAdvance = step.kind === "related" ? relatedValid
    : step.kind === "followOn" ? paramsValid(FOLLOW_ONS[step.ref!].params, d.values[step.id] ?? {})
    : step.kind === "confirm" ? relatedValid : true;

  const choice = (): EmailChoice => ({
    file: cand && !notMatter ? { candidateId: d.related } : undefined,
    notMatter: notMatter ? { reason: d.notMatter.reason, note: d.notMatter.note } : undefined,
    fields: filesToMatter && !d.skipped.includes("fields") ? email.fields.filter((f) => !f.gatedBy && d.fields[f.id].verdict !== "leave")
      .map((f) => ({ id: f.id, verdict: d.fields[f.id].verdict as "apply" | "reject", value: d.fields[f.id].value })) : [],
    tasks: filesToMatter && !d.skipped.includes("tasks") ? email.tasks.filter((t) => d.tasks[t.id].verdict !== "leave")
      .map((t) => ({ id: t.id, verdict: d.tasks[t.id].verdict === "apply" ? "create" as const : "reject" as const, values: d.tasks[t.id].values })) : [],
    followOns: notMatter ? [] : chosen.map((f) => ({ id: f, values: d.values[foKey(f)] ?? {} })),
  });

  let body: React.ReactNode = null;
  if (step.kind === "related") {
    const options = [...email.candidates.map((c) => c.id), "lookup", "none"];
    const value = d.related.startsWith("lookup:") ? "lookup" : d.related;
    body = (
      <>
        <Head title="Related to" sub={email.candidates.length
          ? "Which record does this email belong to? The suggestions are ranked by the association engine; each says why it matched."
          : "The association engine found nothing it trusts. Look the record up, or say it isn't matter work."} />
        <RadioGroup aria-label="Related to" value={value} className={s.options}
          onChange={(_e, v) => { if (!options.includes(v.value)) return; edit((p) => ({ ...p, related: v.value === "lookup" ? (p.lookup ? `lookup:${p.lookup}` : "lookup:") : v.value })); }}>
          {email.candidates.map((c) => (
            <div key={c.id} className={mergeClasses(s.option, d.related === c.id && s.optionOn)}>
              <Radio className={s.optionRadio} value={c.id} label={{ children: (
                <span className={s.optionLabel}>
                  <span className={s.optionTitle}>
                    <Text weight="semibold">{c.name}</Text>
                    <Badge size="small" appearance="outline" color="informative">{c.kind}</Badge>
                    <Badge size="small" appearance="tint" color={c.confidence >= 0.85 ? "brand" : "warning"}>{pct(c.confidence)} match</Badge>
                  </span>
                  <Caption1 className={s.muted}>{c.detail} · why: {c.reason}</Caption1>
                </span>
              ) }} />
              {d.related === c.id && !c.matterId && (
                <div className={s.optionBody}>
                  <Caption1 className={s.muted}>A {c.kind.toLowerCase()} has no matter: field updates and tasks need one, and no rule will read this email.</Caption1>
                </div>
              )}
            </div>
          ))}
          <div className={mergeClasses(s.option, value === "lookup" && s.optionOn)}>
            <Radio className={s.optionRadio} value="lookup" label={{ children: <span className={s.optionLabel}><Text weight="semibold">Another record</Text><Caption1 className={s.muted}>Look up a matter by name or number.</Caption1></span> }} />
            {value === "lookup" && (
              <div className={s.optionBody} onChange={(e) => e.stopPropagation()}>
                <Field label="Matter">
                  <Combobox placeholder="Find a matter…" value={state.matters.find((m) => m.id === d.lookup)?.name ?? undefined}
                    onOptionSelect={(_e, o) => edit((p) => ({ ...p, lookup: o.optionValue ?? "", related: `lookup:${o.optionValue ?? ""}` }))}>
                    {state.matters.map((m) => <Option key={m.id} value={m.id} text={m.name}>{m.number} · {m.name} — {m.firm}</Option>)}
                  </Combobox>
                </Field>
              </div>
            )}
          </div>
          <div className={mergeClasses(s.option, notMatter && s.optionOn)}>
            <Radio className={s.optionRadio} value="none" label={{ children: <span className={s.optionLabel}><Text weight="semibold">Not matter work</Text><Caption1 className={s.muted}>Closes the email without filing it. Recorded with a reason; never counted toward suppression.</Caption1></span> }} />
            {notMatter && (
              <div className={s.optionBody} onChange={(e) => e.stopPropagation()}>
                <Fields params={[
                  { id: "reason", label: "Why", kind: "radio", required: true, options: NOT_MATTER_REASONS },
                  { id: "note", label: "Detail", kind: "text", required: false, requiredWhen: { param: "reason", equals: "Other" } },
                ]} values={d.notMatter} onValues={(v) => edit((p) => ({ ...p, notMatter: v }))} compact />
              </div>
            )}
          </div>
        </RadioGroup>
      </>
    );
  }

  if (step.kind === "fields") {
    body = (
      <>
        <Head title="Field updates" sub={`Suggested from the email for ${matter?.name}. Apply, reject, or leave for later — nothing changes until you record. Skip leaves them all for later.`} />
        {email.fields.map((f) => {
          const v = d.fields[f.id];
          return (
            <div key={f.id} className={s.proposal}>
              <div className={s.propHead}>
                <Text weight="semibold">{f.field}</Text>
                <Badge size="small" appearance="tint" color={f.confidence >= 0.8 ? "brand" : "warning"}>{pct(f.confidence)}</Badge>
              </div>
              <Caption1 className={s.quote}>“{f.cite}”</Caption1>
              {f.gatedBy ? (
                <MessageBar intent="info" layout="multiline">
                  <MessageBarBody>
                    <MessageBarTitle>Not a field update</MessageBarTitle>
                    The budget changes through “{ACTIONS[f.gatedBy].label}” — a gated action that records a budget revision. Changing the field here would
                    bypass the gate and leave no revision for the “Change without budget revision” rule to read. Filing this email puts it in front of that rule.
                  </MessageBarBody>
                </MessageBar>
              ) : (
                <>
                  <div className={s.change}>
                    <Text size={200} className={s.was}>{f.from}</Text>
                    <Text size={200}>→</Text>
                    <Input aria-label={`New ${f.field}`} value={v.value} disabled={v.verdict !== "apply"}
                      onChange={(_e, x) => edit((p) => ({ ...p, fields: { ...p.fields, [f.id]: { ...p.fields[f.id], value: x.value } } }))} />
                  </div>
                  <RadioGroup layout="horizontal" aria-label={`${f.field}: what to do`} value={v.verdict}
                    onChange={(_e, x) => edit((p) => ({ ...p, fields: { ...p.fields, [f.id]: { ...p.fields[f.id], verdict: x.value as Verdict } } }))}>
                    <Radio value="apply" label="Apply" /><Radio value="reject" label="Reject" /><Radio value="leave" label="Leave for later" />
                  </RadioGroup>
                </>
              )}
            </div>
          );
        })}
      </>
    );
  }

  if (step.kind === "tasks") {
    body = (
      <>
        <Head title="Tasks" sub={`Suggested from the email, on ${matter?.name}. Create, reject, or leave for later. For anything else, add a Next step.`} />
        {email.tasks.map((t) => {
          const v = d.tasks[t.id];
          const set = (k: string, val: string) => edit((p) => ({ ...p, tasks: { ...p.tasks, [t.id]: { ...p.tasks[t.id], values: { ...p.tasks[t.id].values, [k]: val } } } }));
          return (
            <div key={t.id} className={s.proposal}>
              <Text weight="semibold">{v.values.name}</Text>
              <Caption1 className={s.quote}>“{t.cite}”</Caption1>
              <RadioGroup layout="horizontal" aria-label={`${t.name}: what to do`} value={v.verdict}
                onChange={(_e, x) => edit((p) => ({ ...p, tasks: { ...p.tasks, [t.id]: { ...p.tasks[t.id], verdict: x.value as Verdict } } }))}>
                <Radio value="apply" label="Create" /><Radio value="reject" label="Reject" /><Radio value="leave" label="Leave for later" />
              </RadioGroup>
              {v.verdict === "apply" && (
                <>
                  <Field label="Task"><Input value={v.values.name} onChange={(_e, x) => set("name", x.value)} /></Field>
                  <div className={s.two}>
                    <Field label="Due"><Select value={v.values.due} onChange={(_e, x) => set("due", x.value)}>{DUES.map((o) => <option key={o}>{o}</option>)}</Select></Field>
                    <Field label="Assigned to"><Select value={v.values.assignee} onChange={(_e, x) => set("assignee", x.value)}>{PEOPLE.map((o) => <option key={o}>{o}</option>)}</Select></Field>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </>
    );
  }

  if (step.kind === "next") {
    body = (
      <FollowOnGrid
        cards={NEXT_STEPS.email.map((id) => ({ id, label: FOLLOW_ONS[id].label, description: FOLLOW_ONS[id].description, icon: ICON[id] }))}
        selected={d.followOns} onToggle={toggleFollowOn}
        subtitle={`Optionally reply, or add follow-on work${matter ? ` on ${matter.name}` : ""}. Each adds a step; they run when you record.`}
        emptyHint="No follow-on actions selected — click Next to confirm." />
    );
  }

  if (step.kind === "followOn") {
    const def = FOLLOW_ONS[step.ref!];
    body = (
      <>
        <Head title={def.label} sub={def.description} />
        <div className={s.options}>
          <Fields params={def.params} values={d.values[step.id] ?? {}} onValues={(v) => edit((p) => ({ ...p, values: { ...p.values, [step.id]: v } }))} />
        </div>
      </>
    );
  }

  if (step.kind === "confirm") {
    const c = choice();
    const rows = [
      { key: "rel", label: "Related to", done: !notMatter, detail: notMatter ? `Not matter work — ${d.notMatter.reason}` : `Files to ${cand?.name} (${cand?.kind.toLowerCase()})` },
      ...(filesToMatter ? email.fields.map((f) => ({ key: f.id, label: f.field, done: d.fields[f.id].verdict === "apply" && !f.gatedBy && !d.skipped.includes("fields"),
        detail: f.gatedBy ? "Not here — use Revise budget" : d.skipped.includes("fields") || d.fields[f.id].verdict === "leave" ? "Left for later — stays a suggestion"
          : d.fields[f.id].verdict === "reject" ? "Rejected" : `${f.from} → ${d.fields[f.id].value}` })) : []),
      ...(filesToMatter ? email.tasks.map((t) => ({ key: t.id, label: "Task", done: d.tasks[t.id].verdict === "apply" && !d.skipped.includes("tasks"),
        detail: d.skipped.includes("tasks") || d.tasks[t.id].verdict === "leave" ? `“${t.name}” — left for later` : d.tasks[t.id].verdict === "reject" ? `“${t.name}” — rejected`
          : `“${d.tasks[t.id].values.name}” · ${d.tasks[t.id].values.assignee} · due ${d.tasks[t.id].values.due}` })) : []),
      ...(notMatter ? [] : d.followOns.map((f) => ({ key: foKey(f), label: FOLLOW_ONS[f].label, done: chosen.includes(f),
        detail: chosen.includes(f) ? followOnSummary(f, d.values[foKey(f)] ?? {}) : "Skipped — won't be sent or created" }))),
    ];
    const preview: DecisionRecord = {
      id: drId, at: state.clock, matterId: cand?.matterId ?? "", flagIds: [], kind: notMatter ? "Dismissed" : "Authorized", recordClass: notMatter ? "Dismissal" : "Judgement",
      proposed: notMatter ? "Not matter work" : `File to ${cand?.name}`, because: `${email.from}'s email of ${fmtDate(email.received)}, “${email.subject}”, had no confirmed match.`,
      policyCode: "POL-EMAIL-MATCH", policyVersion: 1, gate: "Your review — recorded, no approval", decidedBy: ME.name, role: ME.role, outcome: "Written when you record",
      reason: notMatter ? d.notMatter.reason : undefined, actionRef: notMatter ? null : "file-email",
      factSnapshot: [`Classified ${email.triage.category} (confidence ${email.triage.confidence})`, ...email.candidates.map((x) => `Candidate: ${x.name} ${pct(x.confidence)} — ${x.reason}`)],
      followOns: c.followOns.map((f) => ({ id: f.id, label: FOLLOW_ONS[f.id].label, summary: followOnSummary(f.id, f.values), values: f.values })), emailId: email.id,
    };
    body = (
      <>
        <Head title="Confirm" sub={<>Nothing has happened yet. Recording does the ✓ rows and writes <strong>{drId}</strong> to the Decision Record.</>} />
        <div className={s.summary} role="list" aria-label="What recording does">
          {rows.map((x) => (
            <div key={x.key} role="listitem" className={s.sumRow}>
              {x.done ? <CheckmarkCircleFilled className={s.ok} aria-label="Will run" /> : <SubtractCircleRegular className={s.skip} aria-label="Not done" />}
              <Text weight={x.done ? "semibold" : "regular"} className={x.done ? undefined : s.muted}>{x.label}</Text>
              <Caption1 className={s.muted}>{x.detail}</Caption1>
            </div>
          ))}
        </div>
        <Caption1 className={s.muted}>Recorded as <strong>{notMatter ? "Dismissal" : "Judgement"}</strong> — {RECORD_CLASS_TEXT[notMatter ? "Dismissal" : "Judgement"].split(" — ")[1]}
          {notMatter ? " A wrong match judges our matching, not a rule — it never counts toward suppression." : ""}</Caption1>
        {filesToMatter && RULE_CATEGORIES.includes(email.triage.category) && (
          <MessageBar intent="info" layout="multiline">
            <MessageBarBody>
              <MessageBarTitle>A rule reads this email once it's filed</MessageBarTitle>
              It's classified {email.triage.category}. On {matter?.name}, the “Change without budget revision” rule will evaluate it as soon as you record.
            </MessageBarBody>
          </MessageBar>
        )}
        <Disclosure label="Preview the Decision Record entry"><DecisionEntry record={preview} preview /></Disclosure>
      </>
    );
  }

  const skippable = step.kind === "fields" || step.kind === "tasks" || step.kind === "followOn";
  return (
    <>
      <div className={s.main}>
        <WizardStepper steps={frame} />
        <Reader email={email} />
        <div className={s.content}>{body}</div>
      </div>
      <WizardFooter
        start={<Button appearance="secondary" onClick={close}>Cancel</Button>}
        end={
          <>
            {skippable && <Button appearance="transparent" onClick={() => advance(true)}>Skip</Button>}
            {cur > 0 && <Button appearance="secondary" onClick={() => go(cur - 1)}>Back</Button>}
            <Button appearance="primary" disabled={!canAdvance}
              onClick={isLast ? () => dispatch({ type: "record-email", emailId: email.id, choice: choice() }) : () => advance()}>
              {isLast ? (notMatter ? "Record — not matter work" : "File & record") : "Next"}
            </Button>
          </>
        } />
    </>
  );
};

const Head: React.FC<{ title: string; sub?: React.ReactNode }> = ({ title, sub }) => {
  const s = useStyles();
  return (
    <div className={s.head}>
      <Text as="h2" size={500} weight="semibold">{title}</Text>
      {sub && <Text size={200} className={s.muted}>{sub}</Text>}
    </div>
  );
};

// ── A reviewed email: the same wizard, read-only ─────────────────────────────────────

const DecidedEmail: React.FC<{ email: InboundEmail }> = ({ email }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const close = React.useContext(CloseCtx);
  const dr = state.decisions.find((x) => x.id === email.decisionId);
  const steps = dr?.steps ?? [];
  const [cur, setCur] = React.useState(1); // opens on the record — the summary of a decided email
  const ids = state.emailReview?.ids ?? [email.id];
  const i = ids.indexOf(email.id);
  const left = ids.filter((id) => state.emails.find((e) => e.id === id)?.status === "To review");
  const nextOpen = [...ids.slice(i + 1), ...ids.slice(0, i)].find((id) => left.includes(id));
  const recorded = state.emailReview?.recorded;
  const just = !!recorded && recorded.drId === dr?.id;
  const barRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { if (just) barRef.current?.focus(); }, [just]);
  const frame: FrameStep[] = [
    { id: "what", label: "What was done", state: cur === 0 ? "active" : "done" },
    { id: "record", label: "Decision record", state: cur === 1 ? "active" : "done" },
  ];
  const filed = email.status === "Filed";
  const when = dr ? `${fmtDate(dr.at)} ${fmtTime(dr.at)}` : "";
  return (
    <>
      <div className={s.main}>
        <WizardStepper steps={frame} />
        <Reader email={email} />
        <div className={s.content}>
          <div className={s.bars}>
            <MessageBar ref={barRef} tabIndex={-1} intent={just || filed ? "success" : "info"} layout="multiline" aria-live="polite">
              <MessageBarBody>
                <MessageBarTitle>{just ? "Recorded" : filed ? "Filed" : "Not matter work"}</MessageBarTitle>
                {dr?.outcome} · {dr?.id} · {dr?.recordClass} · {dr?.decidedBy}, {when}
                {just ? (left.length ? ` · ${left.length} ${left.length === 1 ? "email" : "emails"} left to review` : " · that was the last email to review") : ""}
              </MessageBarBody>
            </MessageBar>
            {just && recorded?.raised && (
              <MessageBar intent="warning" layout="multiline">
                <MessageBarBody>
                  <MessageBarTitle>{recorded.raised.includes("worklist") ? "A rule now holds" : "Rule checked"}</MessageBarTitle>
                  {recorded.raised}
                  {recorded.raised.includes("worklist") && (
                    <> <ObjectLink onClick={() => { dispatch({ type: "email-close" }); dispatch({ type: "set", patch: { workspaceTab: "worklist" } }); }}>See it on the worklist</ObjectLink></>
                  )}
                </MessageBarBody>
              </MessageBar>
            )}
          </div>
          {cur === 0 && (
            <>
              <Head title="What was done" sub="As recorded. Left-for-later suggestions stay on the email." />
              <div className={s.summary} role="list" aria-label="What was done">
                {steps.map((x) => (
                  <div key={x.actionRef} role="listitem" className={s.sumRow}>
                    {x.status === "done" ? <CheckmarkCircleFilled className={s.ok} aria-label="Done" /> : <SubtractCircleRegular className={s.skip} aria-label="Not done" />}
                    <Text weight={x.status === "done" ? "semibold" : "regular"} className={x.status === "done" ? undefined : s.muted}>{x.label}</Text>
                    <Caption1 className={s.muted}>{x.outcome}</Caption1>
                  </div>
                ))}
                {(dr?.followOns ?? []).map((f) => (
                  <div key={f.id} role="listitem" className={s.sumRow}>
                    <CheckmarkCircleFilled className={s.ok} aria-label="Done" />
                    <Text weight="semibold">{f.label}</Text>
                    <Caption1 className={s.muted}>{f.summary}</Caption1>
                  </div>
                ))}
              </div>
            </>
          )}
          {cur === 1 && dr && (
            <>
              <Head title="Decision record" sub="Append-only. A correction is a new entry, never an edit." />
              <DecisionEntry record={dr} />
            </>
          )}
        </div>
      </div>
      <WizardFooter
        start={<Button appearance="secondary" onClick={close}>Close</Button>}
        end={
          <>
            {cur > 0 && <Button appearance="secondary" onClick={() => setCur(0)}>Back</Button>}
            {cur === 0 ? <Button appearance="primary" onClick={() => setCur(1)}>Next</Button>
              : nextOpen ? <Button appearance="primary" onClick={() => dispatch({ type: "email-go", emailId: nextOpen })}>Next email</Button>
                : <Button appearance="primary" onClick={close}>Done</Button>}
          </>
        } />
    </>
  );
};
