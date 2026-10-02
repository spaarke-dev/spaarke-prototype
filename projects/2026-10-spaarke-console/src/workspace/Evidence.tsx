// Evidence, rendered by epistemic tier — and the "Why this fired" disclosure that shows the
// sentence and the predicate agree. Nothing here branches on the signal's shape; it branches
// only on the tier of each evidence item.
import * as React from "react";
import {
  Button, Caption1, Link, Text, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  CheckmarkCircleFilled, CheckmarkCircleRegular, ChevronDownRegular, ChevronRightRegular,
  CircleRegular, DismissCircleRegular, ErrorCircleFilled, SparkleRegular,
} from "@fluentui/react-icons";
import type { Evidence, Flag, TimelineStep } from "../model/types";
import { fmtDate, fmtTime } from "../model/format";
import { policyOf, unmappedClaims } from "../model/derive";
import { matterById, sourceById, useConsole } from "../model/store";
import { ClauseMark, SourceStamp, TierBadge } from "../ui/bits";
import { useToast } from "../decision/useDecide";

const useStyles = makeStyles({
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  item: { display: "grid", gridTemplateColumns: "104px minmax(0, 1fr) auto", columnGap: tokens.spacingHorizontalM, alignItems: "start",
    ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS), borderRadius: tokens.borderRadiusMedium },
  gap: { backgroundColor: tokens.colorStatusWarningBackground1, ...shorthands.border("1px", "dashed", tokens.colorStatusWarningBorder1) },
  body: { display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 },
  muted: { color: tokens.colorNeutralForeground3 },
  quote: { ...shorthands.margin(tokens.spacingVerticalXXS, 0), ...shorthands.padding(0, 0, 0, tokens.spacingHorizontalM),
    ...shorthands.borderLeft("2px", "solid", tokens.colorNeutralStroke1), color: tokens.colorNeutralForeground2, fontStyle: "italic" },
  meta: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  tests: { display: "inline-flex", alignItems: "center", gap: tokens.spacingHorizontalXXS, whiteSpace: "nowrap", color: tokens.colorNeutralForeground3, paddingTop: "2px" },
  untested: { whiteSpace: "nowrap", color: tokens.colorNeutralForeground3, paddingTop: "2px" },
  timeline: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, ...shorthands.margin(tokens.spacingVerticalXS, 0), flexWrap: "wrap" },
  step: { display: "inline-flex", alignItems: "center", gap: tokens.spacingHorizontalXXS },
  rule: { width: "28px", height: "1px", backgroundColor: tokens.colorNeutralStroke1 },
  done: { color: tokens.colorStatusSuccessForeground1 },
  missed: { color: tokens.colorStatusDangerForeground1 },
  now: { color: tokens.colorBrandForeground1 },
  why: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusMedium },
  clause: { display: "grid", gridTemplateColumns: "auto auto minmax(0, 1fr)", gap: tokens.spacingHorizontalS, alignItems: "start" },
  ok: { color: tokens.colorStatusSuccessForeground1, fontSize: "18px" },
  bad: { color: tokens.colorStatusDangerForeground1, fontSize: "18px" },
  warnText: { color: tokens.colorStatusWarningForeground1 },
  mono: { fontFamily: tokens.fontFamilyMonospace, fontSize: tokens.fontSizeBase100, color: tokens.colorNeutralForeground2, wordBreak: "break-word" },
  check: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: tokens.spacingHorizontalS, alignItems: "start" },
  sub: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
});

