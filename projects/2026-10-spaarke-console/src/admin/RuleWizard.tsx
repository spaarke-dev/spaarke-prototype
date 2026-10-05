// Writing a rule — the same wizard shell as deciding, for the person who authors what the worklist is made of.
//
//   Basics → Condition → Wording → Actions → Scope & noise → Test → Save
//
// Each step carries one guarantee from the spec, enforced where the author is, not discovered later:
//   Condition  the closed rule-type set (FR-05) and a body that compiles to one Dataverse filter (CM-3) — refused, not saved (FR-08)
//   Wording    a rule may only say what it tested (§0.3): a field the condition doesn't read can't be put in the sentence
//   Actions    the decision plan the wizard will be fed (finding 30 — no schema home yet)
//   Test       a dry run over current data before anything is saved (criterion 1 is "no deployment", not "no testing")
//   Save       a new rule saves disabled (FR-10); a new version is immutable and supersedes the old one's open items (FR-16)
import * as React from "react";
import {
  Badge, Button, Caption1, Checkbox, Field, Input, MessageBar, MessageBarBody, MessageBarTitle, Radio, RadioGroup, Select, Switch, Text,
  Textarea, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import { AddRegular, CheckmarkCircleRegular, DeleteRegular, FlashRegular } from "@fluentui/react-icons";
import type { Lane, Policy, PolicyVersion, RuleClause, RuleType, Severity, SubjectType } from "../model/types";
import { ACTIONS, DISMISS_REASONS, DISMISS_WORK_REASONS, FOLLOW_ONS } from "../model/mockData";
import { excludes, readableTokens, unreadTokens } from "../model/derive";
import { useConsole } from "../model/store";
import { SectionLabel } from "../ui/bits";
import { DiscardDialog, WizardDialog, WizardFooter, WizardMain, WizardStepper, type FrameStep } from "../wizard/WizardFrame";
import {
  ENTITIES, LANE_ACTIONS, PLANS, RULE_TYPES, SUBJECT_TYPES, clauseFormal, clauseText, dryRun, entity, fillSample, validateBody, type DryRun,
} from "./catalog";

type StepId = "basics" | "condition" | "wording" | "actions" | "scope" | "test" | "save";
const STEPS: { id: StepId; label: string }[] = [
  { id: "basics", label: "Basics" }, { id: "condition", label: "Condition" }, { id: "wording", label: "Wording" }, { id: "actions", label: "Actions" },
  { id: "scope", label: "Scope & noise" }, { id: "test", label: "Test" }, { id: "save", label: "Save" },
];
const SCOPES = ["All matters", "Litigation matters", "Regulatory matters", "Your own To Dos"];

interface Draft {
  at: StepId;
  name: string; shortName: string; code: string; lane: Lane; subjectType: SubjectType; severity: Severity;
  ruleType: RuleType; clauses: RuleClause[];
  headline: string; message: string;
  actions: string[]; nextSteps: string[];
  scope: string; priority: string; confidence: string; counts: boolean; quietDays: string;
  enableNow: boolean;
  test: DryRun | null;
  touched?: boolean;
}

const defaultClause = (type: RuleType, lane: Lane): RuleClause =>
  type === "Existence" ? { id: "1", quantifier: "exists", entity: "Communication", where: ["on this matter"], windowDays: 30, reads: entity("Communication").reads }
    : type === "Switch" ? { id: "1", quantifier: "compare", entity: "Communication", where: [], measure: "Association resolved", op: "<=", value: "No", reads: entity("Communication").reads }
      : lane === "Do" ? { id: "1", quantifier: "compare", entity: "Task", where: ["status Open"], measure: "Days past due", op: ">=", value: "1", reads: entity("Task").reads }
        : { id: "1", quantifier: "compare", entity: "Matter", where: [], measure: "Invoiced to date ÷ budget", op: ">=", value: "1.15", reads: entity("Matter").reads };

const useStyles = makeStyles({
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  muted: { color: tokens.colorNeutralForeground3 },
  form: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, maxWidth: "680px" },
  two: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.spacingHorizontalM },
  three: { display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: tokens.spacingHorizontalM },
  clause: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge },
  clauseHead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  spacer: { flex: 1 },
  checks: { display: "flex", flexWrap: "wrap", columnGap: tokens.spacingHorizontalL },
  code: { fontFamily: tokens.fontFamilyMonospace, color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, wordBreak: "break-word" },
  tokens: { display: "flex", flexWrap: "wrap", gap: tokens.spacingHorizontalXS },
  preview: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusMedium },
  stepperBox: { display: "flex", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium, overflow: "hidden", alignSelf: "flex-start" },
  rows: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium, overflow: "hidden" },
  row: { display: "grid", gridTemplateColumns: "minmax(140px, 200px) minmax(0, 1fr) auto", columnGap: tokens.spacingHorizontalM, alignItems: "start",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke3),
    ":last-child": { ...shorthands.borderBottom("0px", "solid", "transparent") } },
  kv: { display: "grid", gridTemplateColumns: "140px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, rowGap: tokens.spacingVerticalS },
  ok: { color: tokens.colorStatusSuccessForeground1 },
});

