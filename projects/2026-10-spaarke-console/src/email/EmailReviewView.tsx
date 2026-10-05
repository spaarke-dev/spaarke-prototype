// Email Review as a Console tab — design §5.1: a separate surface (bulk triage, volume) over the shared mechanism.
// In production this tab is one SectionRegistration mounting the existing reconciliation surface (FR-29); what is shown
// here is the round-3 suggestion for that surface, in the same kit as the worklist: count cards that partition the list by
// what has to be done, calm rows with no buttons, and the wizard for the review itself.
import * as React from "react";
import { Button, Caption1, Link, Text, Title3, Tooltip, makeStyles, mergeClasses, shorthands, tokens } from "@fluentui/react-components";
import {
  ArrowSortDownLinesRegular, ChevronRightRegular, CircleSmallFilled, DocumentSearchRegular, MailInboxCheckmarkRegular, MailUnreadRegular,
  PlayRegular, QuestionCircleRegular,
} from "@fluentui/react-icons";
import type { InboundEmail } from "../model/types";
import { fmtDate, fmtTime } from "../model/format";
import { emailWorkOf } from "../model/derive";
import { useConsole } from "../model/store";
import { CountFilters, Disclosure, StatusChip, type CountFilterDef } from "../kit/Kit";

const WORK = [
  { id: "confirm", label: "Confirm a match", hint: "One strong suggestion — check it and file", icon: <MailInboxCheckmarkRegular /> },
  { id: "choose", label: "Choose between matches", hint: "Two close suggestions — pick one", icon: <ArrowSortDownLinesRegular /> },
  { id: "find", label: "Weak or no match", hint: "Look the record up, or mark it not matter work", icon: <DocumentSearchRegular /> },
];

const useStyles = makeStyles({
  inner: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL, tokens.spacingVerticalXXL), maxWidth: "980px" },
  head: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  titleRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  muted: { color: tokens.colorNeutralForeground3 },
  showing: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, color: tokens.colorNeutralForeground2 },
  list: { display: "flex", flexDirection: "column", ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge,
    overflow: "hidden", backgroundColor: tokens.colorNeutralBackground1 },
  row: { display: "grid", gridTemplateColumns: "16px minmax(0, 1fr) minmax(140px, 220px) auto auto", alignItems: "center", columnGap: tokens.spacingHorizontalM,
    width: "100%", boxSizing: "border-box", textAlign: "left", ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    backgroundColor: "transparent", ...shorthands.borderStyle("none"), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke3),
    color: "inherit", fontFamily: "inherit", fontSize: "inherit", cursor: "pointer",
    ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover },
    ":last-child": { ...shorthands.borderBottom("0px", "solid", "transparent") },
    ":focus-visible": { outlineWidth: "2px", outlineStyle: "solid", outlineColor: tokens.colorStrokeFocus2, outlineOffset: "-2px" } },
  main: { display: "flex", flexDirection: "column", minWidth: 0 },
  ellipsis: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  high: { color: tokens.colorStatusDangerForeground1 },
  dot: { color: tokens.colorNeutralForeground3 },
  match: { display: "flex", flexDirection: "column", minWidth: 0, alignItems: "flex-end", textAlign: "right" },
  weak: { color: tokens.colorStatusWarningForeground1 },
  note: { display: "flex", gap: tokens.spacingHorizontalS, alignItems: "flex-start", color: tokens.colorNeutralForeground3 },
});

