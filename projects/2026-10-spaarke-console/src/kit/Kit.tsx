// The Console component kit — a CLOSED set. One shape per verb, used the same way everywhere:
//
//   Decide    → DecisionWizard (src/wizard) — the shared wizard (WizardShell): one step per rule action (Skip what you don't
//               need), Next steps for anything else, one Record on Confirm. Both lanes; Email Review and rule writing use
//               the same shell. Never a bare action button in a list.
//               (v2 layout only: OutcomeGroup + DecisionBar, below.)
//   Open      → ObjectLink — a text link with ›. Never a button.
//   Disclose  → Disclosure — chevron + label. The only way detail is revealed.
//   Move      → BrowseNav — ‹ N of M › in the wizard header (src/wizard). (v2 layout only: ReviewNav.)
//   State     → StatusChip — one chip shape for every lifecycle and decision state; colour = state.
//               StatusBar (src/wizard) — how a decided item closed, at the top of the wizard.
//   Evidence  → EvidenceLine — tier mark + label + text; source and detail on a second, quieter line.
//   Filter    → CountFilters — count cards above a list. Counts always describe the FULL list. One row per lane.
//   Point     → AggregateCard — a count of work that lives on another surface, and a link there. Not a work item.
//
// A new screen composes these. A new component is a kit change, reviewed like one.
import * as React from "react";
import {
  Badge, Button, Caption1, Link, ProgressBar, Radio, RadioGroup, Text, Tooltip,
  makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArchiveRegular, ArrowForwardRegular, ArrowSyncCircleRegular, CheckmarkCircleFilled, ChevronDownRegular,
  ChevronLeftRegular, ChevronRightRegular, CircleFilled, CircleHalfFillRegular, CircleSmallFilled,
  DismissCircleRegular, PersonRegular, WarningRegular,
} from "@fluentui/react-icons";
import type { DecisionKind, DecisionRecord, Evidence, Flag, FlagStatus, Matter, Severity } from "../model/types";
import { daysBetween, fmtDate, fmtTime, relative } from "../model/format";
import { dueText, policyOf } from "../model/derive";
import { sourceById, useConsole } from "../model/store";
import { DecisionEntry } from "../ui/DecisionEntry";

