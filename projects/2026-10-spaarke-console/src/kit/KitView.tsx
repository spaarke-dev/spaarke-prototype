// The component kit, rendered live. Answers "do we have one shape for each kind of action?"
import * as React from "react";
import {
  Button, Caption1, Field, Input, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, Text, Title2, Title3,
  makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArrowLeftRegular, CheckmarkCircleRegular, ClockAlarmRegular, DismissCircleRegular, MailRegular, MoneyRegular, TaskListLtrRegular,
} from "@fluentui/react-icons";
import { matterById, useConsole } from "../model/store";
import { FLAGS } from "../model/mockData";
import {
  CountFilters, DecisionBar, Disclosure, EvidenceLine, MatterCard, ObjectLink, OutcomeGroup, RecordRow, ReviewNav, ReviewProgress, StatusChip,
} from "./Kit";

const useStyles = makeStyles({
  page: { height: "100%", overflowY: "auto", backgroundColor: tokens.colorNeutralBackground3 },
  inner: { maxWidth: "1100px", ...shorthands.margin(0, "auto"), display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL,
    ...shorthands.padding(tokens.spacingVerticalXL, tokens.spacingHorizontalXL, tokens.spacingVerticalXXXL) },
  head: { display: "flex", alignItems: "flex-start", gap: tokens.spacingHorizontalM },
  headText: { flex: 1, display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  card: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, backgroundColor: tokens.colorNeutralBackground1,
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusXLarge, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL) },
  muted: { color: tokens.colorNeutralForeground3 },
  row: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap", alignItems: "center" },
  stack: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  two: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: tokens.spacingHorizontalL },
  rule: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS, ...shorthands.borderLeft("2px", "solid", tokens.colorBrandStroke1), paddingLeft: tokens.spacingHorizontalM },
  barWrap: { ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium, overflow: "hidden" },
  cell: { verticalAlign: "top", ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalS) },
});

const Section: React.FC<{ title: string; use: string; never?: string; children: React.ReactNode }> = ({ title, use, never, children }) => {
  const s = useStyles();
  return (
    <section className={s.card} aria-label={title}>
      <div className={s.rule}>
        <Title3 as="h2">{title}</Title3>
        <Caption1><strong>Use:</strong> {use}</Caption1>
        {never && <Caption1 className={s.muted}><strong>Never:</strong> {never}</Caption1>}
      </div>
      {children}
    </section>
  );
};

