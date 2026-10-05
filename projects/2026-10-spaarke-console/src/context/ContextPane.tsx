// The object dossier — "build read surfaces for what you act on". Audit-only, matching the
// production rule for the Context pane: no inputs and no action buttons here.
import * as React from "react";
import {
  Button, Caption1, CounterBadge, Link, Tab, TabList, Text, Tooltip, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  BriefcaseRegular, CalendarRegular, ClipboardTaskRegular, DatabaseRegular, DocumentRegular, EyeOffRegular, HistoryRegular, LinkRegular, LockClosedRegular,
  MailRegular, MoneyRegular, OpenRegular, PanelRightContractRegular, PersonArrowRightRegular, QuestionCircleRegular, ReceiptRegular,
  SendRegular, TaskListLtrRegular,
} from "@fluentui/react-icons";
import type { LinkedObject } from "../model/types";
import { fmtDate, relative } from "../model/format";
import { laneOf, suppressionOf } from "../model/derive";
import { matterById, sourceById, useConsole, type ContextTab } from "../model/store";
import { SourceStamp, SectionLabel } from "../ui/bits";
import { DecisionEntry } from "../ui/DecisionEntry";
import { FlagItem } from "../workspace/FlagItem";
import { IssueLine, RecordRow } from "../kit/Kit";

const useStyles = makeStyles({
  pane: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, minHeight: "44px",
    ...shorthands.padding(0, tokens.spacingHorizontalS, 0, tokens.spacingHorizontalM), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2) },
  spacer: { flex: 1 },
  object: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS, ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM, tokens.spacingVerticalXS) },
  objRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  muted: { color: tokens.colorNeutralForeground3 },
  tabs: { ...shorthands.padding(0, tokens.spacingHorizontalS) },
  body: { flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM, tokens.spacingVerticalXL) },
  attr: { display: "flex", flexDirection: "column", gap: "1px", ...shorthands.padding(tokens.spacingVerticalXS, 0),
    ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke3) },
  attrLabel: { color: tokens.colorNeutralForeground3 },
  gap: { color: tokens.colorStatusWarningForeground1 },
  stand: { display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: tokens.spacingHorizontalS, alignItems: "start", ...shorthands.padding(tokens.spacingVerticalXXS, 0) },
  linkGroup: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  link: { display: "grid", gridTemplateColumns: "20px minmax(0, 1fr)", gap: tokens.spacingHorizontalS, ...shorthands.padding(tokens.spacingVerticalXS, 0),
    ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke3) },
  via: { display: "inline-flex", alignItems: "center", gap: tokens.spacingHorizontalXXS, color: tokens.colorBrandForeground1 },
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  note: { display: "flex", gap: tokens.spacingHorizontalS, alignItems: "flex-start", color: tokens.colorNeutralForeground3 },
  kv: { display: "grid", gridTemplateColumns: "112px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, ...shorthands.padding(tokens.spacingVerticalXXS, 0) },
  kvVal: { display: "flex", alignItems: "flex-start", gap: tokens.spacingHorizontalXS, minWidth: 0 },
  prov: { color: tokens.colorNeutralForeground3, fontSize: "14px", flexShrink: 0, marginTop: "3px", borderRadius: tokens.borderRadiusSmall,
    ":focus-visible": { outlineWidth: "2px", outlineStyle: "solid", outlineColor: tokens.colorStrokeFocus2 } },
  issues: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium, overflow: "hidden" },
});

const LINK_ICON: Record<LinkedObject["kind"], React.ReactElement> = {
  Communication: <MailRegular />, Invoice: <ReceiptRegular />, "Budget revision": <MoneyRegular />, Inquiry: <SendRegular />, Document: <DocumentRegular />,
  Task: <ClipboardTaskRegular />, "To Do": <TaskListLtrRegular />, Event: <CalendarRegular />, "Work assignment": <PersonArrowRightRegular />,
};

