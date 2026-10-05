// Review mode — the single decision process in v2. One issue at a time, three numbered steps:
//   1 What was found  →  2 Your decision  →  3 Confirm
// Confirming records the decision and moves straight to the next open issue.
import * as React from "react";
import {
  Button, Caption1, Divider, Link, MessageBar, MessageBarBody, Text, Title3, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArchiveRegular, ArrowLeftRegular, ArrowUpRegular, CalendarRegular, CheckmarkCircleFilled, CheckmarkCircleRegular,
  DismissCircleRegular, MailRegular, MoneyRegular,
} from "@fluentui/react-icons";
import { ACTIONS, ME, WORK_TYPES } from "../model/mockData";
import { daysBetween, fmtDate } from "../model/format";
import { defaultValues, fill, laneOf, policyOf } from "../model/derive";
import { matterById, nextInquiryId, reviewOrder, useConsole } from "../model/store";
import { AlsoResolves, Effects, ParamFields, useGate } from "../decision/Gate";
import { useDecide, useToast } from "../decision/useDecide";
import { WhyFiredBody } from "../workspace/Evidence";
import { DecisionEntry } from "../ui/DecisionEntry";
import { SeverityIcon } from "../ui/bits";
import {
  DecisionBar, Disclosure, EvidenceLine, ObjectLink, OutcomeGroup, ReviewNav, ReviewProgress, StepLabel, type OutcomeDef,
} from "../kit/Kit";

const ICON: Record<string, React.ReactElement> = {
  "send-budget-inquiry": <MailRegular />, "revise-budget": <MoneyRegular />, "approve-variance": <CheckmarkCircleRegular />,
  escalate: <ArrowUpRegular />, "extend-sla": <CalendarRegular />, "close-inquiry": <ArchiveRegular />, dismiss: <DismissCircleRegular />,
};

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalL), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2) },
  spacer: { flex: 1 },
  muted: { color: tokens.colorNeutralForeground3 },
  body: { flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXL,
    ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL, tokens.spacingVerticalXXL) },
  section: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, maxWidth: "860px" },
  claim: { display: "grid", gridTemplateColumns: "24px minmax(0, 1fr)", gap: tokens.spacingHorizontalS, alignItems: "start" },
  evidence: { display: "flex", flexDirection: "column", ...shorthands.padding(tokens.spacingVerticalXS, 0) },
  done: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: tokens.spacingVerticalM,
    height: "100%", textAlign: "center", ...shorthands.padding(tokens.spacingVerticalXXL) },
  doneIcon: { fontSize: "48px", color: tokens.colorStatusSuccessForeground1 },
  row: { display: "flex", gap: tokens.spacingHorizontalS },
});

function useProgress() {
  const { state } = useConsole();
  // v2 knows the Decide lane only — the Do lane arrived with v4.
  const decide = state.flags.filter((f) => laneOf(f) === "Decide");
  const decided = decide.filter((f) => f.closedBy === ME.name && (f.closedAt ?? "") >= "2026-10-01T00:00:00").length;
  const open = decide.filter((f) => f.status === "Open").length;
  return { decided, total: decided + open, open };
}

export const ReviewView: React.FC = () => {
  const { state } = useConsole();
  const r = state.review!;
  if (!r.flagId) return <ReviewDone />;
  return <ReviewItem key={r.flagId} flagId={r.flagId} initialAction={r.actionId} />;
};