export const KitView: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [outcome, setOutcome] = React.useState<string | undefined>("send-budget-inquiry");
  const [filter, setFilter] = React.useState<string | null>(null);
  const acme = matterById(state, "m4471");
  const halvorsen = matterById(state, "m4502");
  // Examples use the seed data so they stay stable however far the session has progressed.
  const acmeFlags = FLAGS.filter((f) => f.matterId === "m4471" && f.status === "Open");
  const halFlags = FLAGS.filter((f) => f.matterId === "m4502");
  const bayfield = FLAGS.filter((f) => f.id === "SIG-20850");
  const hero = FLAGS.find((f) => f.id === "SIG-20931")!;
  const gapFlag = FLAGS.find((f) => f.id === "SIG-20915")!;
  const record = state.decisions.find((d) => d.id === "DR-0106") ?? state.decisions[0];

  const verbs: [string, string, string, string][] = [
    ["Decide (changes something)", "Choose an outcome card, then one Confirm in the decision bar", "OutcomeGroup + DecisionBar", "A bare action button in a list row, a menu, or the Assistant"],
    ["Open a thing", "Text link ending in ›", "ObjectLink", "A button, or an icon-only link"],
    ["Reveal detail", "Chevron + label; closed by default", "Disclosure", "Hover-only content, icon-only toggles, nested expanders"],
    ["Move through work", "Start review · ‹ › · Decide later", "ReviewNav + ReviewProgress", "Per-row 'next' buttons"],
    ["Filter the list", "Count cards above the list, one selected at a time; counts always for the full list", "CountFilters", "Filters that hide work without saying how much; filters that persist silently"],
    ["Show state", "One chip shape; colour carries the state", "StatusChip", "Free-form badges, coloured text"],
    ["Show evidence", "Tier mark + label + text; source on a quieter second line", "EvidenceLine", "One badge style per tier, inline source stamps"],
    ["Ask", "Question chip in the Assistant pane", "Assistant suggestions", "Ask buttons inside rows"],
    ["Change the view", "Pane-header toolbar only", "Pane header", "View controls inside content"],
  ];

  const existing: [string, string][] = [
    ["MatterCard / IssueLine", "Closest: Daily Briefing “Critical Today” row (severity edge, title link, status pill, ⋮). Kit removes the ⋮ — decisions don't live in menus"],
    ["StatusChip", "Closest: Daily Briefing tinted status pills (Overdue / Flagged / Recently updated). Kit fixes one shape and a closed state list"],
    ["DecisionBar", "Closest: SprkModal footer (Cancel left, primary right). Kit adds the record note and “Decide later”"],
    ["EvidenceLine", "Closest: Insights tiers (Fact / Observation) in InsightArtifact; no shared list component today"],
    ["CountFilters", "Closest: Daily Briefing stat tiles (Updates / Overdue / Critical…). Same look; the kit makes them filters and partitions them by what has to be done"],
    ["OutcomeGroup · Disclosure · RecordRow · ReviewNav", "New"],
  ];

  return (
    <div className={s.page}>
      <div className={s.inner}>
        <div className={s.head}>
          <div className={s.headText}>
            <Title2 as="h1">Console component kit</Title2>
            <Text>A closed set. Every Console screen is composed from these, and each kind of action has exactly one shape.
              A new component is a kit change, reviewed as one.</Text>
          </div>
          <Button icon={<ArrowLeftRegular />} onClick={() => dispatch({ type: "set", patch: { kitOpen: false } })}>Back to the Console</Button>
        </div>

        <section className={s.card} aria-label="One shape per verb">
          <Title3 as="h2">One shape per verb</Title3>
          <Table size="small" aria-label="Verb to shape">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Verb</TableHeaderCell><TableHeaderCell>Shape</TableHeaderCell>
                <TableHeaderCell>Component</TableHeaderCell><TableHeaderCell>Never</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {verbs.map(([v, shape, comp, never]) => (
                <TableRow key={v}>
                  <TableCell className={s.cell}><Text weight="semibold" size={200}>{v}</Text></TableCell>
                  <TableCell className={s.cell}><Caption1>{shape}</Caption1></TableCell>
                  <TableCell className={s.cell}><Caption1><code>{comp}</code></Caption1></TableCell>
                  <TableCell className={s.cell}><Caption1 className={s.muted}>{never}</Caption1></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <Section title="MatterCard · IssueLine" use="The worklist row. A matter (the object) and one line per issue. The whole line opens review."
          never="Action buttons, rule codes or clause marks in the row.">
          <div className={s.stack}>
            <MatterCard matter={acme} flags={acmeFlags} onOpen={() => undefined} />
            <MatterCard matter={halvorsen} flags={halFlags} onOpen={() => undefined} />
            <MatterCard matter={matterById(state, "m4490")} flags={bayfield} />
          </div>
          <Caption1 className={s.muted}>Half-circle = rests on an AI interpretation. Warning = a source is stale. Closed issues show a StatusChip where open ones show their age.</Caption1>
        </Section>

        <Section title="CountFilters" use="Above a list. Cards split the list by what has to be done, so the counts add up; urgency is a line inside each card. Selecting a card narrows the view and the review; the counts never change."
          never="Overlapping cards whose counts don't add up; a filter that hides work without a visible “Showing n of m · Show all”; remembering a filter between sessions.">
          <CountFilters label="Filter by what has to be done (example)" value={filter} onChange={setFilter} items={[
            { value: null, label: "All to decide", icon: <TaskListLtrRegular />, count: 5, progress: 0.4, note: "2 of 5 decided today" },
            { value: "ask", label: "Ask outside counsel", icon: <MailRegular />, count: 3, note: "oldest 9 days" },
            { value: "fund", label: "Approve or rebudget", icon: <MoneyRegular />, count: 1, note: "oldest 1 day" },
            { value: "chase", label: "Chase a reply", icon: <ClockAlarmRegular />, count: 1, note: "1 overdue", urgent: true },
          ]} />
        </Section>

        <Section title="StatusChip" use="Every lifecycle and decision state, everywhere: lists, review, Context, Decision Record."
          never="Another badge style for a state.">
          <div className={s.row}>
            {(["Open", "Acted", "Dismissed", "ConditionCleared", "Superseded", "PolicyRetired", "Authorized", "Rejected"] as const).map((x) => <StatusChip key={x} state={x} />)}
          </div>
        </Section>

        <div className={s.two}>
          <Section title="EvidenceLine" use="Step 1 of review. Fact is flat; an interpretation is labelled with its confidence; missing data is a visible hole.">
            <div className={s.stack}>
              {hero.evidence.map((e) => <EvidenceLine key={e.id} e={e} onOpen={e.objectLink ? () => undefined : undefined} />)}
              <EvidenceLine e={gapFlag.evidence[0]} />
            </div>
          </Section>
          <Section title="Disclosure · ObjectLink" use="Disclosure is the only way detail appears. ObjectLink is the only way to open a thing.">
            <div className={s.stack}>
              <Disclosure label="How this was determined"><Caption1>Clauses, the evidence that satisfied each, sources, rule version.</Caption1></Disclosure>
              <Disclosure label="Preview the Decision Record entry" defaultOpen><Caption1>The exact entry that Confirm will write.</Caption1></Disclosure>
              <div className={s.row}>
                <ObjectLink onClick={() => undefined}>View thread</ObjectLink>
                <ObjectLink onClick={() => undefined}>See the dismissals</ObjectLink>
              </div>
            </div>
          </Section>
        </div>

        <Section title="OutcomeGroup" use="Step 2 of review. Every possible decision on a signal — the rule's recommendation first, Dismiss always last — as the same card. The chosen card opens its fields."
          never="Different control shapes for different actions; dismiss as a separate kind of button.">
          <OutcomeGroup label="Choose an outcome (example)" value={outcome} onChange={setOutcome}
            options={[
              { value: "send-budget-inquiry", icon: <MailRegular />, title: "Send budget inquiry", recommended: true, summary: "Asks Fenwick & Calder LLP for a revised estimate and starts a 5-business-day reply clock." },
              { value: "revise-budget", icon: <MoneyRegular />, title: "Revise budget", summary: "Records a new budget for this matter (now $200,000)." },
              { value: "approve", icon: <CheckmarkCircleRegular />, title: "Approve variance", summary: "Shown only where the rule computed a variance." },
              { value: "dismiss", icon: <DismissCircleRegular />, title: "Dismiss", summary: "No action. You give a reason; this rule won't raise it here for 14 days." },
            ]}
            renderSelected={() => (
              <Field label="Fields for the chosen outcome appear here"><Input placeholder="e.g. recipient, amount, reason" /></Field>
            )} />
        </Section>

        <Section title="DecisionBar · ReviewNav · ReviewProgress" use="Step 3 of review, pinned to the bottom. The only Confirm in the Console. Always offers “Decide later”.">
          <div className={s.row}>
            <ReviewProgress decided={2} total={5} />
            <ReviewNav onPrev={() => undefined} onNext={() => undefined} />
          </div>
          <div className={s.barWrap}>
            <DecisionBar note={<>You confirm as Maria Reyes. This writes <strong>DR-0107</strong> to the Decision Record, which can't be edited or deleted.</>}
              confirmLabel="Send budget inquiry & record" disabled={false} onConfirm={() => undefined} onLater={() => undefined} />
          </div>
          <div className={s.barWrap}>
            <DecisionBar note="Choose an outcome to continue — or decide later." confirmLabel="Confirm" disabled onConfirm={() => undefined} onLater={() => undefined} />
          </div>
        </Section>

        <Section title="RecordRow" use="A Decision Record entry in any list: one line, full entry behind a Disclosure. Append-only — no edit or delete affordance exists.">
          {record && <RecordRow record={record} showMatter />}
        </Section>

        <section className={s.card} aria-label="Against production">
          <Title3 as="h2">Against what exists today</Title3>
          <Table size="small" aria-label="Kit against production">
            <TableBody>
              {existing.map(([k, v]) => (
                <TableRow key={k}>
                  <TableCell className={s.cell}><Text weight="semibold" size={200}>{k}</Text></TableCell>
                  <TableCell className={s.cell}><Caption1>{v}</Caption1></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </div>
  );
};
