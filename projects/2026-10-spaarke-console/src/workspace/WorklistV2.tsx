// v2 worklist: a calm list of matters and their issues. No action buttons in rows — every
// issue opens the same review process. Detail lives one level down (review), and the rule's
// mechanics one level below that ("How this was determined").
import * as React from "react";
import {
  Button, Caption1, Link, Popover, PopoverSurface, PopoverTrigger, Text, Title3, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ClockAlarmRegular, InfoRegular, LightbulbRegular, MailRegular, MoneyRegular, PlayRegular, SparkleRegular, TaskListLtrRegular,
} from "@fluentui/react-icons";
import type { Flag, Lane } from "../model/types";
import { countWord, daysBetween, fmtDate, fmtTime, plural } from "../model/format";
import { groupFlags, isOverdue, laneOf, rankOpen, workTypeOf } from "../model/derive";
import { LAST_RUN, ME, WORK_TYPES } from "../model/mockData";
import { matterById, useConsole } from "../model/store";
import { CountFilters, Disclosure, MatterCard, ObjectLink, type CountFilterDef } from "../kit/Kit";

const WORK_ICON: Record<string, React.ReactElement> = { ask: <MailRegular />, fund: <MoneyRegular />, chase: <ClockAlarmRegular /> };
import { buildBriefing } from "./narrative";

const useStyles = makeStyles({
  inner: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL, tokens.spacingVerticalXXL), maxWidth: "980px" },
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  titleRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  muted: { color: tokens.colorNeutralForeground3 },
  meta: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalM, flexWrap: "wrap" },
  showing: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, color: tokens.colorNeutralForeground2 },
  pop: { maxWidth: "360px", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  narrative: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  narrTag: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalXS, color: tokens.colorNeutralForeground3 },
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  sup: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge },
  supRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  hint: { display: "flex", alignItems: "flex-start", gap: tokens.spacingHorizontalXS, color: tokens.colorNeutralForeground2 },
  empty: { ...shorthands.padding(tokens.spacingVerticalXL), textAlign: "center", color: tokens.colorNeutralForeground3 },
});

export const About: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  return (
    <Popover withArrow>
      <PopoverTrigger disableButtonEnhancement>
        <Button appearance="subtle" size="small" icon={<InfoRegular />} aria-label="How this list is built" />
      </PopoverTrigger>
      <PopoverSurface aria-label="How this list is built">
        <div className={s.pop}>
          <Text weight="semibold">How this list is built</Text>
          <Caption1>Every open item from your rules in force, minus anything suppressed. No model and no filter of yours decides what is here.</Caption1>
          <Caption1>{state.layout === "v3" ? "Decide is always above Do. In each lane: most severe first, then oldest; a matter's items stay together." : "Order: most severe first, then oldest. A matter's issues stay together."}</Caption1>
          <Caption1 className={s.muted}>Last evaluated {fmtDate(state.run.at)} {fmtTime(state.run.at)} · run {state.run.id} · {LAST_RUN.matters} matters.</Caption1>
          <Link onClick={() => dispatch({ type: "ask", text: "Why isn't Tessera (4460) on my list?" })}>Why isn't something here? Ask the Assistant</Link>
        </div>
      </PopoverSurface>
    </Popover>
  );
};

export function byMatter(flags: Flag[]) {
  const out: { matterId: string; flags: Flag[] }[] = [];
  for (const f of flags) {
    const g = out.find((x) => x.matterId === f.matterId);
    if (g) g.flags.push(f); else out.push({ matterId: f.matterId, flags: [f] });
  }
  return out;
}

