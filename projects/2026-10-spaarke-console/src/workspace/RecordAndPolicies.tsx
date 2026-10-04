import * as React from "react";
import {
  Badge, Caption1, Link, MessageBar, MessageBarBody, ProgressBar, Tab, TabList, Text, Title3, Tooltip,
  makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import { LockClosedRegular, OpenRegular } from "@fluentui/react-icons";
import type { DecisionKind } from "../model/types";
import { actionRate } from "../model/derive";
import { fmtDate } from "../model/format";
import { sourceById, useConsole } from "../model/store";
import { RecordRow } from "../kit/Kit";

const useStyles = makeStyles({
  inner: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL) },
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  muted: { color: tokens.colorNeutralForeground3 },
  note: { display: "flex", gap: tokens.spacingHorizontalS, alignItems: "flex-start", color: tokens.colorNeutralForeground3 },
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: tokens.spacingHorizontalM },
  card: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalL),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1 },
  row: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  kv: { display: "grid", gridTemplateColumns: "96px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, rowGap: tokens.spacingVerticalXXS },
  noisy: { color: tokens.colorStatusWarningForeground1 },
  versions: { margin: 0, paddingLeft: tokens.spacingHorizontalL },
});

export const DecisionRecordView: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [filter, setFilter] = React.useState<"All" | DecisionKind>("All");
  const count = (k: DecisionKind) => state.decisions.filter((d) => d.kind === k).length;
  const list = state.decisions.filter((d) => filter === "All" || d.kind === filter);
  // v3: a decided issue opens in the decision wizard, read-only; ‹ › browse the issues behind this list.
  const known = (ids: string[]) => ids.find((id) => state.flags.some((f) => f.id === id));
  const browse = [...new Set(list.map((d) => known(d.flagIds)).filter((x): x is string => !!x))];
  const openFor = (ids: string[]) => {
    const flagId = known(ids);
    return state.layout === "v3" && flagId ? () => dispatch({ type: "review-open", flagId, ids: browse }) : undefined;
  };
  return (
    <div className={s.inner}>
      <div className={s.head}>
        <Title3 as="h2">Decision Record</Title3>
        <div className={s.note}>
          <LockClosedRegular aria-hidden />
          <Caption1>
            Append-only. Every gate decision writes exactly one entry — authorized, dismissed or rejected. Nothing here can be edited
            or deleted; a correction is a new entry. A flag that cleared on its own was not a decision and has no entry.
          </Caption1>
        </div>
      </div>
      <TabList size="small" selectedValue={filter} onTabSelect={(_e, d) => setFilter(d.value as typeof filter)} aria-label="Filter decisions">
        <Tab value="All">All ({state.decisions.length})</Tab>
        <Tab value="Authorized">Authorized ({count("Authorized")})</Tab>
        <Tab value="Dismissed">Dismissed ({count("Dismissed")})</Tab>
        <Tab value="Rejected">Rejected ({count("Rejected")})</Tab>
      </TabList>
      <div className={s.list}>
        {list.map((d) => <RecordRow key={d.id} record={d} showMatter onOpen={openFor(d.flagIds)} />)}
      </div>
    </div>
  );
};

const STATUS_COLOR = { "In force": "success", Dormant: "warning", Retired: "informative" } as const;

export const PoliciesView: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  return (
    <div className={s.inner}>
      <div className={s.head}>
        <Title3 as="h2">Rules</Title3>
        <Caption1 className={s.muted}>
          Read-only here. Authoring, versioning and approval live in Spaarke Matter Management, where Dataverse provides the
          form, version list, row security and audit.
        </Caption1>
      </div>
      <div className={s.grid}>
        {state.policies.map((p) => {
          const r = actionRate(p);
          const current = p.versions[p.versions.length - 1];
          return (
            <section key={p.code} className={s.card} aria-label={p.code}>
              <div className={s.row}>
                <Badge appearance="tint" color={STATUS_COLOR[p.status]}>{p.status}</Badge>
                <Text weight="semibold">{p.code} v{current.version}</Text>
                <Caption1 className={s.muted}>{p.shape} · {p.ruleType} rule · {p.severity} severity</Caption1>
              </div>
              <Text size={300}>“{p.name}”</Text>
              {p.status === "Dormant" && (
                <MessageBar intent="warning" layout="multiline"><MessageBarBody>{p.dormantBecause}</MessageBarBody></MessageBar>
              )}
              <div className={s.kv}>
                <Caption1 className={s.muted}>Reads</Caption1>
                <Caption1>{p.reads.map((id) => { const src = sourceById(id); return `${src.name}${src.freshness !== "fresh" ? ` (${src.freshness})` : ""}`; }).join(" + ")}</Caption1>
                <Caption1 className={s.muted}>Predicate</Caption1>
                <Caption1>{current.summary}</Caption1>
                <Caption1 className={s.muted}>Suppression</Caption1>
                <Caption1>{p.suppression.windowDays}-day window after a dismissal; suppressed after {p.suppression.maxDismissals}; re-raised on {p.suppression.reRaiseOn}</Caption1>
              </div>
              {p.status !== "Dormant" && (
                <div>
                  <div className={s.row}>
                    <Caption1 className={s.muted}>Action rate (v{current.version}, 90 days)</Caption1>
                    <Caption1 className={r.noisy ? s.noisy : undefined}>
                      {r.rate === null ? "—" : `${Math.round(r.rate * 100)}%`} · {p.acted} acted of {r.decided} decided
                    </Caption1>
                  </div>
                  <ProgressBar value={r.rate ?? 0} max={1} color={r.noisy ? "warning" : "brand"} thickness="large" aria-label={`Action rate for ${p.code}`} />
                  {r.noisy && <Caption1 className={s.noisy}>Below half — this rule may be generating noise. Candidate for re-thresholding or retirement.</Caption1>}
                  {r.tooFew && <Caption1 className={s.muted}>Too few decisions to judge yet.</Caption1>}
                </div>
              )}
              <div>
                <Caption1 className={s.muted}>Versions</Caption1>
                <ul className={s.versions}>
                  {p.versions.map((v) => (
                    <li key={v.version}>
                      <Caption1>
                        <strong>v{v.version}</strong> · {fmtDate(v.from, true)}{v.to ? ` – ${fmtDate(v.to, true)}` : " – in force"} · {v.summary}
                        {v.retiredBecause ? ` Retired: ${v.retiredBecause}` : ""}
                      </Caption1>
                    </li>
                  ))}
                </ul>
              </div>
              <Tooltip content="Policy authoring is a model-driven form — not part of the Console" relationship="description">
                <Link disabled inline={false}>Edit in Matter Management <OpenRegular /></Link>
              </Tooltip>
            </section>
          );
        })}
      </div>
    </div>
  );
};