const useStyles = makeStyles({
  // StatusChip
  chip: { flexShrink: 0 },
  // StepLabel
  step: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, marginBottom: tokens.spacingVerticalS },
  stepNum: { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "22px", height: "22px", borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorBrandBackground, color: tokens.colorNeutralForegroundOnBrand, fontSize: tokens.fontSizeBase200, fontWeight: tokens.fontWeightSemibold },
  // Disclosure
  disclosure: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  disclosureBtn: { alignSelf: "flex-start", paddingLeft: 0, minWidth: 0 },
  // EvidenceLine
  ev: { display: "grid", gridTemplateColumns: "16px 112px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalS, alignItems: "start",
    ...shorthands.padding(tokens.spacingVerticalXS, 0) },
  evGap: { backgroundColor: tokens.colorStatusWarningBackground1, borderRadius: tokens.borderRadiusMedium, ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalXS) },
  evMark: { paddingTop: "3px", fontSize: "12px" },
  markFact: { color: tokens.colorBrandForeground1 },
  markObs: { color: tokens.colorPaletteBlueForeground2 },
  markGap: { color: tokens.colorStatusWarningForeground1 },
  evLabel: { color: tokens.colorNeutralForeground3, paddingTop: "1px" },
  evBody: { display: "flex", flexDirection: "column", gap: "1px", minWidth: 0 },
  muted: { color: tokens.colorNeutralForeground3 },
  quote: { color: tokens.colorNeutralForeground2, fontStyle: "italic" },
  context: { color: tokens.colorNeutralForeground3 },
  // Outcome
  outcomes: { display: "flex", flexDirection: "column", alignItems: "stretch", gap: tokens.spacingVerticalS },
  outcome: { width: "100%", boxSizing: "border-box", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1, ":hover": { ...shorthands.borderColor(tokens.colorNeutralStroke1Hover) } },
  outcomeOn: { ...shorthands.borderColor(tokens.colorBrandStroke1), outlineWidth: "1px", outlineStyle: "solid", outlineColor: tokens.colorBrandStroke1 },
  outcomeRadio: { width: "100%", ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS) },
  outcomeLabel: { display: "grid", gridTemplateColumns: "20px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalS, alignItems: "start", width: "100%" },
  outcomeIcon: { fontSize: "20px", color: tokens.colorNeutralForeground2, paddingTop: "1px" },
  outcomeTitle: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  outcomeBody: { ...shorthands.padding(0, tokens.spacingHorizontalL, tokens.spacingVerticalM, "52px"), display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  // DecisionBar
  bar: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalM, flexWrap: "wrap",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalXL),
    ...shorthands.borderTop("1px", "solid", tokens.colorNeutralStroke2), backgroundColor: tokens.colorNeutralBackground1 },
  barNote: { flex: 1, minWidth: "240px", display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  // Progress
  progress: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, minWidth: "180px" },
  progressBar: { width: "120px" },
  // MatterCard / IssueLine
  card: { display: "grid", gridTemplateColumns: "4px minmax(0, 1fr)", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2),
    borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1, overflow: "hidden" },
  sev: { alignSelf: "stretch" },
  sevHigh: { backgroundColor: tokens.colorStatusDangerBorderActive },
  sevMedium: { backgroundColor: tokens.colorStatusWarningBorderActive },
  sevLow: { backgroundColor: tokens.colorNeutralStroke1 },
  cardMain: { display: "flex", flexDirection: "column", ...shorthands.padding(tokens.spacingVerticalS, 0, tokens.spacingVerticalXS) },
  cardHead: { display: "flex", alignItems: "baseline", gap: tokens.spacingHorizontalS, flexWrap: "wrap", ...shorthands.padding(0, tokens.spacingHorizontalM, tokens.spacingVerticalXXS) },
  issue: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto auto", alignItems: "center", columnGap: tokens.spacingHorizontalM,
    width: "100%", boxSizing: "border-box", textAlign: "left", ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalM),
    backgroundColor: "transparent", ...shorthands.borderStyle("none"), color: "inherit", fontFamily: "inherit", fontSize: "inherit", lineHeight: "inherit" },
  issueBtn: { cursor: "pointer", ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover },
    ":focus-visible": { outlineWidth: "2px", outlineStyle: "solid", outlineColor: tokens.colorStrokeFocus2, outlineOffset: "-2px" } },
  issueMain: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, minWidth: 0 },
  issueText: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 },
  issueRule: { color: tokens.colorNeutralForeground3, whiteSpace: "nowrap" },
  dotIcon: { color: tokens.colorNeutralForeground3, flexShrink: 0 },
  uncObs: { color: tokens.colorPaletteBlueForeground2, flexShrink: 0 },
  uncGap: { color: tokens.colorStatusWarningForeground1, flexShrink: 0 },
  trailing: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, color: tokens.colorNeutralForeground3, whiteSpace: "nowrap" },
  // CountFilters
  filters: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: tokens.spacingHorizontalS },
  fcard: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: tokens.spacingVerticalXXS, textAlign: "left",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2),
    borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1, color: tokens.colorNeutralForeground1,
    fontFamily: "inherit", cursor: "pointer",
    ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover },
    ":focus-visible": { outlineWidth: "2px", outlineStyle: "solid", outlineColor: tokens.colorStrokeFocus2 } },
  fcardOn: { ...shorthands.borderColor(tokens.colorBrandStroke1), outlineWidth: "1px", outlineStyle: "solid", outlineColor: tokens.colorBrandStroke1,
    backgroundColor: tokens.colorBrandBackground2, ":hover": { backgroundColor: tokens.colorBrandBackground2Hover } },
  fcardEmpty: { cursor: "default", color: tokens.colorNeutralForeground4, ":hover": { backgroundColor: tokens.colorNeutralBackground1 } },
  fhead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalXS, color: tokens.colorNeutralForeground2 },
  fheadOn: { color: tokens.colorBrandForeground1 },
  fcount: { lineHeight: tokens.lineHeightHero700 },
  fbar: { width: "100%" },
  urgent: { color: tokens.colorStatusDangerForeground1, fontWeight: tokens.fontWeightSemibold },
  cardNote: { ...shorthands.padding(tokens.spacingVerticalXXS, tokens.spacingHorizontalM, tokens.spacingVerticalXS), color: tokens.colorNeutralForeground3 },
  // AggregateCard
  aggregate: { ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM) },
  aggIcon: { color: tokens.colorBrandForeground1, fontSize: "20px", display: "flex", flexShrink: 0 },
  aggText: { display: "flex", flexDirection: "column", minWidth: 0 },
  // RecordRow
  rec: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1, ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalM) },
  recHl: { ...shorthands.borderColor(tokens.colorBrandStroke1) },
  recHead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, minWidth: 0 },
  recText: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0, flex: 1 },
});

