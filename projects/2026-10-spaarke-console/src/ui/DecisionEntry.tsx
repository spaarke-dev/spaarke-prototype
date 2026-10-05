// One Decision Record entry. Append-only: there is deliberately no edit, delete or
// "undo" affordance anywhere this renders. A correction is a new entry.
import * as React from "react";
import {
  Badge, Button, Caption1, Link, Text, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import { ChevronDownRegular, ChevronRightRegular, LockClosedRegular } from "@fluentui/react-icons";
import type { DecisionRecord } from "../model/types";
import { fmtDate, fmtTime } from "../model/format";
import { RECORD_CLASS_TEXT } from "../model/derive";
import { useConsole } from "../model/store";

const useStyles = makeStyles({
  card: {
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2),
    borderRadius: tokens.borderRadiusMedium,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    backgroundColor: tokens.colorNeutralBackground1,
    display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS,
  },
  hl: { ...shorthands.border("1px", "solid", tokens.colorBrandStroke1), backgroundColor: tokens.colorBrandBackground2 },
  preview: { ...shorthands.borderStyle("dashed") },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  grid: { display: "grid", gridTemplateColumns: "92px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, rowGap: "2px" },
  k: { color: tokens.colorNeutralForeground3 },
  snap: { margin: 0, paddingLeft: tokens.spacingHorizontalL },
  items: { listStyleType: "none", ...shorthands.margin(0), ...shorthands.padding(0), display: "flex", flexDirection: "column", gap: "2px" },
  lock: { color: tokens.colorNeutralForeground3, fontSize: "12px" },
});

const KIND_COLOR = { Authorized: "success", Dismissed: "warning", Denied: "danger" } as const;

export const DecisionEntry: React.FC<{ record: DecisionRecord; showMatter?: boolean; preview?: boolean; compact?: boolean }> = ({
  record: r, showMatter, preview, compact,
}) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [snap, setSnap] = React.useState(false);
  const matter = state.matters.find((m) => m.id === r.matterId); // an email marked "not matter work" has none
  const row = (k: string, v: React.ReactNode) => (
    <React.Fragment key={k}><Caption1 className={s.k}>{k}</Caption1><Text size={200}>{v}</Text></React.Fragment>
  );
  const list = (k: string, items: string[]) => (
    <React.Fragment key={k}>
      <Caption1 className={s.k}>{k}</Caption1>
      <ul className={s.items}>{items.map((t, i) => <li key={i}><Text size={200}>{t}</Text></li>)}</ul>
    </React.Fragment>
  );
  return (
    <div className={mergeClasses(s.card, !preview && state.highlight === r.id && s.hl, preview && s.preview)}
      aria-label={`Decision ${r.id}`}>
      <div className={s.head}>
        <Badge appearance="tint" color={KIND_COLOR[r.kind]} shape="rounded">{r.recordClass === "Routine" ? "Done" : r.kind}</Badge>
        <Badge appearance="outline" color="informative" shape="rounded" title={RECORD_CLASS_TEXT[r.recordClass]}>{r.recordClass}</Badge>
        <Text weight="semibold" size={200}>{r.id}</Text>
        <Caption1 className={s.k}>{preview ? "written when you confirm" : `${fmtDate(r.at)} · ${fmtTime(r.at)}`}</Caption1>
        <div className={s.spacer} />
        {showMatter && matter && (
          <Link onClick={() => dispatch({ type: "select-matter", matterId: r.matterId, tab: "decisions", highlight: r.id })}>
            {matter.number} · {matter.name}
          </Link>
        )}
        {!preview && <LockClosedRegular className={s.lock} aria-label="Append-only" />}
      </div>
      <div className={s.grid}>
        {/* A wizard decision lists every action the rule offered — taken or skipped — instead of one proposal. */}
        {r.steps
          ? list("Actions", r.steps.map((x) => `${x.status === "done" ? "✓" : "–"} ${x.label}${x.status === "done" ? (x.outcome ? ` — ${x.outcome}` : "") : " — skipped"}`))
          : row("Proposed", r.proposed)}
        {!compact && row("Because", r.because)}
        {row("Policy", `${r.policyCode} v${r.policyVersion}`)}
        {!compact && row("Gate", r.gate)}
        {row("Decided by", `${r.decidedBy} · ${r.role}`)}
        {r.reason && row("Reason", r.reason)}
        {(!r.steps || r.kind !== "Authorized") && row("Outcome", r.outcome)}
        {r.followOns && r.followOns.length > 0 && list("Next steps", r.followOns.map((f) => `${f.label} — ${f.summary}`))}
        {!compact && r.flagIds.length > 0 && row("Flags", r.flagIds.join(", "))}
        {!compact && !r.steps && row("Action", r.actionRef ?? "— none (deny path)")}
      </div>
      {!compact && r.factSnapshot.length > 0 && (
        <div>
          <Button size="small" appearance="transparent" icon={snap ? <ChevronDownRegular /> : <ChevronRightRegular />}
            onClick={() => setSnap(!snap)} aria-expanded={snap}>
            What the data said {preview ? "(captured on confirm)" : "at the time"}
          </Button>
          {snap && (
            <ul className={s.snap}>
              {r.factSnapshot.map((f, i) => <li key={i}><Caption1>{f}</Caption1></li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
