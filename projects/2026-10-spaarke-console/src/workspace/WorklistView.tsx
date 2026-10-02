import * as React from "react";
import {
  Badge, Button, Caption1, CounterBadge, Link, MessageBar, MessageBarBody, Popover, PopoverSurface,
  PopoverTrigger, Text, Title3, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  BriefcaseRegular, CheckmarkCircleRegular, ChevronDownRegular, ChevronRightRegular, EyeOffRegular,
  HistoryRegular, InfoRegular, LightbulbRegular, MailRegular, SparkleRegular, WarningRegular,
} from "@fluentui/react-icons";
import type { FlagStatus } from "../model/types";
import { actionRate, groupFlags, rankOpen, type FlagGroup } from "../model/derive";
import { countWord, fmtDate, fmtTime, plural } from "../model/format";
import { LAST_RUN } from "../model/mockData";
import { matterById, useConsole } from "../model/store";
import { PolicyChip, StatusBadge } from "../ui/bits";
import { StagedTray } from "../decision/containers";
import { FlagItem } from "./FlagItem";
import { buildBriefing, groupLead } from "./narrative";

const useStyles = makeStyles({
  wrap: { display: "flex", flexDirection: "column", minHeight: "100%" },
  inner: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL), flex: 1 },
  desk: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  muted: { color: tokens.colorNeutralForeground3 },
  sub: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap", color: tokens.colorNeutralForeground3 },
  rules: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap", alignItems: "center" },
  rule: { display: "inline-flex", alignItems: "center", gap: tokens.spacingHorizontalXS,
    ...shorthands.padding(tokens.spacingVerticalXXS, tokens.spacingHorizontalS),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium },
  noisy: { color: tokens.colorStatusWarningForeground1 },
  pop: { maxWidth: "380px", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  narrative: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalL),
    backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusLarge },
  narrTag: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, color: tokens.colorNeutralForeground3 },
  groups: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  group: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2),
    borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1, overflow: "hidden" },
  groupSel: { ...shorthands.border("1px", "solid", tokens.colorBrandStroke1) },
  groupHead: { ...shorthands.borderStyle("none"), ...shorthands.margin(0), fontFamily: "inherit", fontSize: "inherit", lineHeight: "inherit", color: "inherit", textAlign: "left", width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, cursor: "pointer",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), backgroundColor: tokens.colorNeutralBackground2,
    ":hover": { backgroundColor: tokens.colorNeutralBackground2Hover },
    ":focus-visible": { outlineWidth: "2px", outlineStyle: "solid", outlineColor: tokens.colorStrokeFocus2 } },
  groupHeadStatic: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), backgroundColor: tokens.colorNeutralBackground2 },
  groupTitle: { display: "flex", flexDirection: "column", minWidth: 0, flex: 1 },
  lead: { ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalM, 0), color: tokens.colorNeutralForeground2 },
  flags: { display: "flex", flexDirection: "column", ...shorthands.padding(tokens.spacingVerticalXXS, 0) },
  divider: { height: "1px", backgroundColor: tokens.colorNeutralStroke3, ...shorthands.margin(0, tokens.spacingHorizontalM) },
  section: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  sectionHead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  card: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge },
  row: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  insight: { display: "flex", gap: tokens.spacingHorizontalS, alignItems: "flex-start", color: tokens.colorNeutralForeground2 },
  empty: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, ...shorthands.padding(tokens.spacingVerticalXL), justifyContent: "center", color: tokens.colorNeutralForeground3 },
});

const Membership: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  return (
    <Popover withArrow>
      <PopoverTrigger disableButtonEnhancement>
        <Button size="small" appearance="transparent" icon={<InfoRegular />}>How this list is built</Button>
      </PopoverTrigger>
      <PopoverSurface aria-label="How this list is built">
        <div className={s.pop}>
          <Text weight="semibold">Membership is computed, not chosen</Text>
          <Caption1>Every open flag from the rules in force, minus subjects under suppression. No model and no filter of yours decides what is here.</Caption1>
          <Text weight="semibold">Order is fixed</Text>
          <Caption1>Severity (high → low), then oldest first, then matter number. The narrative describes this order; it never changes it.</Caption1>
          <Text weight="semibold">Last evaluation</Text>
          <Caption1>{fmtDate(state.run.at)} {fmtTime(state.run.at)} · run {state.run.id} · {LAST_RUN.matters} matters × 3 rules in force. One rule is dormant and evaluated nothing.</Caption1>
          <Caption1 className={s.muted}>“Why isn't X here?” has an answer: ask the Assistant — it quotes the evaluation log.</Caption1>
        </div>
      </PopoverSurface>
    </Popover>
  );
};