// ── State ────────────────────────────────────────────────────────────────────────────

/** "Done" = an Authorized record whose class is Routine: your own work, finished (sprk_decisionoutcome reads wrong for it — finding 28). */
type ChipState = FlagStatus | DecisionKind | "Done";
const CHIP: Record<ChipState, { label: string; color: "brand" | "success" | "warning" | "informative" | "important" | "danger"; appearance: "tint" | "outline"; icon: React.ReactElement; tip: string }> = {
  Open: { label: "To decide", color: "brand", appearance: "outline", icon: <CircleSmallFilled />, tip: "Waiting for a decision." },
  Acted: { label: "Acted", color: "success", appearance: "tint", icon: <CheckmarkCircleFilled />, tip: "A person decided, through the gate." },
  Dismissed: { label: "Dismissed", color: "warning", appearance: "outline", icon: <PersonRegular />, tip: "A person dismissed it with a reason. Counts toward suppression." },
  ConditionCleared: { label: "Cleared itself", color: "informative", appearance: "tint", icon: <ArrowSyncCircleRegular />, tip: "No one decided. The rule stopped being true on re-evaluation. Never counts toward suppression." },
  Superseded: { label: "Superseded", color: "important", appearance: "outline", icon: <ArrowForwardRegular />, tip: "Replaced by a newer flag on the same subject." },
  PolicyRetired: { label: "Rule retired", color: "important", appearance: "outline", icon: <ArchiveRegular />, tip: "The rule was retired; nothing was decided." },
  Authorized: { label: "Authorized", color: "success", appearance: "tint", icon: <CheckmarkCircleFilled />, tip: "Approved at the gate; the action ran." },
  Denied: { label: "Denied", color: "danger", appearance: "outline", icon: <DismissCircleRegular />, tip: "Proposal declined at the gate; nothing ran; the flag stayed open." },
  Done: { label: "Done", color: "success", appearance: "outline", icon: <CheckmarkCircleFilled />, tip: "Your own work, finished — a Routine record. In the audit trail; filtered out of the Report Card." },
};

/** One chip shape for every lifecycle and decision state. Colour is the only variable. */
export const StatusChip: React.FC<{ state: ChipState }> = ({ state }) => {
  const s = useStyles();
  const c = CHIP[state];
  return (
    <Tooltip content={c.tip} relationship="description">
      <Badge className={s.chip} shape="rounded" appearance={c.appearance} color={c.color} icon={c.icon}>{c.label}</Badge>
    </Tooltip>
  );
};

export const SeverityEdge: React.FC<{ severity: Severity | null }> = ({ severity }) => {
  const s = useStyles();
  return <span aria-hidden className={mergeClasses(s.sev, severity === "high" ? s.sevHigh : severity === "medium" ? s.sevMedium : s.sevLow)} />;
};

// ── Navigation & disclosure ──────────────────────────────────────────────────────────

/** Open a thing: always a text link with ›. */
export const ObjectLink: React.FC<{ children: React.ReactNode; onClick: () => void }> = ({ children, onClick }) => (
  <Link onClick={onClick}>{children} ›</Link>
);

/** Reveal detail: always a chevron + label. Nothing else expands. */
export const Disclosure: React.FC<{ label: string; count?: number; defaultOpen?: boolean; children: React.ReactNode }> = ({ label, count, defaultOpen, children }) => {
  const s = useStyles();
  const [open, setOpen] = React.useState(!!defaultOpen);
  const id = React.useId();
  return (
    <div className={s.disclosure}>
      <Button appearance="transparent" size="small" className={s.disclosureBtn} icon={open ? <ChevronDownRegular /> : <ChevronRightRegular />}
        aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {label}{count !== undefined ? ` (${count})` : ""}
      </Button>
      {open && <div id={id}>{children}</div>}
    </div>
  );
};

export const StepLabel: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => {
  const s = useStyles();
  return (
    <div className={s.step}>
      <span className={s.stepNum} aria-hidden>{n}</span>
      <Text weight="semibold" size={400}>{children}</Text>
    </div>
  );
};

export const ReviewProgress: React.FC<{ decided: number; total: number }> = ({ decided, total }) => {
  const s = useStyles();
  return (
    <div className={s.progress}>
      <ProgressBar className={s.progressBar} value={total ? decided / total : 0} max={1} thickness="large" aria-label={`${decided} of ${total} decided today`} />
      <Caption1 className={s.muted}>{decided} of {total} decided today</Caption1>
    </div>
  );
};

