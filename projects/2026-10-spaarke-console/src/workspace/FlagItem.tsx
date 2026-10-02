// THE row component. Renders every signal shape (cross-source, threshold, SLA, gap) and every
// flag state from data alone. There is intentionally no branch on policy, shape or signal
// type in this file — if one is ever needed, that is a finding, not a fix.
import * as React from "react";
import {
  Badge, Button, Caption1, Link, Tooltip, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ChevronDownRegular, ChevronRightRegular, DismissRegular, MailRegular, TrayItemAddRegular, WarningRegular,
} from "@fluentui/react-icons";
import type { Flag } from "../model/types";
import { ACTIONS } from "../model/mockData";
import { daysBetween, fmtDate, fmtDateTime } from "../model/format";
import { policyOf, suppressionOf } from "../model/derive";
import { matterById, sourceById, useConsole } from "../model/store";
import { PolicyChip, SectionLabel, SeverityIcon, StatusBadge } from "../ui/bits";
import { Sentence } from "../ui/Sentence";
import { InlineDecision } from "../decision/containers";
import { useDecide } from "../decision/useDecide";
import { EvidenceList, WhyFired } from "./Evidence";

const useStyles = makeStyles({
  row: { display: "grid", gridTemplateColumns: "28px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), borderRadius: tokens.borderRadiusMedium,
    transitionProperty: "background-color", transitionDuration: tokens.durationNormal },
  rowHl: { backgroundColor: tokens.colorBrandBackground2 },
  rowClosed: { opacity: 0.92 },
  gutter: { paddingTop: "2px" },
  main: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS, minWidth: 0 },
  top: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", columnGap: tokens.spacingHorizontalM, alignItems: "start" },
  sentenceBtn: { backgroundColor: "transparent", ...shorthands.borderStyle("none"), ...shorthands.padding(0), ...shorthands.margin(0), fontFamily: "inherit", fontSize: "inherit", lineHeight: "inherit", color: "inherit", textAlign: "left", width: "100%", cursor: "pointer", display: "block", minWidth: 0, borderRadius: tokens.borderRadiusSmall,
    ":focus-visible": { outlineWidth: "2px", outlineStyle: "solid", outlineColor: tokens.colorStrokeFocus2 } },
  quick: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalXS },
  meta: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap", color: tokens.colorNeutralForeground3 },
  dot: { color: tokens.colorNeutralForeground4 },
  closed: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  closedNote: { color: tokens.colorNeutralForeground2 },
  expanded: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, paddingTop: tokens.spacingVerticalXS },
  actions: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  footer: { color: tokens.colorNeutralForeground3 },
  warn: { color: tokens.colorStatusWarningForeground1 },
});

const Dot = () => { const s = useStyles(); return <span className={s.dot} aria-hidden>·</span>; };