const Timeline: React.FC<{ steps: TimelineStep[] }> = ({ steps }) => {
  const s = useStyles();
  return (
    <div className={s.timeline} aria-label="Inquiry timeline">
      {steps.map((st, i) => (
        <React.Fragment key={st.label}>
          {i > 0 && <span className={s.rule} aria-hidden />}
          <span className={s.step}>
            {st.state === "done" && <CheckmarkCircleFilled className={s.done} aria-hidden />}
            {st.state === "missed" && <ErrorCircleFilled className={s.missed} aria-hidden />}
            {st.state === "now" && <CircleRegular className={s.now} aria-hidden />}
            <Caption1><strong>{st.label}</strong> {fmtDate(st.at)}{st.state === "missed" ? " — missed" : ""}</Caption1>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

const EvidenceRow: React.FC<{ e: Evidence }> = ({ e }) => {
  const s = useStyles();
  const toast = useToast();
  return (
    <div className={mergeClasses(s.item, e.tier === "Gap" && s.gap)}>
      <div><TierBadge tier={e.tier} /></div>
      <div className={s.body}>
        <Text size={300}>{e.text}</Text>
        {e.detail && <Caption1 className={s.muted}>{e.detail}</Caption1>}
        {e.timeline && <Timeline steps={e.timeline} />}
        {e.quote && <Text size={200} className={s.quote}>“{e.quote}”</Text>}
        <div className={s.meta}>
          {e.confidence !== undefined && <Caption1><strong>confidence {e.confidence.toFixed(2)}</strong></Caption1>}
          <SourceStamp provenance={e.provenance} showVia={e.tier === "Observation"} />
          {e.objectLink && (
            <Link onClick={() => toast(e.objectLink!, "In the Console this opens the source object, resolved and linked — not a search.")}>
              {e.objectLink} ›
            </Link>
          )}
        </div>
      </div>
      {e.tests
        ? <span className={s.tests}><Caption1>tests</Caption1><ClauseMark id={e.tests} /></span>
        : <Caption1 className={s.untested}>shown, not tested</Caption1>}
    </div>
  );
};

export const EvidenceList: React.FC<{ flag: Flag }> = ({ flag }) => {
  const s = useStyles();
  return (
    <div className={s.list} role="list" aria-label="Evidence">
      {flag.evidence.map((e) => <div role="listitem" key={e.id}><EvidenceRow e={e} /></div>)}
    </div>
  );
};

/** "Why this fired" (v1 toggle) — wraps the body below. */
export const WhyFired: React.FC<{ flag: Flag }> = ({ flag }) => {
  const [open, setOpen] = React.useState(false);
  const id = `why-${flag.id}`;
  return (
    <div>
      <Button appearance="transparent" size="small" icon={open ? <ChevronDownRegular /> : <ChevronRightRegular />}
        aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        Why this fired
      </Button>
      {open && <div id={id}><WhyFiredBody flag={flag} /></div>}
    </div>
  );
};

/** The predicate's clauses, what satisfied each, and a check that the sentence claims nothing more. */
export const WhyFiredBody: React.FC<{ flag: Flag }> = ({ flag }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const policy = policyOf(state.policies, flag.policyCode);
  const untested = flag.evidence.filter((e) => !e.tests);
  const unmapped = unmappedClaims(flag);
  const matter = matterById(state, flag.matterId);
  return (
        <div className={s.why}>
          <Caption1 className={s.muted}>
            {policy.code} v{flag.policyVersion} · {policy.ruleType} rule · {policy.shape} · all clauses must hold ·
            evaluated {fmtDate(flag.evaluatedAt)} {fmtTime(flag.evaluatedAt)} (run {state.run.id}) — deterministic; no model chose this row.
          </Caption1>

          {flag.clauses.map((c) => {
            const w = flag.evidence.find((e) => e.id === c.witnessEvidenceId);
            const src = sourceById(c.readsSourceId);
            return (
              <div key={c.id} className={s.clause}>
                <CheckmarkCircleRegular className={s.ok} aria-label="Clause holds" />
                <ClauseMark id={c.id} />
                <div className={s.sub}>
                  <Text size={200} weight="semibold">{c.plain}</Text>
                  <span className={s.mono}>{c.formal}</span>
                  {w && (
                    <Caption1>
                      Satisfied by <TierBadge tier={w.tier} /> {w.text}
                      {w.confidence !== undefined ? ` (confidence ${w.confidence.toFixed(2)})` : ""}
                    </Caption1>
                  )}
                  <Caption1 className={src.freshness === "fresh" ? s.muted : s.warnText}>
                    Reads {src.name} — {src.freshness === "fresh" ? "fresh" : `${src.freshness}: an absence clause over a stale source would be a false positive`}
                  </Caption1>
                </div>
              </div>
            );
          })}

          {untested.length > 0 && (
            <div className={s.sub}>
              <Text size={200} weight="semibold">Shown, not tested</Text>
              {untested.map((e) => (
                <Caption1 key={e.id}><TierBadge tier={e.tier} /> {e.text}</Caption1>
              ))}
              <Caption1 className={s.muted}>
                These are here so you can see the position. This rule makes no comparison with them, so the sentence does not mention them.
              </Caption1>
            </div>
          )}

          <div className={s.sub}>
            <Text size={200} weight="semibold">Sentence check</Text>
            {flag.sentence.filter((seg) => seg.clause).map((seg, i) => {
              const c = flag.clauses.find((x) => x.id === seg.clause);
              const w = flag.evidence.find((e) => e.id === c?.witnessEvidenceId);
              return (
                <div key={i} className={s.check}>
                  <Caption1>“{seg.text.trim()}”</Caption1>
                  <Caption1 className={s.muted}>
                    ← <ClauseMark id={seg.clause!} /> {w?.tier === "Observation" ? "Observation — phrased as a classification, not as fact" : "Fact — stated flatly"}
                  </Caption1>
                </div>
              );
            })}
            {unmapped.length === 0
              ? <Caption1 className={s.muted}><CheckmarkCircleRegular className={s.done} aria-hidden /> Every claim in the sentence maps to a clause that was tested.</Caption1>
              : unmapped.map((u) => <Caption1 key={u} className={s.warnText}><DismissCircleRegular className={s.bad} /> Unmapped claim: “{u}”</Caption1>)}
          </div>

          <div>
            <Button size="small" appearance="subtle" icon={<SparkleRegular />}
              onClick={() => dispatch({ type: "ask", text: `Why is ${matter.name} flagged?` })}>
              Ask the Assistant to explain
            </Button>
          </div>
        </div>
  );
};