export const ReviewNav: React.FC<{ onPrev: () => void; onNext: () => void }> = ({ onPrev, onNext }) => (
  <>
    <Tooltip content="Previous issue" relationship="label"><Button appearance="subtle" icon={<ChevronLeftRegular />} onClick={onPrev} /></Tooltip>
    <Tooltip content="Next issue" relationship="label"><Button appearance="subtle" icon={<ChevronRightRegular />} onClick={onNext} /></Tooltip>
  </>
);

// ── Evidence ─────────────────────────────────────────────────────────────────────────

export function sourceText(e: Evidence, clock: string): string {
  const src = sourceById(e.provenance.sourceId);
  if (src.freshness === "unbound") return `${src.name} · not connected`;
  if (src.mode === "live" || src.mode === "system of record") return `${src.name} · live`;
  return `${src.name} · ${relative(e.provenance.asOf, clock)}${src.freshness === "stale" ? " · stale" : ""}`;
}

export const TierMark: React.FC<{ tier: Evidence["tier"] }> = ({ tier }) => {
  const s = useStyles();
  if (tier === "Fact") return <CircleFilled className={s.markFact} aria-label="Fact" />;
  if (tier === "Observation") return <CircleHalfFillRegular className={s.markObs} aria-label="Interpretation" />;
  return <WarningRegular className={s.markGap} aria-label="Missing" />;
};

/** Fact = stated flatly. Interpretation = labelled, with its confidence. Missing = shown as a hole, never a zero. */
export const EvidenceLine: React.FC<{ e: Evidence; onOpen?: () => void }> = ({ e, onOpen }) => {
  const s = useStyles();
  const { state } = useConsole();
  const label = e.tier === "Fact" ? "Fact" : e.tier === "Observation" ? `Interpretation ${Math.round((e.confidence ?? 0) * 100)}%` : "Missing";
  const secondary = [e.detail, sourceText(e, state.clock)].filter(Boolean).join(" · ");
  return (
    <div className={mergeClasses(s.ev, e.tier === "Gap" && s.evGap)}>
      <span className={s.evMark}><TierMark tier={e.tier} /></span>
      <Caption1 className={s.evLabel}>{label}</Caption1>
      <div className={s.evBody}>
        <Text size={300}>
          {e.text}
          {!e.tests && <Caption1 className={s.context}> — context, not tested by this rule</Caption1>}
        </Text>
        {e.quote && <Caption1 className={s.quote}>“{e.quote}”</Caption1>}
        <Caption1 className={s.muted}>
          {secondary}{e.objectLink && onOpen ? " · " : ""}
          {e.objectLink && onOpen && <ObjectLink onClick={onOpen}>{e.objectLink}</ObjectLink>}
        </Caption1>
      </div>
    </div>
  );
};

// ── Decide ───────────────────────────────────────────────────────────────────────────

export interface OutcomeDef {
  value: string;
  icon: React.ReactElement;
  title: string;
  summary: string;
  recommended?: boolean;
}

/** Choosing what happens: the ONE shape for every action on every signal. */
export const OutcomeGroup: React.FC<{
  label: string;
  options: OutcomeDef[];
  value: string | undefined;
  onChange: (v: string) => void;
  renderSelected?: (v: string) => React.ReactNode;
}> = ({ label, options, value, onChange, renderSelected }) => {
  const s = useStyles();
  return (
    // Fields inside the chosen card can contain their own radio groups (e.g. a dismissal reason); their change
    // events must not be read as a change of outcome.
    <RadioGroup aria-label={label} value={value ?? ""} className={s.outcomes}
      onChange={(_e, d) => { if (options.some((o) => o.value === d.value)) onChange(d.value); }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <div key={o.value} className={mergeClasses(s.outcome, on && s.outcomeOn)}>
            <Radio className={s.outcomeRadio} value={o.value} label={{
              style: { width: "100%" },
              children: (
                <span className={s.outcomeLabel}>
                  <span className={s.outcomeIcon} aria-hidden>{o.icon}</span>
                  <span>
                    <span className={s.outcomeTitle}>
                      <Text weight="semibold">{o.title}</Text>
                      {o.recommended && <Badge size="small" appearance="tint" color="brand">Rule's recommendation</Badge>}
                    </span>
                    <Caption1 className={s.muted} block>{o.summary}</Caption1>
                  </span>
                </span>
              ),
            }} />
            {on && renderSelected && (
              <div className={s.outcomeBody} onChange={(e) => e.stopPropagation()}>{renderSelected(o.value)}</div>
            )}
          </div>
        );
      })}
    </RadioGroup>
  );
};

