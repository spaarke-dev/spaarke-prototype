// v3 worklist (round 3): two lanes over one mechanism — owner, 2026-10-05: "the worklist would also include tasks and To Dos
// with similar decision capture."
//
//   Decide   judgements a rule asks for (cross-source, threshold, SLA). Always above Do (BR-5) so overdue housekeeping
//            can't push the decisions that justify the product off the screen.
//   Do       work Spaarke already holds that has slipped — overdue tasks and To Dos, tasks coming due, assignments past
//            their response date (BR-2). Same row, same wizard, same Decision Record (typed Routine/Judgement — FR-19).
//
// Each lane has its own count filters (FR-34). The narrative summarises Do volume rather than listing it. Email
// reconciliation is a separate surface; the list carries one aggregate row pointing at it (FR-29), never its emails.
import * as React from "react";
import { Button, Caption1, Link, Text, Title3, makeStyles, shorthands, tokens } from "@fluentui/react-components";
import {
  CalendarClockRegular, ClockAlarmRegular, MailInboxCheckmarkRegular, MailRegular, MoneyRegular, PersonClockRegular, PlayRegular,
  SparkleRegular, TaskListLtrRegular, TaskListSquareLtrRegular,
} from "@fluentui/react-icons";
import type { Flag, Lane } from "../model/types";
import { countWord, daysBetween, plural } from "../model/format";
import { emailWorkOf, groupFlags, isOverdue, laneOf, rankOpen, workTypeOf } from "../model/derive";
import { ME, WORK_TYPES } from "../model/mockData";
import { useConsole } from "../model/store";
import { AggregateCard, CountFilters, MatterCard, type CountFilterDef } from "../kit/Kit";
import { About, ClosedSections } from "./WorklistV2";
import { buildBriefing } from "./narrative";

const WORK_ICON: Record<string, React.ReactElement> = {
  ask: <MailRegular />, fund: <MoneyRegular />, chase: <ClockAlarmRegular />,
  finish: <TaskListSquareLtrRegular />, soon: <CalendarClockRegular />, await: <PersonClockRegular />,
};

const useStyles = makeStyles({
  inner: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL, tokens.spacingVerticalXXL), maxWidth: "980px" },
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  titleRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  muted: { color: tokens.colorNeutralForeground3 },
  narrative: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  narrTag: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalXS, color: tokens.colorNeutralForeground3 },
  lane: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  laneHead: { display: "flex", alignItems: "baseline", gap: tokens.spacingHorizontalS, flexWrap: "wrap",
    ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2), paddingBottom: tokens.spacingVerticalXS },
  laneName: { textTransform: "uppercase", letterSpacing: "0.05em", color: tokens.colorNeutralForeground2 },
  showing: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, color: tokens.colorNeutralForeground2 },
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  empty: { ...shorthands.padding(tokens.spacingVerticalM), textAlign: "center", color: tokens.colorNeutralForeground3 },
});

interface LaneDef {
  lane: Lane;
  name: string;
  noun: string;            // "issue" / "item"
  allLabel: string;
  startLabel: string;
  filter: string | null;
  setFilter: (v: string | null) => void;
  extra?: React.ReactNode; // rendered above the list (the email aggregate row)
}