export const FlagItem: React.FC<{ flag: Flag; showMatter?: boolean; readOnly?: boolean }> = ({ flag, showMatter, readOnly }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const { start } = useDecide();
  const open = flag.status === "Open";
  const expandable = flag.evidence.length > 0;
  const expanded = expandable && state.expanded.includes(flag.id) && !readOnly;
  const matter = matterById(state, flag.matterId);
  const policy = policyOf(state.policies, flag.policyCode);
  const sup = suppressionOf(state.suppressions, flag.matterId, flag.policyCode);
  const staged = state.staged.filter((x) => x.flagId === flag.id);
  const stageMode = state.surface === "stage";
  const observations = flag.evidence.filter((e) => e.tier === "Observation");
  const hasGap = flag.evidence.some((e) => e.tier === "Gap");
  const age = daysBetween(flag.raisedAt, state.clock);
  const toggle = () => expandable && !readOnly && dispatch({ type: "toggle-expanded", flagId: flag.id });
  const bodyId = `flag-body-${flag.id}`;

  const actionButton = (actionId: string, i: number, size: "small" | "medium" = "medium") => {
    const a = ACTIONS[actionId];
    const isDismiss = actionId === "dismiss";
    const label = isDismiss ? (size === "small" ? "Dismiss" : "Dismiss — reason required") : a.label;
    const btn = (
      <Button key={actionId} size={size}
        appearance={i === 0 ? "primary" : isDismiss ? "subtle" : "secondary"}
        icon={stageMode ? <TrayItemAddRegular /> : isDismiss ? <DismissRegular /> : actionId.includes("inquiry") ? <MailRegular /> : undefined}
        onClick={(e) => { e.stopPropagation(); start(flag.id, actionId); }}>
        {label}
      </Button>
    );
    return stageMode
      ? <Tooltip key={actionId} content="Stage — nothing happens until you review and commit" relationship="description">{btn}</Tooltip>
      : btn;
  };

  return (
    <div className={mergeClasses(s.row, state.highlight === flag.id && s.rowHl, !open && s.rowClosed)}
      role="article" aria-label={`${flag.id}, ${flag.status}, Matter ${matter.number}`}>
      <div className={s.gutter}><SeverityIcon severity={open ? flag.severity : "low"} /></div>
      <div className={s.main}>
        <div className={s.top}>
          {expandable && !readOnly ? (
            <button type="button" className={s.sentenceBtn} onClick={toggle} aria-expanded={expanded} aria-controls={bodyId}>
              <Sentence segments={flag.sentence} clamp={!expanded} muted={!open} />
            </button>
          ) : (
            <Sentence segments={flag.sentence} muted={!open} marks={open} />
          )}
          <div className={s.quick}>
            {open && !readOnly && !expanded && (
              <>
                {actionButton(flag.actionIds[0], 0, "small")}
                {flag.actionIds.includes("dismiss") && actionButton("dismiss", 9, "small")}
              </>
            )}
            {expandable && !readOnly && (
              <Button appearance="subtle" size="small" icon={expanded ? <ChevronDownRegular /> : <ChevronRightRegular />}
                aria-label={expanded ? "Collapse evidence" : "Expand evidence"} aria-expanded={expanded} aria-controls={bodyId}
                onClick={toggle} />
            )}
          </div>
        </div>

        <div className={s.meta}>
          {showMatter && (
            <>
              <Link onClick={() => dispatch({ type: "select-matter", matterId: matter.id })}>Matter {matter.number} · {matter.name}</Link>
              <Dot />
            </>
          )}
          <PolicyChip code={flag.policyCode} version={flag.policyVersion}
            onClick={() => dispatch({ type: "set", patch: { workspaceTab: "policies" } })} />
          <Caption1>{policy.shape} · reads {policy.reads.map((r) => sourceById(r).name).join(" + ")}</Caption1>
          {flag.subject.kind !== "Matter" && (<><Dot /><Badge size="small" appearance="tint" color="informative">about {flag.subject.label}</Badge></>)}
          <Dot />
          <Caption1>raised {fmtDate(flag.raisedAt)}{open ? ` · ${age} ${age === 1 ? "day" : "days"} open` : ""}</Caption1>
          {open && observations.map((o) => (
            <Badge key={o.id} size="small" appearance="outline" color="informative">Observation {o.confidence?.toFixed(2)}</Badge>
          ))}
          {open && hasGap && <Badge size="small" appearance="tint" color="warning" icon={<WarningRegular />}>Gap in evidence</Badge>}
          {open && sup && !sup.permanent && (
            <Tooltip content={`Prior dismissals: ${sup.reasons.join("; ")}`} relationship="description">
              <Caption1 className={s.warn}>{sup.dismissals} prior {sup.dismissals === 1 ? "dismissal" : "dismissals"} of {policy.suppression.maxDismissals}</Caption1>
            </Tooltip>
          )}
          {staged.map((x) => (
            <Badge key={x.key} size="small" appearance="filled" color="brand" icon={<TrayItemAddRegular />}>Staged: {ACTIONS[x.actionId].label}</Badge>
          ))}
        </div>

        {!open && (
          <div className={s.closed}>
            <StatusBadge status={flag.status} />
            <Caption1>{flag.closedBy} · {flag.closedAt ? fmtDateTime(flag.closedAt) : ""}</Caption1>
            {flag.decisionId && (
              <Link onClick={() => dispatch({ type: "select-matter", matterId: flag.matterId, tab: "decisions", highlight: flag.decisionId })}>
                {flag.decisionId}
              </Link>
            )}
            {flag.status === "ConditionCleared" && <Caption1 className={s.closedNote}>· no Decision Record — no one decided</Caption1>}
            {flag.closedNote && <Caption1 className={s.closedNote} block>{flag.closedNote}</Caption1>}
          </div>
        )}

        {expanded && (
          <div id={bodyId} className={s.expanded}>
            <div><SectionLabel>Evidence</SectionLabel><EvidenceList flag={flag} /></div>
            <WhyFired flag={flag} />
            {open && (
              <div>
                <SectionLabel>Actions{stageMode ? " — staged, not executed, until you commit" : ""}</SectionLabel>
                <div className={s.actions}>{flag.actionIds.map((id, i) => actionButton(id, i))}</div>
              </div>
            )}
            <InlineDecision flagId={flag.id} />
            <Caption1 className={s.footer}>
              Flagged by {flag.policyCode} v{flag.policyVersion} — “{policy.name}” · in force since{" "}
              {fmtDate(policy.versions.find((v) => v.version === flag.policyVersion)!.from, true)} · {flag.id}
            </Caption1>
          </div>
        )}
      </div>
    </div>
  );
};