/** Confirming: the ONE place a decision is committed. Always: note · Decide later · Confirm. */
export const DecisionBar: React.FC<{
  note: React.ReactNode;
  confirmLabel: string;
  disabled: boolean;
  onConfirm: () => void;
  onLater: () => void;
}> = ({ note, confirmLabel, disabled, onConfirm, onLater }) => {
  const s = useStyles();
  return (
    <div className={s.bar} role="region" aria-label="Confirm decision">
      <div className={s.barNote}>
        <span className={s.stepNum} aria-hidden>3</span>
        <Caption1>{note}</Caption1>
      </div>
      <Button onClick={onLater}>Decide later</Button>
      <Button appearance="primary" disabled={disabled} onClick={onConfirm}>{confirmLabel}</Button>
    </div>
  );
};

// ── List ─────────────────────────────────────────────────────────────────────────────

/** One issue on one line. Clickable when it can be reviewed; static elsewhere (e.g. the audit-only Context pane). */
export const IssueLine: React.FC<{ flag: Flag; onOpen?: () => void; trailing?: React.ReactNode }> = ({ flag, onOpen, trailing }) => {
  const s = useStyles();
  const { state } = useConsole();
  const policy = policyOf(state.policies, flag.policyCode);
  const obs = flag.evidence.find((e) => e.tier === "Observation" && e.tests); // context-only interpretations don't mark the row
  const gap = flag.evidence.some((e) => e.tier === "Gap");
  const open = flag.status === "Open";
  const due = dueText(flag, state.clock); // Do lane: the due date is what matters, not the item's age
  const headline = flag.headline.map((h) => h.text).join("");
  const inner = (
    <>
      <span className={s.issueMain}>
        {obs && <Tooltip content={`Rests on an AI interpretation (${Math.round((obs.confidence ?? 0) * 100)}%)`} relationship="label"><CircleHalfFillRegular className={s.uncObs} /></Tooltip>}
        {gap && <Tooltip content="A source is stale — part of the evidence is missing" relationship="label"><WarningRegular className={s.uncGap} /></Tooltip>}
        {!obs && !gap && <CircleFilled className={s.dotIcon} style={{ fontSize: 6 }} aria-hidden />}
        <Text className={s.issueText} size={300} title={headline}>{headline}</Text>
      </span>
      <Caption1 className={s.issueRule}>{policy.shortName}</Caption1>
      <span className={s.trailing}>
        {trailing ?? (open
          ? <Caption1 className={due && /overdue|late/.test(due) ? s.urgent : undefined}>{due ?? `${daysBetween(flag.raisedAt, state.clock)}d`}</Caption1>
          : <StatusChip state={flag.status} />)}
        {onOpen && <ChevronRightRegular aria-hidden />}
      </span>
    </>
  );
  return onOpen
    ? <button type="button" className={mergeClasses(s.issue, s.issueBtn)} onClick={onOpen} aria-label={`Review: ${headline} — ${policy.shortName}`}>{inner}</button>
    : <div className={s.issue}>{inner}</div>;
};

const SEV_RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

/** A matter and its issues — the worklist row. Rows resolve to an object (the matter). */
export const MatterCard: React.FC<{ matter: Matter; flags: Flag[]; onOpen?: (flagId: string) => void; trailingFor?: (f: Flag) => React.ReactNode; note?: string }> = ({
  matter, flags, onOpen, trailingFor, note,
}) => {
  const s = useStyles();
  const open = flags.filter((f) => f.status === "Open");
  const sev = open.length ? open.map((f) => f.severity).sort((a, b) => SEV_RANK[a] - SEV_RANK[b])[0] : null;
  return (
    <div className={s.card} role="group" aria-label={`${matter.name}, ${flags.length} ${flags.length === 1 ? "issue" : "issues"}`}>
      <SeverityEdge severity={sev} />
      <div className={s.cardMain}>
        <div className={s.cardHead}>
          <Text weight="semibold">{matter.name}</Text>
          <Caption1 className={s.muted}>{matter.number} · {matter.firm}</Caption1>
        </div>
        {flags.map((f) => <IssueLine key={f.id} flag={f} onOpen={onOpen ? () => onOpen(f.id) : undefined} trailing={trailingFor?.(f)} />)}
        {note && <Caption1 className={s.cardNote}>{note}</Caption1>}
      </div>
    </div>
  );
};