const RulesStrip: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  return (
    <div className={s.rules} aria-label="Rules and their action rates">
      <Caption1 className={s.muted}>Rules</Caption1>
      {state.policies.filter((p) => p.status !== "Retired").map((p) => {
        const r = actionRate(p);
        const v = p.versions[p.versions.length - 1].version;
        return (
          <span key={p.code} className={s.rule}>
            <PolicyChip code={p.code} version={v} onClick={() => dispatch({ type: "set", patch: { workspaceTab: "policies" } })} />
            {p.status === "Dormant"
              ? <Badge size="small" appearance="tint" color="warning">dormant</Badge>
              : r.rate === null || r.tooFew
                ? <Caption1 className={s.muted}>{r.decided} decided — too few to judge</Caption1>
                : <Caption1 className={r.noisy ? s.noisy : s.muted}>{Math.round(r.rate * 100)}% acted{r.noisy ? " · noisy?" : ""}</Caption1>}
          </span>
        );
      })}
    </div>
  );
};

const Group: React.FC<{ g: FlagGroup }> = ({ g }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const selected = g.matter?.id === state.selectedMatterId && g.kind === "matter";
  const lead = state.narrative && g.kind === "matter" ? groupLead(g.matter, g.flags) : null;
  const items = (
    <div className={s.flags}>
      {g.flags.map((f, i) => (
        <React.Fragment key={f.id}>
          {i > 0 && <div className={s.divider} />}
          <FlagItem flag={f} showMatter={g.kind !== "matter"} />
        </React.Fragment>
      ))}
    </div>
  );
  if (g.kind === "flag") return <div className={s.group}>{items}</div>;
  if (g.kind === "none") {
    return (
      <div className={s.group}>
        <div className={s.groupHeadStatic}>
          <WarningRegular aria-hidden />
          <div className={s.groupTitle}>
            <Text weight="semibold">{g.title}</Text>
            <Caption1 className={s.muted}>A communication-keyed worklist has no row for {g.flags.length === 1 ? "this flag" : `these ${countWord(g.flags.length, true)} flags`}: the threshold and SLA shapes have no communication subject.</Caption1>
          </div>
          <CounterBadge count={g.flags.length} appearance="ghost" color="informative" />
        </div>
        {items}
      </div>
    );
  }
  const m = g.matter!;
  return (
    <div className={mergeClasses(s.group, selected && s.groupSel)}>
      <button type="button" className={s.groupHead} onClick={() => dispatch({ type: "select-matter", matterId: m.id })}
        aria-label={`Open ${m.name} in Context`} aria-pressed={selected}>
        {g.kind === "matter" ? <BriefcaseRegular aria-hidden /> : <MailRegular aria-hidden />}
        <div className={s.groupTitle}>
          <Text weight="semibold">{g.kind === "matter" ? `${m.number} · ${m.name}` : g.title}</Text>
          <Caption1 className={s.muted}>
            {g.kind === "matter" ? `${m.practice} · ${m.phase} · ${m.firm}` : `Matter ${m.number} · ${m.name}`}
          </Caption1>
        </div>
        <CounterBadge count={g.flags.length} appearance="ghost" color="danger" aria-label={`${g.flags.length} open`} />
      </button>
      {lead && <Caption1 className={s.lead}>{lead}</Caption1>}
      {items}
    </div>
  );
};