const LaneSection: React.FC<LaneDef> = ({ lane, name, noun, allLabel, startLabel, filter, setFilter, extra }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const ranked = rankOpen(state.flags, state.matters, lane);
  const shown = filter ? ranked.filter((f) => workTypeOf(f) === filter) : ranked;
  const groups = groupFlags(shown, "matter", state.matters);
  const shownIds = groups.flatMap((g) => g.flags.map((f) => f.id));
  const doneToday = state.flags.filter((f) => laneOf(f) === lane && f.status !== "Open" && f.closedBy === ME.name && (f.closedAt ?? "") >= "2026-10-01T00:00:00").length;
  const open = (flagId: string) => dispatch({ type: "review-open", flagId, ids: shownIds });
  const label = WORK_TYPES.find((w) => w.id === filter)?.label;
  const cards: CountFilterDef[] = [
    { value: null, label: allLabel, icon: <TaskListLtrRegular />, count: ranked.length,
      progress: doneToday + ranked.length ? doneToday / (doneToday + ranked.length) : 0,
      note: `${doneToday} of ${doneToday + ranked.length} done today` },
    ...WORK_TYPES.filter((w) => w.lane === lane).map((w): CountFilterDef => {
      const fs = ranked.filter((f) => workTypeOf(f) === w.id);
      const overdue = fs.filter((f) => isOverdue(f) && (lane === "Decide" || (f.due ?? "9") < state.clock.slice(0, 10))).length;
      const oldest = fs.reduce((m, f) => Math.max(m, daysBetween(f.raisedAt, state.clock)), 0);
      const next = fs.map((f) => f.due ?? "").filter(Boolean).sort()[0];
      const note = fs.length === 0 ? "Nothing waiting"
        : lane === "Do" ? (w.id === "soon" ? `next due ${next ? `${Number(next.slice(8))} Oct` : "—"}` : `${overdue} past due`)
          : overdue ? `${overdue} overdue` : `oldest ${oldest} ${oldest === 1 ? "day" : "days"}`;
      return { value: w.id, label: w.label, icon: WORK_ICON[w.id], count: fs.length, hint: w.hint, urgent: lane === "Decide" && overdue > 0, note };
    }),
  ];
  return (
    <section className={s.lane} aria-label={`${name} lane`}>
      <div className={s.laneHead}>
        <Text size={200} weight="semibold" className={s.laneName}>{name}</Text>
        <Title3 as="h2">{ranked.length === 0 ? `Nothing to ${name.toLowerCase()}` : `${countWord(ranked.length)} ${plural(ranked.length, noun)} to ${name.toLowerCase()}`}</Title3>
        <div className={s.spacer} />
        <Button appearance={lane === "Decide" ? "primary" : "secondary"} icon={<PlayRegular />} disabled={shown.length === 0}
          onClick={() => dispatch({ type: "review-open", flagId: shownIds[0], ids: shownIds })}>
          {filter ? `${lane === "Decide" ? "Review" : "Work through"} these ${shown.length}` : startLabel}
        </Button>
      </div>
      <CountFilters label={`Filter ${name} by what has to be done`} items={cards} value={filter} onChange={setFilter} />
      {filter && (
        <div className={s.showing} role="status">
          <Caption1>Showing {shown.length} of {ranked.length} — {label}.</Caption1>
          <Link onClick={() => setFilter(null)}>Show all</Link>
        </div>
      )}
      {extra}
      <div className={s.list} role="list" aria-label={lane === "Decide" ? "Issues to decide" : "Items to do"}>
        {groups.map((g) => {
          const hidden = ranked.filter((f) => f.matterId === g.matter!.id && !g.flags.includes(f)).length;
          return (
            <div role="listitem" key={g.key}>
              <MatterCard matter={g.matter!} flags={g.flags} onOpen={open}
                note={hidden ? `+${hidden} other open ${hidden === 1 ? noun : `${noun}s`} on this matter, not in this filter` : undefined} />
            </div>
          );
        })}
        {ranked.length === 0 && <Text className={s.empty}>Nothing open in this lane.</Text>}
        {ranked.length > 0 && shown.length === 0 && <Text className={s.empty}>Nothing left here. <Link onClick={() => setFilter(null)}>Show all</Link></Text>}
      </div>
    </section>
  );
};

/** One sentence of Do volume for the narrative — counted, never listed (FR-34). */
function doSummary(flags: Flag[]): string | null {
  if (!flags.length) return null;
  const by = (id: string) => flags.filter((f) => workTypeOf(f) === id).length;
  const parts = [
    by("finish") && `${countWord(by("finish"), true)} past due`,
    by("soon") && `${countWord(by("soon"), true)} coming due`,
    by("await") && `${countWord(by("await"), true)} waiting on someone else`,
  ].filter(Boolean) as string[];
  return `You also have ${countWord(flags.length, true)} ${plural(flags.length, "thing")} to do — ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0]}.`;
}

export const WorklistV3: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const decide = rankOpen(state.flags, state.matters, "Decide");
  const todo = rankOpen(state.flags, state.matters, "Do");
  const b = buildBriefing(state, "issue");
  const day = new Date(state.clock).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const emails = state.emails.filter((e) => e.status === "To review");
  const ew = (k: string) => emails.filter((e) => emailWorkOf(e) === k).length;
  const doLine = doSummary(todo);
  return (
    <div className={s.inner}>
      <div className={s.head}>
        <Caption1 className={s.muted}>{day}</Caption1>
        <div className={s.titleRow}>
          <Title3 as="h1">Your worklist</Title3>
          <About />
        </div>
      </div>

      {state.narrative && (decide.length > 0 || todo.length > 0) && !state.filter && !state.doFilter && (
        <section className={s.narrative} aria-label="Briefing">
          <Text size={400}>{b.greeting} {b.shape}</Text>
          {doLine && <Text size={300}>{doLine}</Text>}
          {b.gaps && <Text size={300} className={s.muted}>{b.gaps}</Text>}
          <span className={s.narrTag}><SparkleRegular aria-hidden /><Caption1>Written by the Assistant from the list below. It doesn't choose or order the list.</Caption1></span>
        </section>
      )}

      <LaneSection lane="Decide" name="Decide" noun="issue" allLabel="All to decide" startLabel="Start review"
        filter={state.filter} setFilter={(v) => dispatch({ type: "set", patch: { filter: v } })} />

      <LaneSection lane="Do" name="Do" noun="item" allLabel="All to do" startLabel="Work through these"
        filter={state.doFilter} setFilter={(v) => dispatch({ type: "set", patch: { doFilter: v } })}
        extra={emails.length > 0 && !state.doFilter ? (
          <AggregateCard icon={<MailInboxCheckmarkRegular />}
            title={`${countWord(emails.length)} ${plural(emails.length, "email")} await a match confirmation`}
            detail={[ew("confirm") && `${ew("confirm")} to confirm`, ew("choose") && `${ew("choose")} to choose between`, ew("find") && `${ew("find")} with no good match`].filter(Boolean).join(" · ") + " — not counted above"}
            linkLabel="Email Review" onOpen={() => dispatch({ type: "set", patch: { workspaceTab: "email" } })} />
        ) : undefined} />

      <ClosedSections lanes={["Decide", "Do"]} />
    </div>
  );
};