/**
 * A count of work that lives on another surface (Email Review), as one row in the worklist: one place to start the day,
 * the bulk work where bulk work belongs (spec FR-29). It is not a Signal and not in the lane counts (A-5).
 */
export const AggregateCard: React.FC<{ icon: React.ReactElement; title: string; detail: string; linkLabel: string; onOpen: () => void }> = ({
  icon, title, detail, linkLabel, onOpen,
}) => {
  const s = useStyles();
  return (
    <div className={s.card} role="group" aria-label={title}>
      <SeverityEdge severity={null} />
      <button type="button" className={mergeClasses(s.issue, s.issueBtn, s.aggregate)} onClick={onOpen} aria-label={`${title} — ${linkLabel}`}>
        <span className={s.issueMain}>
          <span className={s.aggIcon} aria-hidden>{icon}</span>
          <span className={s.aggText}>
            <Text weight="semibold">{title}</Text>
            <Caption1 className={s.muted}>{detail}</Caption1>
          </span>
        </span>
        <Caption1 className={s.issueRule}>{linkLabel}</Caption1>
        <span className={s.trailing}><ChevronRightRegular aria-hidden /></span>
      </button>
    </div>
  );
};

// ── Filter ───────────────────────────────────────────────────────────────────────────

export interface CountFilterDef {
  value: string | null;      // null = everything
  label: string;
  icon: React.ReactElement;
  count: number;
  note?: string;
  urgent?: boolean;          // note shown as urgent (e.g. overdue)
  progress?: number;         // 0..1 — optional, for the "everything" card
  hint?: string;
}

/**
 * Filter a list by what has to be done. Counts always describe the FULL list, so a filter can never hide work
 * without saying so. One card is selected at a time; selecting it again (or "All") clears the filter.
 */
export const CountFilters: React.FC<{ label: string; items: CountFilterDef[]; value: string | null; onChange: (v: string | null) => void }> = ({
  label, items, value, onChange,
}) => {
  const s = useStyles();
  return (
    <div role="group" aria-label={label} className={s.filters}>
      {items.map((it) => {
        const on = it.value === value;
        const empty = it.count === 0 && it.value !== null;
        const card = (
          <button key={it.label} type="button" aria-pressed={on} disabled={empty}
            className={mergeClasses(s.fcard, on && s.fcardOn, empty && s.fcardEmpty)}
            onClick={() => onChange(on && it.value !== null ? null : it.value)}>
            <span className={mergeClasses(s.fhead, on && s.fheadOn)}>{it.icon}<Caption1>{it.label}</Caption1></span>
            <Text size={700} weight="semibold" className={s.fcount}>{it.count}</Text>
            {it.progress !== undefined && <ProgressBar className={s.fbar} value={it.progress} max={1} thickness="medium" aria-hidden />}
            {it.note && <Caption1 className={it.urgent ? s.urgent : s.muted}>{it.note}</Caption1>}
          </button>
        );
        return it.hint && !empty
          ? <Tooltip key={it.label} content={it.hint} relationship="description">{card}</Tooltip>
          : card;
      })}
    </div>
  );
};

// ── Record ───────────────────────────────────────────────────────────────────────────

/** A Decision Record entry, one line, with the full entry behind a Disclosure. Append-only: no edit, no delete.
 *  `onOpen` (v3): opens the decided issue in the decision wizard, read-only. */
export const RecordRow: React.FC<{ record: DecisionRecord; showMatter?: boolean; onOpen?: () => void }> = ({ record: r, showMatter, onOpen }) => {
  const s = useStyles();
  const { state } = useConsole();
  const m = state.matters.find((x) => x.id === r.matterId);
  return (
    <div className={mergeClasses(s.rec, state.highlight === r.id && s.recHl)}>
      <div className={s.recHead}>
        <StatusChip state={r.recordClass === "Routine" ? "Done" : r.kind} />
        <Caption1><strong>{r.id}</strong></Caption1>
        <Caption1 className={s.muted}>{fmtDate(r.at)} {fmtTime(r.at)}</Caption1>
        <Text size={200} className={s.recText}>{showMatter ? `${m?.name ?? "No matter"} — ` : ""}{r.proposed} → {r.outcome}</Text>
        {onOpen && <Caption1><ObjectLink onClick={onOpen}>Open</ObjectLink></Caption1>}
      </div>
      <Disclosure label="Full entry" defaultOpen={state.highlight === r.id}>
        <DecisionEntry record={r} />
      </Disclosure>
    </div>
  );
};