const ReviewItem: React.FC<{ flagId: string; initialAction?: string }> = ({ flagId, initialAction }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const { commit } = useDecide();
  const toast = useToast();
  const flag = state.flags.find((f) => f.id === flagId)!;
  const matter = matterById(state, flag.matterId);
  const policy = policyOf(state.policies, flag.policyCode);
  const order = reviewOrder(state);
  const idx = order.indexOf(flagId);
  const { decided, total } = useProgress();

  const [choice, setChoice] = React.useState<string | undefined>(initialAction);
  const [values, setValues] = React.useState<Record<string, Record<string, string>>>(() =>
    initialAction ? { [initialAction]: defaultValues(ACTIONS[initialAction], flag, matter) } : {});
  const [also, setAlso] = React.useState<string[]>([]);
  const current = choice ? values[choice] ?? {} : {};
  const g = useGate(flagId, choice ?? flag.actionIds[0], current, also);

  const choose = (id: string) => {
    setChoice(id);
    setAlso([]);
    setValues((v) => (v[id] ? v : { ...v, [id]: defaultValues(ACTIONS[id], flag, matter) }));
  };

  const ctx = { flag, matter, nextInquiryId: nextInquiryId(state), values: current };
  const options: OutcomeDef[] = flag.actionIds.map((id, i) => {
    const a = ACTIONS[id];
    return {
      value: id, icon: ICON[id], title: a.label, recommended: i === 0 && id !== "dismiss",
      summary: id === "dismiss"
        ? `No action. You give a reason; this rule won't raise it here for ${policy.suppression.windowDays} days.`
        : fill(a.summary, ctx),
    };
  });

  const tested = flag.clauses.map((c) => flag.evidence.find((e) => e.id === c.witnessEvidenceId)).filter(Boolean) as typeof flag.evidence;
  const context = flag.evidence.filter((e) => !e.tests);
  const otherOpen = state.flags.filter((f) => f.status === "Open" && f.matterId === matter.id && f.id !== flag.id);
  const age = daysBetween(flag.raisedAt, state.clock);
  const confirmLabel = choice ? `${ACTIONS[choice].label} & record` : "Confirm";

  return (
    <div className={s.root}>
      <div className={s.head}>
        <Button appearance="subtle" icon={<ArrowLeftRegular />} onClick={() => dispatch({ type: "review-close" })}>All issues</Button>
        <Divider vertical style={{ height: 20, flexGrow: 0 }} />
        <Text weight="semibold">{matter.name}</Text>
        <Caption1 className={s.muted}>
          {order.length} open {order.length === 1 ? "issue" : "issues"}
          {state.filter ? ` in “${WORK_TYPES.find((w) => w.id === state.filter)?.label}”` : ""}
        </Caption1>
        <div className={s.spacer} />
        <ReviewProgress decided={decided} total={total} />
        <ReviewNav onPrev={() => dispatch({ type: "review-move", dir: -1 })} onNext={() => dispatch({ type: "review-move", dir: 1 })} />
      </div>

      <div className={s.body}>
        {state.review?.recorded && (
          <MessageBar intent="success" layout="multiline" style={{ maxWidth: 860 }}>
            <MessageBarBody>
              Recorded {state.review.recorded.drId} — {state.review.recorded.text}.{" "}
              <Link onClick={() => dispatch({ type: "select-matter", matterId: state.review!.recorded!.matterId, tab: "decisions", highlight: state.review!.recorded!.drId })}>
                View record
              </Link>
            </MessageBarBody>
          </MessageBar>
        )}

        <section className={s.section} aria-labelledby="step1">
          <div id="step1"><StepLabel n={1}>What was found</StepLabel></div>
          <div className={s.claim}>
            <SeverityIcon severity={flag.severity} />
            <div>
              <Text as="h2" size={500} weight="semibold" block style={{ margin: 0 }}>{flag.sentence.map((x) => x.text).join("")}</Text>
              <Caption1 className={s.muted} block>
                {policy.shortName} · raised {fmtDate(flag.raisedAt)} · {age} {age === 1 ? "day" : "days"} open
                {flag.subject.kind !== "Matter" ? ` · about ${flag.subject.label}` : ""}
              </Caption1>
            </div>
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
              {matter.name} has {otherOpen.length} other open {otherOpen.length === 1 ? "issue" : "issues"} — {otherOpen.map((f) => `“${f.headline.map((h) => h.text).join("")}”`).join(", ")}.
              {" "}One decision can resolve {otherOpen.length === 1 ? "both" : "several"}.
            </Caption1>
          )}
        </section>

        <section className={s.section} aria-labelledby="step2">
          <div id="step2"><StepLabel n={2}>Your decision</StepLabel></div>
          <OutcomeGroup label="Choose an outcome" options={options} value={choice} onChange={choose}
            renderSelected={() => (
              <>
                {g.action.params.length > 0 && (
                  <ParamFields g={g} values={current} onValues={(v) => setValues((all) => ({ ...all, [choice!]: v }))} />
                )}
                <AlsoResolves others={g.others} also={also} setAlso={setAlso} plain />
                <Effects g={g} plain />
                <Disclosure label="Preview the Decision Record entry">
                  <DecisionEntry record={g.preview} preview />
                </Disclosure>
              </>
            )} />
        </section>
      </div>

      <DecisionBar
        note={choice
          ? <>You confirm as {ME.name}. This writes <strong>{g.drId}</strong> to the Decision Record, which can't be edited or deleted.</>
          : "Choose an outcome to continue — or decide later."}
        confirmLabel={confirmLabel}
        disabled={!choice || !g.valid}
        onLater={() => dispatch({ type: "review-move", dir: 1 })}
        onConfirm={() => commit(flagId, choice!, current, also)} />
    </div>
  );
};

const ReviewDone: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const decide = state.flags.filter((f) => laneOf(f) === "Decide");
  const today = decide.filter((f) => (f.closedAt ?? "") >= "2026-10-01T00:00:00");
  const n = (st: string) => today.filter((f) => f.status === st).length;
  const label = WORK_TYPES.find((w) => w.id === state.filter)?.label;
  const left = decide.filter((f) => f.status === "Open").length;
  return (
    <div className={s.done}>
      <CheckmarkCircleFilled className={s.doneIcon} aria-hidden />
      <Title3 as="h2">{label ? `Every “${label}” issue is decided` : "Every issue is decided"}</Title3>
      <Text>Today: {n("Acted")} acted · {n("Dismissed")} dismissed · {n("ConditionCleared")} cleared on their own.</Text>
      {label && left > 0 && <Text>{left} other open {left === 1 ? "issue is" : "issues are"} outside this filter.</Text>}
      <div className={s.row}>
        {label && left > 0 && (
          <Button appearance="primary" onClick={() => { dispatch({ type: "set", patch: { filter: null } }); dispatch({ type: "review-open" }); }}>
            Review the other {left}
          </Button>
        )}
        <Button appearance={label && left > 0 ? "secondary" : "primary"} onClick={() => dispatch({ type: "review-close" })}>Back to the list</Button>
        <Button onClick={() => { dispatch({ type: "review-close" }); dispatch({ type: "set", patch: { workspaceTab: "record" } }); }}>Open the Decision Record</Button>
      </div>
      <ObjectLink onClick={() => dispatch({ type: "ask", text: "Why isn't Tessera (4460) on my list?" })}>Ask why something isn't here</ObjectLink>
    </div>
  );
};