export const ContextPane: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const m = matterById(state, state.selectedMatterId);
  const flags = state.flags.filter((f) => f.matterId === m.id);
  const open = flags.filter((f) => f.status === "Open");
  const decisions = state.decisions.filter((d) => d.matterId === m.id);
  const cleared = flags.filter((f) => f.status === "ConditionCleared").length;
  const inquiries = state.inquiries.filter((i) => i.matterId === m.id);
  // v3: a decided issue opens in the decision wizard, read-only, browsing this matter's decided issues.
  const recordFlags = decisions.map((d) => d.flagIds.find((id) => state.flags.some((f) => f.id === id))).filter((x): x is string => !!x);
  const openRecord = (flagIds: string[]) => {
    const flagId = flagIds.find((id) => state.flags.some((f) => f.id === id));
    return state.layout === "v3" && flagId ? () => dispatch({ type: "review-open", flagId, ids: [...new Set(recordFlags)] }) : undefined;
  };

  return (
    <div className={s.pane} role="complementary" aria-label="Context">
      <div className={s.head}>
        <Text weight="semibold">Context</Text>
        <div className={s.spacer} />
        <Button appearance="subtle" icon={<PanelRightContractRegular />} aria-label="Collapse context pane"
          onClick={() => dispatch({ type: "set", patch: { contextCollapsed: true } })} />
      </div>
      <div className={s.object}>
        <div className={s.objRow}>
          <BriefcaseRegular aria-hidden />
          <Caption1 className={s.muted}>Matter {m.number}</Caption1>
          {open.length > 0 && <CounterBadge count={open.length} color="danger" size="small" aria-label={`${open.length} open flags`} />}
        </div>
        <Text size={500} weight="semibold">{m.name}</Text>
        <Caption1 className={s.muted}>{m.practice} · {m.phase} · {m.firm}</Caption1>
        <Tooltip content="Full matter management lives in the model-driven app" relationship="description">
          <Link disabled inline={false}>Open in Matter Management <OpenRegular /></Link>
        </Tooltip>
      </div>
      <TabList className={s.tabs} size="small" selectedValue={state.contextTab}
        onTabSelect={(_e, d) => dispatch({ type: "set", patch: { contextTab: d.value as ContextTab } })} aria-label="Matter context">
        <Tab value="overview">Overview</Tab>
        <Tab value="links">Links ({m.links.length})</Tab>
        <Tab value="flags">{state.layout === "v3" ? "Work items" : state.layout !== "v1" ? "Issues" : "Flags"} ({flags.length})</Tab>
        <Tab value="decisions">Decisions ({decisions.length})</Tab>
      </TabList>

      <div className={s.body}>
        {state.contextTab === "overview" && (
          <>
            <div>
              <SectionLabel>{state.layout !== "v1" ? "Key facts" : "Attributes · who owns each value"}</SectionLabel>
              {state.layout !== "v1" && m.attributes.map((a) => {
                const src = sourceById(a.provenance.sourceId);
                const prov = `${src.name} · ${a.owner === "source" ? "read-only, owned by the source" : "owned by Spaarke"} · ${src.mode === "live" || src.mode === "system of record" ? "live" : `as of ${relative(a.provenance.asOf, state.clock)}`}`;
                return (
                  <div key={a.label} className={s.kv}>
                    <Caption1 className={s.attrLabel}>{a.label}</Caption1>
                    <span className={s.kvVal}>
                      {a.value
                        ? <Text size={300}>{a.value}</Text>
                        : <Text size={300} className={s.gap}>Missing — {src.name} last received {relative(a.provenance.asOf, state.clock)}</Text>}
                      <Tooltip content={prov} relationship="description">
                        <span className={s.prov} tabIndex={0} aria-label={`Source: ${prov}`}>{a.owner === "source" ? <LockClosedRegular /> : <DatabaseRegular />}</span>
                      </Tooltip>
                    </span>
                  </div>
                );
              })}
              {state.layout === "v1" && m.attributes.map((a) => (
                <div key={a.label} className={s.attr}>
                  <Caption1 className={s.attrLabel}>{a.label}</Caption1>
                  {a.value
                    ? <Text size={300}>{a.value}</Text>
                    : <Text size={300} className={s.gap}>Gap — {sourceById(a.provenance.sourceId).name} last received {relative(a.provenance.asOf, state.clock)}; not shown as zero</Text>}
                  <SourceStamp provenance={a.provenance} ownership={a.owner} />
                </div>
              ))}
              {m.attributes.length === 0 && <Caption1 className={s.muted}>Not mirrored in this prototype.</Caption1>}
            </div>
            <div>
              <SectionLabel>Rules on this matter</SectionLabel>
              {state.policies.filter((p) => p.status !== "Retired" && !p.surface && (p.lane === "Decide" || (state.layout === "v3" && open.some((f) => f.policyCode === p.code)))).map((p) => {
                const f = open.find((x) => x.policyCode === p.code);
                const sup = suppressionOf(state.suppressions, m.id, p.code);
                let text: string; let icon = <HistoryRegular />;
                if (p.status === "Dormant") { text = "Dormant — cannot evaluate (source not connected)"; icon = <QuestionCircleRegular />; }
                else if (f) text = state.layout !== "v1" ? (laneOf(f) === "Do" ? "To do" : "To decide") : `Open flag ${f.id}`;
                else if (!p.enabled) { text = "Off — saved, not evaluating"; icon = <QuestionCircleRegular />; }
                else if (sup?.permanent) { text = `Suppressed after ${sup.dismissals} dismissals, until ${fmtDate(sup.until!)}`; icon = <EyeOffRegular />; }
                else if (sup?.until && sup.until > state.clock) { text = `In a suppression window until ${fmtDate(sup.until)} (${sup.dismissals} of 3)`; icon = <EyeOffRegular />; }
                else text = `Not firing — last evaluated ${fmtDate(state.run.at)}`;
                return (
                  <div key={p.code} className={s.stand}>
                    {icon}
                    <div>
                      <Text size={200} weight="semibold">{state.layout !== "v1" ? p.shortName : p.code}</Text>
                      <Caption1 block className={s.muted}>{text}</Caption1>
                    </div>
                  </div>
                );
              })}
            </div>
            {inquiries.length > 0 && (
              <div>
                <SectionLabel>Inquiries</SectionLabel>
                {inquiries.map((i) => (
                  <div key={i.id} className={s.attr}>
                    <Text size={300}>{i.id} · {i.subject}</Text>
                    <Caption1 className={s.muted}>
                      To {i.to} ({i.firm}) · sent {fmtDate(i.sentAt)} · due {fmtDate(i.dueAt)} · <strong>{i.status}</strong>{i.outcome ? ` · outcome: ${i.outcome}` : ""}
                    </Caption1>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {state.contextTab === "links" && (
          <div className={s.linkGroup}>
            <div className={s.note}>
              <LinkRegular aria-hidden />
              <Caption1>Each link shows how Spaarke resolved it. Linked display — not side-by-side display — is what makes this more than a portal.</Caption1>
            </div>
            {(["Communication", "Inquiry", "Task", "To Do", "Event", "Work assignment", "Invoice", "Budget revision", "Document"] as const).map((kind) => {
              const items = m.links.filter((l) => l.kind === kind);
              if (!items.length) return null;
              return (
                <div key={kind}>
                  <SectionLabel>{kind === "Budget revision" ? "Budget revisions" : `${kind}s`} ({items.length})</SectionLabel>
                  {items.map((l) => (
                    <div key={l.id} className={s.link}>
                      {LINK_ICON[l.kind]}
                      <div>
                        <Text size={200} weight="semibold" block>{l.title}</Text>
                        <Caption1 className={s.muted} block>{l.meta}</Caption1>
                        <Caption1 className={s.via}><LinkRegular aria-hidden /> {l.linkedBy}</Caption1>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
            {m.links.length === 0 && <Caption1 className={s.muted}>No links in this prototype.</Caption1>}
          </div>
        )}

        {state.contextTab === "flags" && (
          <div className={s.list}>
            <Caption1 className={s.muted}>Every flag ever raised on this matter, in every state. Acting happens in the Workspace.</Caption1>
            {state.layout === "v1" && flags.sort((a, b) => (a.raisedAt < b.raisedAt ? 1 : -1)).map((f) => <FlagItem key={f.id} flag={f} readOnly />)}
            {state.layout !== "v1" && flags.length > 0 && (
              <div className={s.issues}>{flags.sort((a, b) => (a.raisedAt < b.raisedAt ? 1 : -1)).map((f) => <IssueLine key={f.id} flag={f} />)}</div>
            )}
            {flags.length === 0 && <Caption1 className={s.muted}>No flags.</Caption1>}
          </div>
        )}

        {state.contextTab === "decisions" && (
          <div className={s.list}>
            <div className={s.note}>
              <LockClosedRegular aria-hidden />
              <Caption1>Append-only. Includes deny paths — a dismissal or rejection is a record, not an absence.</Caption1>
            </div>
            {decisions.map((d) => state.layout !== "v1" ? <RecordRow key={d.id} record={d} onOpen={openRecord(d.flagIds)} /> : <DecisionEntry key={d.id} record={d} />)}
            {decisions.length === 0 && (
              <Caption1 className={s.muted}>
                No decisions recorded on this matter yet.
                {m.links.some((l) => l.kind === "Budget revision") ? " Budget revisions made in Matter Management went through no gate, so they have no entry here." : ""}
              </Caption1>
            )}
            {cleared > 0 && (
              <Caption1 className={s.muted}>
                {cleared} {cleared === 1 ? "flag" : "flags"} on this matter cleared on {cleared === 1 ? "its" : "their"} own — see Flags. Those are not decisions, so they are not here.
              </Caption1>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