const Head: React.FC<{ title: string; sub: React.ReactNode }> = ({ title, sub }) => {
  const s = useStyles();
  return (
    <div className={s.head}>
      <Text as="h2" size={500} weight="semibold">{title}</Text>
      <Text size={200} className={s.muted}>{sub}</Text>
    </div>
  );
};

export const RuleWizard: React.FC<{ code?: string; onClose: () => void }> = ({ code, onClose }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const existing = code ? state.policies.find((p) => p.code === code) : undefined;
  const current = existing?.versions[existing.versions.length - 1];
  const nextV = (current?.version ?? 0) + 1;
  const [confirming, setConfirming] = React.useState(false);
  const [d, setD] = React.useState<Draft>(() => existing ? {
    at: "basics", name: existing.name, shortName: existing.shortName, code: existing.code, lane: existing.lane, subjectType: existing.subjectType,
    severity: existing.severity, ruleType: existing.ruleType, clauses: current?.clauses ?? [defaultClause(existing.ruleType, existing.lane)],
    headline: current?.headline ?? existing.shortName, message: current?.message ?? existing.name,
    actions: current?.plan?.actions ?? PLANS[existing.code]?.actions ?? [], nextSteps: current?.plan?.nextSteps ?? PLANS[existing.code]?.nextSteps ?? [],
    scope: existing.scope, priority: String(existing.priority), confidence: current?.confidence ? String(current.confidence) : "",
    counts: existing.countsTowardSuppression, quietDays: String(existing.suppression.windowDays), enableNow: existing.enabled, test: null,
  } : {
    at: "basics", name: "", shortName: "", code: "POL-", lane: "Decide", subjectType: "Matter", severity: "medium",
    ruleType: "Existence", clauses: [defaultClause("Existence", "Decide")], headline: "", message: "",
    actions: [], nextSteps: ["add-todo", "send-email"], scope: "All matters", priority: "500", confidence: "", counts: true, quietDays: "14", enableNow: false, test: null,
  });
  // Any change after a test run invalidates it — you test what you save.
  const edit = (patch: Partial<Draft>) => setD((p) => ({ ...p, ...patch, touched: true, test: "test" in patch ? patch.test! : null }));
  const cur = STEPS.findIndex((x) => x.id === d.at);
  const step = STEPS[cur];
  const frame: FrameStep[] = STEPS.map((x, i) => ({ id: x.id, label: x.label, state: i === cur ? "active" : i < cur ? "done" : "pending" }));
  const bodyErrors = validateBody(d.ruleType, d.clauses);
  const unread = [...new Set([...unreadTokens(d.headline, d.clauses), ...unreadTokens(d.message, d.clauses)])];
  const readsClassification = d.clauses.some((c) => c.entity === "Communication" && c.where.some((w) => w.startsWith("classified")));
  const codeTaken = !existing && state.policies.some((p) => p.code === d.code.trim());
  const valid: Record<StepId, boolean> = {
    basics: !!d.name.trim() && !!d.shortName.trim() && /^POL-[A-Z0-9-]{2,}$/.test(d.code.trim()) && !codeTaken,
    condition: bodyErrors.length === 0,
    wording: !!d.headline.trim() && !!d.message.trim() && unread.length === 0,
    actions: d.actions.length > 0,
    scope: Number.isFinite(Number(d.priority)) && Number(d.priority) > 0 && (!readsClassification || (Number(d.confidence) > 0 && Number(d.confidence) < 1)),
    test: !!d.test,
    save: true,
  };
  const requestClose = () => (d.touched ? setConfirming(true) : onClose());
  const go = (i: number) => setD((p) => ({ ...p, at: STEPS[Math.max(0, Math.min(i, STEPS.length - 1))].id }));
  // Choosing a measure picks its entity; changing the entity resets what only made sense for the old one.
  const setClause = (i: number, c: Partial<RuleClause>) => edit({ clauses: d.clauses.map((x, j) => {
    if (j !== i) return x;
    const next = { ...x, ...c };
    const ent = c.entity ?? (c.measure ? ENTITIES.find((e) => e.measures?.includes(c.measure!))?.name : undefined);
    if (ent && ent !== x.entity) {
      next.entity = ent;
      next.where = [];
      next.reads = entity(ent).reads;
      if (x.quantifier === "compare" && !c.measure) next.measure = entity(ent).measures?.[0];
    }
    return next;
  }) });

  const save = () => {
    const reads = [...new Set(d.clauses.flatMap((c) => c.entity === "Communication" ? ["exchange"] : c.entity === "Matter" ? ["legaltracker", "spaarke"] : ["spaarke"]))];
    const version: PolicyVersion = {
      version: nextV, from: state.clock, summary: d.clauses.map(clauseText).join(" AND "), clauses: d.clauses, headline: d.headline, message: d.message,
      confidence: readsClassification ? Number(d.confidence) : undefined, plan: { actions: d.actions, nextSteps: d.nextSteps },
    };
    const policy: Policy = {
      ...(existing ?? { status: "In force" as const, acted: 0, dismissed: 0, versions: [] }),
      code: d.code.trim(), name: d.name.trim(), shortName: d.shortName.trim(), enabled: existing ? existing.enabled : d.enableNow, lane: d.lane, subjectType: d.subjectType,
      workType: d.lane === "Do" ? (["chase-response", "extend-response"].includes(d.actions[0]) ? "await" : "finish") : existing?.workType,
      priority: Number(d.priority), scope: d.scope, countsTowardSuppression: d.counts, ruleType: d.ruleType, severity: d.severity, reads,
      shape: existing?.shape ?? (d.ruleType === "Threshold" ? (d.lane === "Do" ? "Temporal" : "Threshold") : d.clauses.length > 1 ? "Correlation" : "Deviation"),
      suppression: { windowDays: Number(d.quietDays) || 0, maxDismissals: 3, suppressDays: 30, reRaiseOn: existing?.suppression.reRaiseOn ?? "—" },
    };
    dispatch({ type: "policy-save", policy, version, isNew: !existing, raise: d.test?.raise.filter((r) => !r.already && !r.suppressed).map((r) => r.matterId) });
    onClose();
  };

  let body: React.ReactNode = null;
  if (step.id === "basics") {
    body = (
      <>
        <Head title={existing ? `New version of “${existing.shortName}”` : "New rule"} sub={existing
          ? `You're writing v${nextV}. v${current?.version} stays readable and immutable — items it raised keep citing it.`
          : "A rule declares a condition over data Spaarke holds. When it holds, the evaluator raises a work item; a person decides it in the wizard."} />
        <div className={s.form}>
          <Field label="Name" required hint="Says exactly what the condition tests — nothing more. Shown under “How this was determined”.">
            <Input value={d.name} onChange={(_e, v) => edit({ name: v.value })} placeholder="e.g. Matter opened with no budget after 5 days" />
          </Field>
          <div className={s.two}>
            <Field label="Short label" required hint="What the worklist row shows."><Input value={d.shortName} onChange={(_e, v) => edit({ shortName: v.value })} placeholder="No budget set" /></Field>
            <Field label="Code" required validationMessage={codeTaken ? "That code is taken." : undefined} hint={existing ? "Fixed — the rule's identity." : "POL- and capitals. Fixed once saved."}>
              <Input value={d.code} disabled={!!existing} onChange={(_e, v) => edit({ code: v.value.toUpperCase() })} />
            </Field>
          </div>
          <Field label="Lane" required>
            <RadioGroup value={d.lane} disabled={!!existing} onChange={(_e, v) => edit({ lane: v.value as Lane, actions: [], clauses: [defaultClause(d.ruleType, v.value as Lane)] })}>
              <Radio value="Decide" label="Decide — a judgement the rule asks someone to make" />
              <Radio value="Do" label="Do — work Spaarke already holds that has slipped" />
            </RadioGroup>
          </Field>
          <div className={s.two}>
            <Field label="About" hint="The subject each work item is about. Rows still group by matter.">
              <Select value={d.subjectType} onChange={(_e, v) => edit({ subjectType: v.value as SubjectType })}>{SUBJECT_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
            </Field>
            <Field label="Severity">
              <Select value={d.severity} onChange={(_e, v) => edit({ severity: v.value as Severity })}>{["high", "medium", "low"].map((t) => <option key={t}>{t}</option>)}</Select>
            </Field>
          </div>
        </div>
      </>
    );
  }

  if (step.id === "condition") {
    body = (
      <>
        <Head title="Condition" sub="What must be true for the rule to raise an item. Clauses are ANDed; none can use a value from another — so the whole condition is one Dataverse filter." />
        <Field label="Rule type" hint="A closed set — adding a type is a code change with review.">
          <RadioGroup value={d.ruleType} layout="horizontal" onChange={(_e, v) => edit({ ruleType: v.value as RuleType, clauses: [defaultClause(v.value as RuleType, d.lane)] })}>
            {RULE_TYPES.map((t) => <Radio key={t.value} value={t.value} label={t.label} />)}
          </RadioGroup>
        </Field>
        <Caption1 className={s.muted}>{RULE_TYPES.find((t) => t.value === d.ruleType)!.hint}</Caption1>
        {d.clauses.map((c, i) => {
          const e = ENTITIES.find((x) => x.name === c.entity)!;
          return (
            <div key={i} className={s.clause} aria-label={`Clause ${i + 1}`}>
              <div className={s.clauseHead}>
                <Text weight="semibold">Clause {i + 1}</Text>
                <div className={s.spacer} />
                {d.clauses.length > 1 && <Button size="small" appearance="subtle" icon={<DeleteRegular />} onClick={() => edit({ clauses: d.clauses.filter((_x, j) => j !== i) })}>Remove</Button>}
              </div>
              {c.quantifier !== "compare" ? (
                <div className={s.three}>
                  <Field label="About"><Select value={c.entity} onChange={(_e, v) => setClause(i, { entity: v.value })}>{ENTITIES.map((x) => <option key={x.name}>{x.name}</option>)}</Select></Field>
                  <Field label="Must">
                    <Select value={c.quantifier} onChange={(_e, v) => setClause(i, { quantifier: v.value as RuleClause["quantifier"] })}>
                      <option value="exists">exist</option><option value="notExists">not exist</option>
                    </Select>
                  </Field>
                  <Field label="Window (days)"><Input type="number" value={c.windowDays ? String(c.windowDays) : ""} onChange={(_e, v) => setClause(i, { windowDays: Number(v.value) || undefined })} /></Field>
                </div>
              ) : (
                <div className={s.three}>
                  <Field label="Measure">
                    <Select value={c.measure ?? ""} onChange={(_e, v) => setClause(i, { measure: v.value })}>
                      {d.ruleType === "Switch" ? <option>Association resolved</option> : [...new Set(ENTITIES.flatMap((x) => x.measures ?? []))].map((m) => <option key={m}>{m}</option>)}
                    </Select>
                  </Field>
                  <Field label="Is">
                    <Select value={c.op ?? ">="} onChange={(_e, v) => setClause(i, { op: v.value as ">=" | "<=" })}><option value=">=">at least</option><option value="<=">at most</option></Select>
                  </Field>
                  <Field label={d.ruleType === "Switch" ? "Value" : "Limit"}><Input value={c.value ?? ""} onChange={(_e, v) => setClause(i, { value: v.value })} /></Field>
                </div>
              )}
              {e.where.length > 0 && (
                <Field label="Where">
                  <div className={s.checks}>
                    {e.where.map((w) => (
                      <Checkbox key={w} label={w} checked={c.where.includes(w)}
                        onChange={(_e, v) => setClause(i, { where: v.checked ? [...c.where, w] : c.where.filter((x) => x !== w) })} />
                    ))}
                  </div>
                </Field>
              )}
              <Caption1 className={s.muted}>In words: {clauseText(c)}.</Caption1>
              <Text className={s.code}>{clauseFormal(c)}</Text>
              <Caption1 className={s.muted}>Lets the wording mention: {c.reads.length ? c.reads.map((r) => `{${r}}`).join(" ") : "nothing — it only tests"}</Caption1>
            </div>
          );
        })}
        {d.ruleType === "Existence" && d.clauses.length < 3 && (
          <div><Button icon={<AddRegular />} onClick={() => edit({ clauses: [...d.clauses, { id: String(d.clauses.length + 1), quantifier: "notExists", entity: "Budget revision", where: ["on this matter"], windowDays: 30, reads: entity("Budget revision").reads }] })}>
            Add a clause</Button></div>
        )}
        {bodyErrors.length > 0 && (
          <MessageBar intent="error" layout="multiline">
            <MessageBarBody><MessageBarTitle>Can't be saved yet</MessageBarTitle>{bodyErrors.join(" ")}</MessageBarBody>
          </MessageBar>
        )}
      </>
    );
  }

  if (step.id === "wording") {
    const allowed = readableTokens(d.clauses);
    const insert = (t: string) => edit({ message: `${d.message}${d.message.endsWith(" ") || !d.message ? "" : " "}{${t}}` });
    body = (
      <>
        <Head title="Wording" sub="What the worklist row and the review say. A rule may only say what its condition tested — so only fields the condition reads can be inserted." />
        <div className={s.form}>
          <Field label="Short headline" required hint="One line in the worklist row."><Input value={d.headline} onChange={(_e, v) => edit({ headline: v.value })} /></Field>
          <Field label="Sentence" required hint="The full claim, shown first when someone reviews the item.">
            <Textarea value={d.message} rows={3} onChange={(_e, v) => edit({ message: v.value })} />
          </Field>
          <div>
            <SectionLabel>Insert a field the condition reads</SectionLabel>
            <div className={s.tokens}>{allowed.map((t) => <Button key={t} size="small" appearance="outline" onClick={() => insert(t)}>{`{${t}}`}</Button>)}</div>
          </div>
          {unread.length > 0 && (
            <MessageBar intent="error" layout="multiline">
              <MessageBarBody>
                <MessageBarTitle>The condition doesn't read {unread.map((t) => `{${t}}`).join(", ")}</MessageBarTitle>
                A rule may only say what it tested. Either take {unread.length === 1 ? "it" : "them"} out, or add a clause that reads {unread.length === 1 ? "it" : "them"}.
                (This is how v1 of “Change without budget revision” claimed a budget it never looked at.)
              </MessageBarBody>
            </MessageBar>
          )}
          <div className={s.preview} aria-label="Preview">
            <Caption1 className={s.muted}>Preview, with sample values</Caption1>
            <Text weight="semibold">{fillSample(d.headline) || "—"}</Text>
            <Text size={200}>{fillSample(d.message) || "—"}</Text>
          </div>
        </div>
      </>
    );
  }

  if (step.id === "actions") {
    const options = LANE_ACTIONS[d.lane];
    const others = options.filter((a) => a !== d.actions[0]);
    const pairs = d.actions.flatMap((a, i) => d.actions.slice(i + 1).filter((b) => excludes(a, b)).map((b) => [a, b] as const));
    const preview: FrameStep[] = [
      { id: "w", label: "What was found", state: "done" },
      ...d.actions.map((a, i): FrameStep => ({ id: a, label: ACTIONS[a].label, state: i === 0 ? "active" : "pending" })),
      { id: "n", label: "Next steps", state: "pending" }, { id: "c", label: "Confirm", state: "pending" },
    ];
    body = (
      <>
        <Head title="Actions" sub="What someone can do about an item this rule raises. Each becomes a skippable step in the decision wizard, the recommendation first." />
        <div className={s.two}>
          <div className={s.form}>
            <Field label="Recommended action" required>
              <Select value={d.actions[0] ?? ""} onChange={(_e, v) => edit({ actions: [v.value, ...d.actions.slice(1).filter((x) => x !== v.value)] })}>
                {!d.actions[0] && <option value="">Choose…</option>}
                {options.map((a) => <option key={a} value={a}>{ACTIONS[a].label}</option>)}
              </Select>
            </Field>
            <Field label="Also offer">
              <div>
                {others.map((a) => (
                  <Checkbox key={a} label={ACTIONS[a].label} checked={d.actions.includes(a)} disabled={!d.actions[0]}
                    onChange={(_e, v) => edit({ actions: v.checked ? [d.actions[0], ...options.filter((x) => x !== d.actions[0] && (d.actions.includes(x) || x === a))] : d.actions.filter((x) => x !== a) })} />
                ))}
              </div>
            </Field>
            {pairs.map(([a, b]) => (
              <Caption1 key={a + b} className={s.muted}>“{ACTIONS[a].label}” and “{ACTIONS[b].label}” can't both apply — taking the first drops the second's step. (Set in the action catalog.)</Caption1>
            ))}
            <Field label="Next-steps cards">
              <div>
                {Object.values(FOLLOW_ONS).filter((f) => f.id !== "reply").map((f) => (
                  <Checkbox key={f.id} label={f.label} checked={d.nextSteps.includes(f.id)}
                    onChange={(_e, v) => edit({ nextSteps: v.checked ? [...d.nextSteps, f.id] : d.nextSteps.filter((x) => x !== f.id) })} />
                ))}
              </div>
            </Field>
            <Caption1 className={s.muted}>Dismiss is always there, with these reasons: {(d.lane === "Do" ? DISMISS_WORK_REASONS : DISMISS_REASONS).join(" · ")}.</Caption1>
          </div>
          <div className={s.form}>
            <Caption1 className={s.muted}>The wizard someone will see</Caption1>
            <div className={s.stepperBox}><WizardStepper steps={preview} /></div>
          </div>
        </div>
      </>
    );
  }

  if (step.id === "scope") {
    body = (
      <>
        <Head title="Scope & noise" sub="Where the rule applies, which rule wins a tie, and how dismissals quiet it." />
        <div className={s.form}>
          <div className={s.two}>
            <Field label="Applies to"><Select value={d.scope} onChange={(_e, v) => edit({ scope: v.value })}>{SCOPES.map((x) => <option key={x}>{x}</option>)}</Select></Field>
            <Field label="Priority" hint="Lowest wins; 500 by default."><Input type="number" value={d.priority} onChange={(_e, v) => edit({ priority: v.value })} /></Field>
          </div>
          {readsClassification && (
            <Field label="Classification confidence at least" required hint="Declared on the rule, not in code.">
              <Input value={d.confidence} placeholder="0.80" onChange={(_e, v) => edit({ confidence: v.value })} />
            </Field>
          )}
          {readsClassification && (
            <Caption1 className={s.muted}>From 47 decisions under v2: items people acted on cluster at 0.82 and above; dismissed ones below 0.78. Suggested: 0.80.</Caption1>
          )}
          <Switch checked={d.counts} onChange={(_e, v) => edit({ counts: v.checked })}
            label="Dismissals count toward suppression" />
          <Caption1 className={s.muted}>{d.counts
            ? "Three dismissals of this rule on one matter stop it raising there for 30 days. An item that clears itself never counts."
            : "Off: dismissals are recorded and can be reviewed, but never quiet the rule. Use it when a dismissal judges something else — like a wrong email match."}</Caption1>
          <Field label="Quiet period after an earlier dismissal (days)" hint="Prototype setting — what stops the next nightly run re-raising the same item. The spec doesn't say yet (finding 32).">
            <Input type="number" value={d.quietDays} onChange={(_e, v) => edit({ quietDays: v.value })} />
          </Field>
        </div>
      </>
    );
  }

  if (step.id === "test") {
    const t = d.test;
    body = (
      <>
        <Head title="Test" sub="Run the condition against what's in Spaarke now. Nothing is written — this shows what saving would do." />
        <div><Button appearance={t ? "secondary" : "primary"} icon={<FlashRegular />} onClick={() => setD((p) => ({ ...p, test: dryRun(state, d.code.trim(), d.lane, d.clauses) }))}>
          {t ? "Run again" : "Run against current data"}</Button></div>
        {t && (
          <>
            <Caption1 className={s.ok}><CheckmarkCircleRegular aria-hidden /> Body valid — compiles to one Dataverse filter. Evaluated {t.evaluated} {d.lane === "Do" ? "items" : "matters"}.</Caption1>
            <Text weight="semibold">{t.raise.length ? `Would raise on ${t.raise.length} now` : "Would raise nothing now"}</Text>
            {t.raise.length > 0 && (
              <div className={s.rows} role="list" aria-label="Would raise">
                {t.raise.map((r) => (
                  <div key={r.matter + r.item} role="listitem" className={s.row}>
                    <Text size={200} weight="semibold">{r.matter}</Text>
                    <Caption1>{r.item}</Caption1>
                    <Badge size="small" appearance="tint" color={r.suppressed ? "warning" : r.already ? "informative" : "brand"}>
                      {r.suppressed ?? (r.already ? (existing ? "open — carried forward" : "already open") : "new")}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {t.close > 0 && <Caption1>{t.close} open {t.close === 1 ? "item" : "items"} would close as cleared — the condition no longer holds for {t.close === 1 ? "it" : "them"}.</Caption1>}
            {t.note && <Caption1 className={s.muted}>{t.note}</Caption1>}
          </>
        )}
      </>
    );
  }

  if (step.id === "save") {
    const open = existing ? state.flags.filter((f) => f.policyCode === existing.code && f.status === "Open").length : 0;
    body = (
      <>
        <Head title="Save" sub={existing
          ? <>Publishing makes <strong>v{nextV}</strong> the version in force. It can't be edited afterwards — the next change is v{nextV + 1}.</>
          : <>Saving writes <strong>{d.code} v1</strong>. It can't be edited afterwards — the next change is v2.</>} />
        <div className={s.kv}>
          <Caption1 className={s.muted}>Rule</Caption1><Text size={300}>{d.shortName} — “{d.name}” · {d.lane} lane · {d.ruleType}</Text>
          <Caption1 className={s.muted}>Condition</Caption1><Text size={300}>{d.clauses.map(clauseText).join(" AND ")}</Text>
          <Caption1 className={s.muted}>Says</Caption1><Text size={300}>{fillSample(d.message)}</Text>
          <Caption1 className={s.muted}>Offers</Caption1><Text size={300}>{d.actions.map((a) => ACTIONS[a].label).join(" · ")} · Next steps: {d.nextSteps.map((f) => FOLLOW_ONS[f].label).join(", ") || "none"}</Text>
          <Caption1 className={s.muted}>Scope</Caption1><Text size={300}>{d.scope} · priority {d.priority}{readsClassification ? ` · confidence ≥ ${d.confidence}` : ""} · dismissals {d.counts ? "count" : "don't count"} toward suppression</Text>
          <Caption1 className={s.muted}>Test</Caption1><Text size={300}>{d.test ? `Would raise on ${d.test.raise.length} now` : "—"}</Text>
        </div>
        {existing ? (
          <MessageBar intent={open ? "warning" : "info"} layout="multiline">
            <MessageBarBody>
              <MessageBarTitle>{open ? `${open} open ${open === 1 ? "item" : "items"} under v${current?.version}` : "Nothing open under the current version"}</MessageBarTitle>
              {open ? `Publishing re-evaluates ${open === 1 ? "it" : "them"} under v${nextV}: each is closed as superseded and raised again if v${nextV} still holds. The closed ones keep citing v${current?.version}.`
                : `v${nextV} applies from the next evaluation.`}
            </MessageBarBody>
          </MessageBar>
        ) : (
          <>
            <Checkbox checked={d.enableNow} onChange={(_e, v) => setD((p) => ({ ...p, enableNow: !!v.checked, touched: true }))} label="Enable now — start raising items from the next run" />
            <Caption1 className={s.muted}>Left off, the rule is saved but does nothing until someone enables it. That's the default: a new rule shouldn't go live before someone has reviewed it.</Caption1>
          </>
        )}
        <Caption1 className={s.muted}>Rule changes are audited (who, when, what) — they aren't Decision Records.</Caption1>
      </>
    );
  }

  const isLast = step.id === "save";
  return (
    <>
      <WizardDialog title={existing ? `${existing.shortName} — new version` : "New rule"} onClose={requestClose}>
        <WizardMain steps={frame}>{body}</WizardMain>
        <WizardFooter
          start={<Button appearance="secondary" onClick={requestClose}>Cancel</Button>}
          end={
            <>
              {cur > 0 && <Button appearance="secondary" onClick={() => go(cur - 1)}>Back</Button>}
              <Button appearance="primary" disabled={!valid[step.id]} onClick={isLast ? save : () => go(cur + 1)}>
                {isLast ? (existing ? `Publish v${nextV}` : "Save rule") : "Next"}
              </Button>
            </>
          } />
        {confirming && (
          <DiscardDialog title="Discard this rule?" body="Nothing has been saved. Closing discards what you've written."
            keepLabel="Keep editing" discardLabel="Discard and close" onKeep={() => setConfirming(false)} onDiscard={onClose} />
        )}
      </WizardDialog>
    </>
  );
};