const Suppressed: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [open, setOpen] = React.useState(true);
  const perm = state.suppressions.filter((x) => x.permanent);
  const windows = state.suppressions.filter((x) => !x.permanent && x.until && x.until > state.clock);
  if (!perm.length && !windows.length) return null;
  return (
    <div className={s.section}>
      <div className={s.sectionHead}>
        <Button appearance="transparent" icon={open ? <ChevronDownRegular /> : <ChevronRightRegular />} onClick={() => setOpen(!open)} aria-expanded={open}>
          <EyeOffRegular />&nbsp;Not raised because of dismissals ({perm.length + windows.length})
        </Button>
      </div>
      {open && perm.map((x) => {
        const m = matterById(state, x.matterId);
        const same = x.reasons.every((r) => r === x.reasons[0]);
        return (
          <div key={`${x.matterId}${x.policyCode}`} className={s.card}>
            <div className={s.row}>
              <Badge appearance="filled" color="subtle" icon={<EyeOffRegular />}>Suppressed</Badge>
              <Link onClick={() => dispatch({ type: "select-matter", matterId: m.id, tab: "decisions" })}>{m.number} · {m.name}</Link>
              <PolicyChip code={x.policyCode} version={2} />
              <Caption1 className={s.muted}>after {x.dismissals} dismissals</Caption1>
            </div>
            {x.wouldFireNow && <Text size={200}>{x.wouldFireNow}</Text>}
            <Caption1 className={s.muted}>Dismissal reasons: {x.reasons.join(" · ")}</Caption1>
            {same && (
              <div className={s.insight}>
                <LightbulbRegular aria-hidden />
                <Caption1>
                  The same reason {x.dismissals} times usually means a missing fact, not a bad rule: approvals made offline are not
                  recorded anywhere this rule can read.
                </Caption1>
              </div>
            )}
            <div>
              <Button size="small" onClick={() => dispatch({ type: "lift-suppression", matterId: x.matterId, policyCode: x.policyCode })}>
                Lift suppression and re-raise (records a decision)
              </Button>
            </div>
          </div>
        );
      })}
      {open && windows.map((x) => {
        const m = matterById(state, x.matterId);
        return (
          <div key={`${x.matterId}${x.policyCode}w`} className={s.card}>
            <div className={s.row}>
              <Badge appearance="outline" color="warning" icon={<HistoryRegular />}>Window</Badge>
              <Text size={200}>{m.number} · {m.name}</Text>
              <PolicyChip code={x.policyCode} version={2} />
              <Caption1 className={s.muted}>not re-raised until {fmtDate(x.until!)} · dismissal {x.dismissals} of 3</Caption1>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ORDER: FlagStatus[] = ["Acted", "Dismissed", "ConditionCleared", "Superseded", "PolicyRetired"];

const Closed: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  const [open, setOpen] = React.useState(false);
  const closed = state.flags.filter((f) => f.status !== "Open").sort((a, b) => (a.closedAt! < b.closedAt! ? 1 : -1));
  const counts = ORDER.map((st) => [st, closed.filter((f) => f.status === st).length] as const).filter(([, n]) => n);
  return (
    <div className={s.section}>
      <div className={s.sectionHead}>
        <Button appearance="transparent" icon={open ? <ChevronDownRegular /> : <ChevronRightRegular />} onClick={() => setOpen(!open)} aria-expanded={open}>
          Closed recently ({closed.length})
        </Button>
        {counts.map(([st, n]) => <span key={st} className={s.row}><StatusBadge status={st} /><Caption1>{n}</Caption1></span>)}
      </div>
      {open && (
        <div className={s.group}>
          <div className={s.flags}>
            {closed.map((f, i) => (
              <React.Fragment key={f.id}>
                {i > 0 && <div className={s.divider} />}
                <FlagItem flag={f} showMatter />
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const WorklistView: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const ranked = rankOpen(state.flags, state.matters);
  const groups = groupFlags(ranked, state.groupBy, state.matters);
  const b = buildBriefing(state);
  const matters = new Set(ranked.map((f) => f.matterId)).size;
  const now = new Date(state.clock);
  const day = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className={s.wrap}>
      <div className={s.inner}>
        <div className={s.desk}>
          <Caption1 className={s.muted}>{day}</Caption1>
          <Title3 as="h2">{ranked.length === 0 ? "Nothing waiting" : `${countWord(ranked.length)} ${plural(ranked.length, "decision")} waiting`}</Title3>
          <div className={s.sub}>
            <Caption1>across {countWord(matters, true)} {plural(matters, "matter")} · evaluated {fmtTime(state.run.at)} · run {state.run.id}</Caption1>
            <Membership />
            <Link onClick={() => dispatch({ type: "ask", text: "Why isn't Tessera (4460) on my list?" })}>Why isn't something here?</Link>
          </div>
        </div>

        <RulesStrip />

        {state.narrative && (
          <section className={s.narrative} aria-label="Briefing narrative">
            <Text size={400} weight="semibold">{b.greeting}</Text>
            <Text size={400}>{b.lead} {b.shape}</Text>
            {b.gaps && <Text size={300}>{b.gaps}</Text>}
            {b.since.length > 0 && <Text size={300}>Since Tuesday: {b.since.slice(0, 3).join("; ")}{b.since.length > 3 ? `; and ${b.since.length - 3} more` : ""}.</Text>}
            <div className={s.narrTag}>
              <SparkleRegular aria-hidden />
              <Caption1>
                Narrative written by the Assistant from the {b.open} open {plural(b.open, "flag")} below. The rules chose them and set their order; this text only describes them.
              </Caption1>
            </div>
          </section>
        )}

        {state.groupBy === "communication" && (
          <MessageBar intent="warning" layout="multiline">
            <MessageBarBody>
              Grouped by communication — the alternative to matter rows. Note what happens to flags with no communication subject,
              and that one matter's picture is split across rows.
            </MessageBarBody>
          </MessageBar>
        )}

        <div className={s.groups} role="feed" aria-label="Open flags">
          {groups.map((g) => <Group key={g.key} g={g} />)}
          {ranked.length === 0 && (
            <div className={s.empty}><CheckmarkCircleRegular /> <Text>Every flag has been decided or has cleared.</Text></div>
          )}
        </div>

        <Suppressed />
        <Closed />
      </div>
      <StagedTray />
    </div>
  );
};
