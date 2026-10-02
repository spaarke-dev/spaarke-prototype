// Small shared vocabulary: severity, epistemic tier, flag status, clause marks, provenance.
// Every visual distinction here maps to a rule in ontology-architecture-feedback §4.3.
import * as React from "react";
import {
  Badge, Caption1, Text, Tooltip, makeStyles, mergeClasses, tokens,
} from "@fluentui/react-components";
import {
  ArchiveRegular, ArrowForwardRegular, ArrowSyncCircleRegular, CheckmarkCircleFilled,
  CircleSmallFilled, DatabaseRegular, ErrorCircleFilled, InfoRegular, LockClosedRegular,
  PersonRegular, PlugDisconnectedRegular, WarningFilled, WarningRegular,
} from "@fluentui/react-icons";
import type { FlagStatus, Provenance, Severity, Tier } from "../model/types";
import { relative } from "../model/format";
import { actionRate, policyOf } from "../model/derive";
import { sourceById, useConsole } from "../model/store";

const useStyles = makeStyles({
  sevHigh: { color: tokens.colorStatusDangerForeground1, fontSize: "20px" },
  sevMed: { color: tokens.colorStatusWarningForeground1, fontSize: "20px" },
  sevLow: { color: tokens.colorNeutralForeground3, fontSize: "20px" },
  stamp: { display: "inline-flex", alignItems: "center", gap: tokens.spacingHorizontalXXS, color: tokens.colorNeutralForeground3 },
  stampStale: { color: tokens.colorStatusWarningForeground1 },
  stampIcon: { fontSize: "14px", flexShrink: 0 },
  label: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, color: tokens.colorNeutralForeground3,
    marginBottom: tokens.spacingVerticalXS },
  labelRule: { flex: 1, height: "1px", backgroundColor: tokens.colorNeutralStroke2 },
  chip: { cursor: "default" },
});

export const SeverityIcon: React.FC<{ severity: Severity }> = ({ severity }) => {
  const s = useStyles();
  const label = `${severity[0].toUpperCase()}${severity.slice(1)} severity`;
  if (severity === "high") return <ErrorCircleFilled className={s.sevHigh} aria-label={label} />;
  if (severity === "medium") return <WarningFilled className={s.sevMed} aria-label={label} />;
  return <InfoRegular className={s.sevLow} aria-label={label} />;
};

/** Epistemic tier. Fact = flat. Observation = visibly an interpretation. Gap = a hole, never a zero. */
export const TierBadge: React.FC<{ tier: Tier }> = ({ tier }) => {
  if (tier === "Fact") return <Badge appearance="tint" color="brand" shape="rounded">Fact</Badge>;
  if (tier === "Observation") return <Badge appearance="outline" color="informative" shape="rounded">Observation</Badge>;
  return <Badge appearance="tint" color="warning" shape="rounded" icon={<WarningRegular />}>Gap</Badge>;
};

const STATUS: Record<FlagStatus, { label: string; color: "danger" | "success" | "important" | "informative" | "warning"; appearance: "tint" | "outline" | "filled"; icon: React.ReactElement; who: string }> = {
  Open: { label: "Open", color: "danger", appearance: "tint", icon: <CircleSmallFilled />, who: "" },
  Acted: { label: "Acted", color: "success", appearance: "tint", icon: <CheckmarkCircleFilled />, who: "A person decided, through the gate." },
  Dismissed: { label: "Dismissed", color: "warning", appearance: "outline", icon: <PersonRegular />, who: "A person dismissed it, with a reason. Counts toward suppression." },
  ConditionCleared: { label: "Condition cleared", color: "informative", appearance: "tint", icon: <ArrowSyncCircleRegular />, who: "No one decided this. The predicate stopped holding on re-evaluation. Never counts toward suppression." },
  Superseded: { label: "Superseded", color: "important", appearance: "outline", icon: <ArrowForwardRegular />, who: "Replaced by a newer flag on the same subject." },
  PolicyRetired: { label: "Policy retired", color: "important", appearance: "outline", icon: <ArchiveRegular />, who: "The rule was retired; nothing was decided about the subject." },
};

export const StatusBadge: React.FC<{ status: FlagStatus }> = ({ status }) => {
  const d = STATUS[status];
  const badge = <Badge appearance={d.appearance} color={d.color} icon={d.icon} shape="rounded">{d.label}</Badge>;
  return d.who ? <Tooltip content={d.who} relationship="description">{badge}</Tooltip> : badge;
};

/** ① ② — ties a sentence segment, a clause and an evidence item together. */
export const ClauseMark: React.FC<{ id: string; tone?: "brand" | "neutral" }> = ({ id, tone = "brand" }) => (
  <Badge size="small" shape="circular" appearance={tone === "brand" ? "filled" : "outline"} color={tone === "brand" ? "brand" : "informative"}
    aria-label={`clause ${id}`}>{id}</Badge>
);

export const PolicyChip: React.FC<{ code: string; version: number; onClick?: () => void }> = ({ code, version, onClick }) => {
  const s = useStyles();
  const { state } = useConsole();
  const p = policyOf(state.policies, code);
  const r = actionRate(p);
  const tip = (
    <div>
      <Text weight="semibold" block>{p.name}</Text>
      <Caption1 block>{p.shape} · {p.ruleType} rule · {p.reads.length} {p.reads.length === 1 ? "source" : "sources"}</Caption1>
      <Caption1 block>Action rate {r.rate === null ? "—" : `${Math.round(r.rate * 100)}%`} ({p.acted} of {r.decided} decided)</Caption1>
    </div>
  );
  return (
    <Tooltip content={tip} relationship="description">
      <Badge appearance="outline" color="informative" shape="rounded" className={s.chip}
        onClick={onClick} role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined}
        onKeyDown={(e) => { if (onClick && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onClick(); } }}>
        {code} v{version}
      </Badge>
    </Tooltip>
  );
};

/** Source + freshness. Stale or unbound sources are visibly not-current. */
export const SourceStamp: React.FC<{ provenance: Provenance; ownership?: "source" | "spaarke"; showVia?: boolean }> = ({ provenance, ownership, showVia }) => {
  const s = useStyles();
  const { state } = useConsole();
  const src = sourceById(provenance.sourceId);
  const bad = src.freshness !== "fresh";
  const Icon = src.freshness === "unbound" ? PlugDisconnectedRegular : ownership === "source" ? LockClosedRegular : DatabaseRegular;
  // Live sources report the source's freshness ("live"), not the item's own date — an email
  // received 19 days ago from a live mailbox is not stale.
  const when = src.freshness === "unbound" ? "not connected" : src.mode === "live" || src.mode === "system of record" ? "live" : `as of ${relative(provenance.asOf, state.clock)}`;
  return (
    <Caption1 className={mergeClasses(s.stamp, bad && s.stampStale)}>
      <Icon className={s.stampIcon} aria-hidden />
      {src.name}{ownership === "source" ? " · read-only" : ownership === "spaarke" ? " · Spaarke-owned" : ""} · {when}{bad && src.freshness === "stale" ? " · stale" : ""}
      {showVia && provenance.via ? ` · linked by ${provenance.via}` : ""}
    </Caption1>
  );
};

export const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const s = useStyles();
  return (
    <div className={s.label}>
      <Caption1><strong>{children}</strong></Caption1>
      <div className={s.labelRule} />
    </div>
  );
};