const EmailRow: React.FC<{ e: InboundEmail; onOpen: () => void }> = ({ e, onOpen }) => {
  const s = useStyles();
  const { state } = useConsole();
  const top = e.candidates.filter((c) => c.kind !== "Contact")[0];
  const filedTo = e.filedTo ? state.matters.find((m) => m.id === e.filedTo)?.name : undefined;
  return (
    <button type="button" className={s.row} onClick={onOpen} aria-label={`Review email: ${e.subject} — from ${e.from}`}>
      {e.triage.priority === "High"
        ? <Tooltip content="High priority" relationship="label"><MailUnreadRegular className={s.high} /></Tooltip>
        : <CircleSmallFilled className={s.dot} aria-hidden />}
      <span className={s.main}>
        <Text weight="semibold" className={s.ellipsis}>{e.subject}</Text>
        <Caption1 className={mergeClasses(s.muted, s.ellipsis)}>{e.from} · {e.triage.category}</Caption1>
      </span>
      <span className={s.match}>
        {e.status !== "To review" ? <Caption1 className={s.ellipsis}>{filedTo ?? "—"}</Caption1>
          : top ? <><Caption1 className={s.ellipsis}>{top.name}</Caption1><Caption1 className={top.confidence >= 0.85 ? s.muted : s.weak}>{Math.round(top.confidence * 100)}% match</Caption1></>
            : <Caption1 className={s.weak}>No match found</Caption1>}
      </span>
      {e.status === "To review" ? <Caption1 className={s.muted}>{fmtDate(e.received)} {fmtTime(e.received)}</Caption1>
        : <StatusChip state={e.status === "Filed" ? "Acted" : "Dismissed"} />}
      <ChevronRightRegular aria-hidden className={s.muted} />
    </button>
  );
};

export const EmailReviewView: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const open = state.emails.filter((e) => e.status === "To review").sort((a, b) => (a.received < b.received ? 1 : -1));
  const done = state.emails.filter((e) => e.status !== "To review");
  const shown = state.emailFilter ? open.filter((e) => emailWorkOf(e) === state.emailFilter) : open;
  const setFilter = (v: string | null) => dispatch({ type: "set", patch: { emailFilter: v } });
  const ids = shown.map((e) => e.id);
  const cards: CountFilterDef[] = [
    { value: null, label: "All to review", icon: <MailInboxCheckmarkRegular />, count: open.length,
      progress: done.length + open.length ? done.length / (done.length + open.length) : 0, note: `${done.length} of ${done.length + open.length} reviewed today` },
    ...WORK.map((w): CountFilterDef => {
      const n = open.filter((e) => emailWorkOf(e) === w.id).length;
      return { value: w.id, label: w.label, icon: w.icon, count: n, hint: w.hint, note: n ? undefined : "Nothing waiting" };
    }),
  ];
  return (
    <div className={s.inner}>
      <div className={s.head}>
        <Caption1 className={s.muted}>Mailbox-central · inbound email the association engine couldn't file on its own</Caption1>
        <div className={s.titleRow}>
          <Title3 as="h2">{open.length ? `${open.length} ${open.length === 1 ? "email" : "emails"} to review` : "Nothing to review"}</Title3>
          <div className={s.spacer} />
          <Button appearance="primary" icon={<PlayRegular />} disabled={!shown.length}
            onClick={() => dispatch({ type: "email-open", emailId: ids[0], ids })}>
            {state.emailFilter ? `Review these ${shown.length}` : "Start review"}
          </Button>
        </div>
        <div className={s.note}>
          <QuestionCircleRegular aria-hidden />
          <Caption1>A separate surface from the worklist — many emails, the same decision each time. Each review writes one Decision Record; a wrong match never
            counts toward suppression.</Caption1>
        </div>
      </div>
      <CountFilters label="Filter emails by what has to be done" items={cards} value={state.emailFilter} onChange={setFilter} />
      {state.emailFilter && (
        <div className={s.showing} role="status">
          <Caption1>Showing {shown.length} of {open.length}.</Caption1>
          <Link onClick={() => setFilter(null)}>Show all</Link>
        </div>
      )}
      {shown.length > 0 && (
        <div className={s.list} role="list" aria-label="Emails to review">
          {shown.map((e) => <div role="listitem" key={e.id}><EmailRow e={e} onOpen={() => dispatch({ type: "email-open", emailId: e.id, ids })} /></div>)}
        </div>
      )}
      {done.length > 0 && (
        <Disclosure label="Reviewed today" count={done.length}>
          <div className={s.list}>
            {done.map((e) => <EmailRow key={e.id} e={e} onOpen={() => dispatch({ type: "email-open", emailId: e.id, ids: done.map((x) => x.id) })} />)}
          </div>
        </Disclosure>
      )}
    </div>
  );
};