export const WorklistV2: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const ranked = rankOpen(state.flags, state.matters);
  // The filter narrows the VIEW. Counts below are always computed from the full, rule-derived list.
  const shown = state.filter ? ranked.filter((f) => workTypeOf(f) === state.filter) : ranked;
  const groups = groupFlags(shown, "matter", state.matters);
  const today = state.flags.filter((f) => f.status !== "Open" && laneOf(f) === "Decide" && (f.closedAt ?? "") >= "2026-10-01T00:00:00");
  const decided = today.filter((f) => f.closedBy === ME.name).length;
  const b = buildBriefing(state, "issue");
  const day = new Date(state.clock).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  // The wizard browses the list you opened it from: the visible (filtered) open issues, or a closed group.
  const shownIds = groups.flatMap((g) => g.flags.map((f) => f.id));
  const open = (flagId: string) => dispatch({ type: "review-open", flagId, ids: shownIds });
  const setFilter = (v: string | null) => dispatch({ type: "set", patch: { filter: v } });
  const filterLabel = WORK_TYPES.find((w) => w.id === state.filter)?.label;
  const cards: CountFilterDef[] = [
    { value: null, label: "All to decide", icon: <TaskListLtrRegular />, count: ranked.length,
      progress: decided + ranked.length ? decided / (decided + ranked.length) : 0,
      note: `${decided} of ${decided + ranked.length} decided today` },
    ...WORK_TYPES.map((w): CountFilterDef => {
      const fs = ranked.filter((f) => workTypeOf(f) === w.id);
      const overdue = fs.filter(isOverdue).length;
      const oldest = fs.reduce((m, f) => Math.max(m, daysBetween(f.raisedAt, state.clock)), 0);
      return {
        value: w.id, label: w.label, icon: WORK_ICON[w.id], count: fs.length, hint: w.hint, urgent: overdue > 0,
        note: fs.length === 0 ? "Nothing waiting" : overdue ? `${overdue} overdue` : `oldest ${oldest} ${oldest === 1 ? "day" : "days"}`,
      };
    }),
  ];

  return (
    <div className={s.inner}>
      <div className={s.head}>
        <Caption1 className={s.muted}>{day}</Caption1>
        <div className={s.titleRow}>
          <Title3 as="h2">{ranked.length === 0 ? "Nothing to decide" : `${countWord(ranked.length)} ${plural(ranked.length, "issue")} to decide`}</Title3>
          <About />
          <div className={s.spacer} />
          <Button appearance="primary" icon={<PlayRegular />} disabled={shown.length === 0} onClick={() => dispatch({ type: "review-open" })}>
            {state.filter ? `Review these ${shown.length}` : "Start review"}
          </Button>
        </div>
      </div>

      <CountFilters label="Filter by what has to be done" items={cards} value={state.filter} onChange={setFilter} />
      {state.filter && (
        <div className={s.showing} role="status">
          <Caption1>Showing {shown.length} of {ranked.length} — {filterLabel}.</Caption1>
          <Link onClick={() => setFilter(null)}>Show all</Link>
        </div>
      )}

      {state.narrative && ranked.length > 0 && !state.filter && (
        <section className={s.narrative} aria-label="Briefing">
          <Text size={400}>{b.greeting} {b.shape}</Text>
          {b.gaps && <Text size={300} className={s.muted}>{b.gaps}</Text>}
          <span className={s.narrTag}><SparkleRegular aria-hidden /><Caption1>Written by the Assistant from the list below. It doesn't choose or order the list.</Caption1></span>
        </section>
      )}

      <div className={s.list} role="list" aria-label="Issues to decide">
        {groups.map((g) => {
          // Don't let a filter split a matter silently: say what else is open on it.
          const hidden = ranked.filter((f) => f.matterId === g.matter!.id && !g.flags.includes(f)).length;
          return (
            <div role="listitem" key={g.key}>
              <MatterCard matter={g.matter!} flags={g.flags} onOpen={open}
                note={hidden ? `+${hidden} other open ${hidden === 1 ? "issue" : "issues"} on this matter, not in this filter` : undefined} />
            </div>
          );
        })}
        {ranked.length === 0 && <Text className={s.empty}>Every issue has been decided or has cleared.</Text>}
        {ranked.length > 0 && shown.length === 0 && <Text className={s.empty}>Nothing left here. <Link onClick={() => setFilter(null)}>Show all</Link></Text>}
      </div>

      <ClosedSections lanes={["Decide"]} />
    </div>
  );
};

/** Closed today · not raised because of dismissals · closed earlier. Decided items open in the wizard (v3). */
export const ClosedSections: React.FC<{ lanes: Lane[] }> = ({ lanes }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const closed = state.flags.filter((f) => f.status !== "Open" && lanes.includes(laneOf(f)));
  const today = closed.filter((f) => (f.closedAt ?? "") >= "2026-10-01T00:00:00");
  const earlier = closed.filter((f) => (f.closedAt ?? "") < "2026-10-01T00:00:00").sort((a, b) => (a.closedAt! < b.closedAt! ? 1 : -1));
  const suppressed = state.suppressions.filter((x) => x.permanent);
  const openClosed = (fs: Flag[]) => state.layout === "v3" ? (flagId: string) => dispatch({ type: "review-open", flagId, ids: fs.map((f) => f.id) }) : undefined;
  const todayGroups = byMatter(today);
  const earlierGroups = byMatter(earlier);
  return (
    <>
      {today.length > 0 && (
        <Disclosure label="Closed today" count={today.length}>
          <div className={s.list}>
            {todayGroups.map((g) => <MatterCard key={g.matterId} matter={matterById(state, g.matterId)} flags={g.flags} onOpen={openClosed(todayGroups.flatMap((x) => x.flags))} />)}
          </div>
        </Disclosure>
      )}

      {suppressed.length > 0 && (
        <Disclosure label="Not raised because of repeated dismissals" count={suppressed.length}>
          <div className={s.list}>
            {suppressed.map((x) => {
              const m = matterById(state, x.matterId);
              const same = x.reasons.every((r) => r === x.reasons[0]);
              return (
                <div key={x.matterId + x.policyCode} className={s.sup}>
                  <div className={s.supRow}>
                    <Text weight="semibold">{m.name}</Text>
                    <Caption1 className={s.muted}>{x.wouldFireNow}</Caption1>
                  </div>
                  <Caption1 className={s.muted}>Dismissed {x.dismissals} times: {x.reasons.join(" · ")}{x.until ? ` · not raised until ${fmtDate(x.until)}` : ""}</Caption1>
                  {same && (
                    <span className={s.hint}><LightbulbRegular aria-hidden /><Caption1>The same reason every time usually means a missing fact, not a bad rule — offline approvals aren't recorded anywhere this rule can read.</Caption1></span>
                  )}
                  <div>
                    <ObjectLink onClick={() => dispatch({ type: "select-matter", matterId: x.matterId, tab: "decisions" })}>See the dismissals</ObjectLink>
                  </div>
                </div>
              );
            })}
          </div>
        </Disclosure>
      )}

      {earlier.length > 0 && (
        <Disclosure label="Closed earlier" count={earlier.length}>
          <div className={s.list}>
            {earlierGroups.map((g) => <MatterCard key={g.matterId} matter={matterById(state, g.matterId)} flags={g.flags} onOpen={openClosed(earlierGroups.flatMap((x) => x.flags))} />)}
          </div>
        </Disclosure>
      )}
    </>
  );
};

