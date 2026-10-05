// The component kit, rendered live. Answers "do we have one shape for each kind of action?"
import * as React from "react";
import {
  Button, Caption1, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, Text, Title2, Title3,
  makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArrowLeftRegular, CalendarAddRegular, ClockAlarmRegular, MailInboxCheckmarkRegular, MailRegular, MoneyRegular, PersonArrowRightRegular,
  TaskListAddRegular, TaskListLtrRegular,
} from "@fluentui/react-icons";
import { matterById, useConsole } from "../model/store";
import { ACTIONS, DECISIONS, FLAGS, FOLLOW_ONS, NEXT_STEPS, POLICIES, WORK_TYPES } from "../model/mockData";
import { decisionPlan, excludes, workTypeOf } from "../model/derive";
import {
  AggregateCard, CountFilters, Disclosure, EvidenceLine, MatterCard, ObjectLink, RecordRow, StatusChip,
} from "./Kit";
import { BrowseNav, WizardStepper } from "../wizard/WizardFrame";
import { FollowOnGrid } from "../wizard/FollowOnGrid";
import { StatusBar } from "../wizard/DecisionWizard";

const FOLLOW_ON_ICON: Record<string, React.ReactElement> = {
  "add-todo": <TaskListAddRegular />, "send-email": <MailRegular />, "create-event": <CalendarAddRegular />, "assign-work": <PersonArrowRightRegular />,
};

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
  steppers: { display: "flex", gap: tokens.spacingHorizontalL, flexWrap: "wrap", alignItems: "flex-start" },
  stepperBox: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  stepperFrame: { ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium, overflow: "hidden", display: "flex", alignSelf: "flex-start" },
  rule: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS, ...shorthands.borderLeft("2px", "solid", tokens.colorBrandStroke1), paddingLeft: tokens.spacingHorizontalM },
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
  const [filter, setFilter] = React.useState<string | null>(null);
  const [cards, setCards] = React.useState<string[]>(["add-todo"]);
  const acme = matterById(state, "m4471");
  const halvorsen = matterById(state, "m4502");
  // Examples use the seed data so they stay stable however far the session has progressed.
  const acmeFlags = FLAGS.filter((f) => f.matterId === "m4471" && f.status === "Open");
  const halFlags = FLAGS.filter((f) => f.matterId === "m4502");
  const bayfield = FLAGS.filter((f) => f.id === "SIG-20850");
  const hero = FLAGS.find((f) => f.id === "SIG-20931")!;
  const gapFlag = FLAGS.find((f) => f.id === "SIG-20915")!;
  const record = state.decisions.find((d) => d.id === "DR-0106") ?? state.decisions[0];
  const seedFlag = (id: string) => FLAGS.find((f) => f.id === id)!;
  const seedDr = (id: string) => DECISIONS.find((d) => d.id === id);
  const v3 = state.layout === "v3";

  const verbs: [string, string, string, string][] = [
    ["Decide or do (changes something)", "The decision wizard, for both lanes: one step per rule action — Skip what you don't need — then Next steps, then Confirm records it", "DecisionWizard (shared WizardShell)", "A choose-one list when actions can be combined; a decision control outside the wizard; a bare action button in a list row; a second wizard for tasks"],
    ["Review an email", "The same wizard, with the email beside every step: Related to → Field updates → Tasks → Next steps → Confirm", "EmailWizard (same shell, three panes)", "Buttons that write on click; a Save that only closes; tab chips that count instead of a stepper"],
    ["Write a rule", "The same wizard: Basics → Condition → Wording → Actions → Scope & noise → Test → Save", "RuleWizard (same shell)", "A raw form over the rule's JSON; saving without a test run; editing a saved version"],
    ["Close with unrecorded work", "Ask first, nested inside the modal: Keep · Discard", "DiscardDialog (ConfirmModal, nested)", "Losing work silently; a confirmation opened beside the modal (it leaves the modal hidden from assistive tech)"],
    ["Point to work elsewhere", "One row with a count and a link to the other surface; never counted in the lanes", "AggregateCard", "Listing another surface's items in the worklist"],
    ["Add follow-on work", "Checkbox cards on the Next steps step; each card adds a step before Confirm", "FollowOnGrid (shared)", "Follow-on buttons scattered through other steps"],
    ["Open a thing", "Text link ending in ›", "ObjectLink", "A button, or an icon-only link"],
    ["Reveal detail", "Chevron + label; closed by default", "Disclosure", "Hover-only content, icon-only toggles, nested expanders"],
    ["Move through work", "Start review, then ‹ N of M › in the wizard header; “Next open issue” after recording", "BrowseNav (SprkModal nav)", "Per-row 'next' buttons; a second counter"],
    ["Filter the list", "Count cards above the list, one selected at a time; counts always for the full list", "CountFilters", "Filters that hide work without saying how much; filters that persist silently"],
    ["Show state", "One chip shape in lists; one status bar at the top of a decided item", "StatusChip · StatusBar", "Free-form badges, coloured text, a decided item that looks editable"],
    ["Show evidence", "Tier mark + label + text; source on a quieter second line", "EvidenceLine", "One badge style per tier, inline source stamps"],
    ["Ask", "Question chip in the Assistant pane", "Assistant suggestions", "Ask buttons inside rows"],
    ["Change the view", "Pane-header toolbar only", "Pane header", "View controls inside content"],
  ];

  // The data that feeds the wizard: one representative open issue per rule.
  const plans = ["SIG-20931", "SIG-20877", "SIG-20902", "SIG-20941", "SIG-20945"].map((id) => {
    const f = seedFlag(id);
    const plan = decisionPlan(f);
    const steps = plan.actions.map((a, i) => {
      const by = plan.actions.slice(0, i).filter((b) => excludes(a, b)).map((b) => `“${ACTIONS[b].label}”`);
      return by.length ? `${ACTIONS[a].label} (drops out if ${by.join(" or ")} is taken)` : ACTIONS[a].label;
    });
    const policy = POLICIES.find((p) => p.code === f.policyCode)!;
    return {
      rule: `${policy.shortName} (${policy.lane})`,
      work: WORK_TYPES.find((w) => w.id === workTypeOf(f))?.label ?? "",
      steps: steps.join(" · "),
      next: (NEXT_STEPS[workTypeOf(f) ?? "ask"] ?? []).map((c) => FOLLOW_ONS[c].label).join(" · "),
    };
  });

  const existing: [string, string][] = [
    ["DecisionWizard · RuleWizard · EmailWizard", "WizardShell — what every shipped wizard runs on (Create New Matter included); WizardModal has no production consumer. Three additions: SprkModal's ‹ N of M › `nav`, a status-bar slot with a read-only mode, a “skipped” step state — and re-base its envelope on SprkModal so ADR-050's one shell holds (HANDOFF §4.1)"],
    ["EmailWizard", "Replaces the step-free body of ReconciliationBrowseShell (SprkModal xl, `nav`, explicit dismiss — already right). Suggested changes: HANDOFF §9"],
    ["DiscardDialog", "ConfirmModal, rendered inside the wizard's tree; BrowseModal.onBeforeNavigate is the existing seam for the same check on ‹ ›"],
    ["AggregateCard", "New — a MatterCard-shaped row with a count and a link. Not a Signal (spec A-5)"],
    ["Admin (rules, categories…)", "A Console admin area. D-3 put authoring in the model-driven app; save-time validation, the wording check and the dry run need server logic an MDA form can't host (README finding 31)"],
    ["FollowOnGrid", "Exists (WizardFollowOns) — use as-is. Pass a canonicalOrder that ends in the Confirm step so follow-on steps land before it"],
    ["BrowseNav", "SprkModal `nav` prop (‹ N of M ›), as used by BrowseModal"],
    ["StatusBar", "Fluent MessageBar, rendered first in the wizard's content"],
    ["MatterCard / IssueLine", "Closest: Daily Briefing “Critical Today” row (severity edge, title link, status pill, ⋮). Kit removes the ⋮ — decisions don't live in menus"],
    ["StatusChip", "Closest: Daily Briefing tinted status pills (Overdue / Flagged / Recently updated). Kit fixes one shape and a closed state list"],
    ["EvidenceLine", "Closest: Insights tiers (Fact / Observation) in InsightArtifact; no shared list component today"],
    ["CountFilters", "Closest: Daily Briefing stat tiles (Updates / Overdue / Critical…). Same look; the kit makes them filters and partitions them by what has to be done"],
    ["Disclosure · RecordRow", "New"],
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

        <Section title="DecisionWizard"
          use="Every decision, for every rule. The shell is the shared wizard modal; the steps come from data — one step per action the rule offers, recommendation first, each skippable. Skipping every action makes Confirm a dismissal, which still needs a reason. A decided item opens in the same wizard, read-only, under a status bar."
          never="A choose-one list when actions can be combined; Dismiss as a peer of the actions; a decided item that looks editable.">
          <div className={s.steppers}>
            <div className={s.stepperBox}>
              <Caption1 className={s.muted}>Deciding — one action taken, one skipped, a Next step added</Caption1>
              <div className={s.stepperFrame}>
                <WizardStepper steps={[
                  { id: "a", label: "What was found", state: "done" },
                  { id: "b", label: "Send budget inquiry", state: "done" },
                  { id: "c", label: "Revise budget", state: "skipped" },
                  { id: "d", label: "Next steps", state: "done" },
                  { id: "e", label: "Add To Do", state: "active" },
                  { id: "f", label: "Confirm", state: "pending" },
                ]} />
              </div>
            </div>
            <div className={s.stepperBox}>
              <Caption1 className={s.muted}>Decided — the same steps, read-only</Caption1>
              <div className={s.stepperFrame}>
                <WizardStepper steps={[
                  { id: "a", label: "What was found", state: "done" },
                  { id: "b", label: "Send budget inquiry", state: "done" },
                  { id: "c", label: "Revise budget", state: "skipped" },
                  { id: "d", label: "Next steps", state: "done" },
                  { id: "e", label: "Decision record", state: "active" },
                ]} />
              </div>
            </div>
            <div className={s.stepperBox}>
              <Caption1 className={s.muted}>Header: browse the list it was opened from</Caption1>
              <div className={s.row}><BrowseNav index={1} total={5} onNavigate={() => undefined} /><Text weight="semibold">Acme v. Northwind — Spend threshold</Text></div>
              {v3 && (
                <div className={s.stack}>
                  <Caption1 className={s.muted}>Live:</Caption1>
                  <div className={s.row}>
                    <Button size="small" onClick={() => dispatch({ type: "review-open" })}>Open the first issue to decide</Button>
                    <Button size="small" onClick={() => dispatch({ type: "review-open", flagId: "SIG-20850", ids: ["SIG-20850", "SIG-20861", "SIG-20790"] })}>Open decided issues</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Section>

        <section className={s.card} aria-label="Decision plans">
          <div className={s.rule}>
            <Title3 as="h2">Decision plans — what feeds the wizard</Title3>
            <Caption1>The shell never changes. Each rule's action catalog gives the steps (and which can't coexist); the issue's work type gives the Next-steps cards. A new rule is data, not a new screen.</Caption1>
          </div>
          <Table size="small" aria-label="Decision plans by rule">
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Rule</TableHeaderCell><TableHeaderCell>What has to be done</TableHeaderCell>
                <TableHeaderCell>Action steps, in order</TableHeaderCell><TableHeaderCell>Next-steps cards</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map((p) => (
                <TableRow key={p.rule}>
                  <TableCell className={s.cell}><Text weight="semibold" size={200}>{p.rule}</Text></TableCell>
                  <TableCell className={s.cell}><Caption1>{p.work}</Caption1></TableCell>
                  <TableCell className={s.cell}><Caption1>{p.steps}</Caption1></TableCell>
                  <TableCell className={s.cell}><Caption1 className={s.muted}>{p.next}</Caption1></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>

        <Section title="FollowOnGrid — Next steps" use="The step after the rule's actions. Checkbox cards; each selected card adds its own step before Confirm, created when the decision is recorded and linked to it. Not gated."
          never="Follow-on buttons inside other steps; follow-ons that run before Confirm.">
          <FollowOnGrid
            cards={NEXT_STEPS.ask.map((id) => ({ id, label: FOLLOW_ONS[id].label, description: FOLLOW_ONS[id].description, icon: FOLLOW_ON_ICON[id] }))}
            selected={cards} onToggle={(id) => setCards(cards.includes(id) ? cards.filter((x) => x !== id) : [...cards, id])}
            subtitle="Optionally add follow-on actions outside the decision itself. (Example — toggles locally.)"
            emptyHint="No follow-on actions selected — click Next to confirm." />
        </Section>

        <Section title="AggregateCard" use="In the worklist's Do lane: a count of work that lives on another surface (Email Review), and a link there. Its count is not in the lane's cards — it isn't a work item."
          never="Listing that surface's items in the worklist; adding its count to a lane.">
          <AggregateCard icon={<MailInboxCheckmarkRegular />} title="Eight emails await a match confirmation"
            detail="4 to confirm · 2 to choose between · 2 with no good match — not counted above" linkLabel="Email Review" onOpen={() => undefined} />
        </Section>

        <Section title="StatusBar" use="The top of every step of a decided item: how it closed, who, when, which record. Success when someone acted; informational otherwise."
          never="A decided item without one; a second banner.">
          <div className={s.stack}>
            <StatusBar flag={seedFlag("SIG-20850")} dr={seedDr("DR-0106")} justRecorded={false} openLeft={0} />
            <StatusBar flag={seedFlag("SIG-20790")} dr={seedDr("DR-0104")} justRecorded={false} openLeft={0} />
            <StatusBar flag={seedFlag("SIG-20861")} justRecorded={false} openLeft={0} />
            <StatusBar flag={seedFlag("SIG-20930")} dr={seedDr("DR-0107")} justRecorded={false} openLeft={0} />
          </div>
        </Section>

        <Section title="MatterCard · IssueLine" use="The worklist row. A matter (the object) and one line per issue. The whole line opens the wizard — decided issues too."
          never="Action buttons, rule codes or clause marks in the row.">
          <div className={s.stack}>
            <MatterCard matter={acme} flags={acmeFlags} onOpen={() => undefined} />
            <MatterCard matter={halvorsen} flags={halFlags} onOpen={() => undefined} />
            <MatterCard matter={matterById(state, "m4490")} flags={bayfield} onOpen={() => undefined} />
          </div>
          <Caption1 className={s.muted}>Half-circle = rests on an AI interpretation. Warning = a source is stale. Closed issues show a StatusChip where open ones show their age.</Caption1>
        </Section>

        <Section title="CountFilters" use="Above a list. Cards split the list by what has to be done, so the counts add up; urgency is a line inside each card. Selecting a card narrows the view and what the wizard browses; the counts never change."
          never="Overlapping cards whose counts don't add up; a filter that hides work without a visible “Showing n of m · Show all”; remembering a filter between sessions.">
          <CountFilters label="Filter by what has to be done (example)" value={filter} onChange={setFilter} items={[
            { value: null, label: "All to decide", icon: <TaskListLtrRegular />, count: 5, progress: 0.4, note: "2 of 5 decided today" },
            { value: "ask", label: "Ask outside counsel", icon: <MailRegular />, count: 3, note: "oldest 9 days" },
            { value: "fund", label: "Approve or rebudget", icon: <MoneyRegular />, count: 1, note: "oldest 1 day" },
            { value: "chase", label: "Chase a reply", icon: <ClockAlarmRegular />, count: 1, note: "1 overdue", urgent: true },
          ]} />
        </Section>

        <Section title="StatusChip" use="Every lifecycle and decision state in lists: worklist, Context, Decision Record. “Done” is an Authorized record whose class is Routine."
          never="Another badge style for a state.">
          <div className={s.row}>
            {(["Open", "Acted", "Dismissed", "ConditionCleared", "Superseded", "PolicyRetired", "Authorized", "Denied", "Done"] as const).map((x) => <StatusChip key={x} state={x} />)}
          </div>
        </Section>

        <div className={s.two}>
          <Section title="EvidenceLine" use="The “What was found” step. Fact is flat; an interpretation is labelled with its confidence; missing data is a visible hole.">
            <div className={s.stack}>
              {hero.evidence.map((e) => <EvidenceLine key={e.id} e={e} onOpen={e.objectLink ? () => undefined : undefined} />)}
              <EvidenceLine e={gapFlag.evidence[0]} />
            </div>
          </Section>
          <Section title="Disclosure · ObjectLink" use="Disclosure is the only way detail appears. ObjectLink is the only way to open a thing.">
            <div className={s.stack}>
              <Disclosure label="How this was determined"><Caption1>Clauses, the evidence that satisfied each, sources, rule version.</Caption1></Disclosure>
              <Disclosure label="Preview the Decision Record entry" defaultOpen><Caption1>The exact entry that recording will write.</Caption1></Disclosure>
              <div className={s.row}>
                <ObjectLink onClick={() => undefined}>View thread</ObjectLink>
                <ObjectLink onClick={() => undefined}>Open</ObjectLink>
              </div>
            </div>
          </Section>
        </div>

        <Section title="RecordRow" use="A Decision Record entry in any list: one line, full entry behind a Disclosure, “Open ›” to see the decided issue in the wizard. Append-only — no edit or delete affordance exists.">
          {record && <RecordRow record={record} showMatter onOpen={() => undefined} />}
        </Section>

        <section className={s.card} aria-label="Superseded">
          <Title3 as="h2">Superseded by the wizard</Title3>
          <Caption1 className={s.muted}>OutcomeGroup (choose one outcome card), DecisionBar (note · Decide later · Confirm), ReviewNav and ReviewProgress made up the
            v2 in-pane review. They remain only for Prototype → Layout → v2. The wizard replaces them: actions are separate steps rather than one choice, Cancel is
            “decide later”, and ‹ N of M › replaces the progress bar.</Caption1>
        </section>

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
