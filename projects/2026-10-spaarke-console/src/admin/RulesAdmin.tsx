// Rules in Admin: the list (what is in force, and whether it earns its place) and one rule's page (what it says, how it is
// decided, how it has behaved, every version). Writing happens in the RuleWizard; nothing on these pages edits in place —
// a rule version is immutable (FR-21), so a change is always a new version.
import * as React from "react";
import {
  Badge, Button, Caption1, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, Field, Input, Link, ProgressBar,
  Switch, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow, Text, Title3, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  AddRegular, ArchiveRegular, ArrowLeftRegular, ClipboardTaskRegular, EditRegular, ShieldCheckmarkRegular, TextBulletListSquareRegular, WarningRegular,
} from "@fluentui/react-icons";
import type { Policy } from "../model/types";
import { ACTIONS, DISMISS_REASONS, DISMISS_WORK_REASONS, FOLLOW_ONS } from "../model/mockData";
import { actionRate, excludes } from "../model/derive";
import { fmtDate, fmtTime } from "../model/format";
import { sourceById, useConsole } from "../model/store";
import { SectionLabel } from "../ui/bits";
import { CountFilters, Disclosure, type CountFilterDef } from "../kit/Kit";
import { PLANS, clauseFormal, clauseText, fillSample, ruleStats } from "./catalog";
import { RuleWizard } from "./RuleWizard";

const useStyles = makeStyles({
  stack: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  muted: { color: tokens.colorNeutralForeground3 },
  table: { backgroundColor: tokens.colorNeutralBackground1, ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge },
  row: { cursor: "pointer" },
  cell: { verticalAlign: "top", ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalS) },
  rate: { display: "flex", flexDirection: "column", gap: "2px", minWidth: "120px" },
  noisy: { color: tokens.colorStatusWarningForeground1 },
  card: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalL),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: tokens.spacingHorizontalL, alignItems: "start" },
  kv: { display: "grid", gridTemplateColumns: "150px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, rowGap: tokens.spacingVerticalXS },
  code: { fontFamily: tokens.fontFamilyMonospace, color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, wordBreak: "break-word" },
  list: { ...shorthands.margin(0), paddingLeft: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", gap: "2px" },
  sentence: { ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusMedium },
});

export const STATUS = (p: Policy): { label: string; color: "success" | "warning" | "informative" | "subtle" } =>
  p.status === "Retired" ? { label: "Retired", color: "informative" } : p.status === "Dormant" ? { label: "Dormant", color: "warning" }
    : p.enabled ? { label: "On", color: "success" } : { label: "Off", color: "subtle" };

export const RulesAdmin: React.FC = () => {
  const { state } = useConsole();
  const [wizard, setWizard] = React.useState<{ code?: string } | null>(null);
  const rule = state.adminRule ? state.policies.find((p) => p.code === state.adminRule) : undefined;
  return (
    <>
      {rule ? <RuleDetail p={rule} onNewVersion={() => setWizard({ code: rule.code })} /> : <RulesList onNew={() => setWizard({})} />}
      {wizard && <RuleWizard code={wizard.code} onClose={() => setWizard(null)} />}
    </>
  );
};

const RulesList: React.FC<{ onNew: () => void }> = ({ onNew }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [filter, setFilter] = React.useState<string | null>(null);
  const attention = (p: Policy) => p.status === "Dormant" || (!p.enabled && p.status !== "Retired") || actionRate(p).noisy;
  const all = state.policies;
  const shown = all.filter((p) => !filter || (filter === "attention" ? attention(p) : filter === "retired" ? p.status === "Retired" : p.lane === filter && p.status !== "Retired"));
  const cards: CountFilterDef[] = [
    { value: null, label: "All rules", icon: <TextBulletListSquareRegular />, count: all.length, note: `${all.filter((p) => p.enabled && p.status === "In force").length} on` },
    { value: "Decide", label: "Decide lane", icon: <ShieldCheckmarkRegular />, count: all.filter((p) => p.lane === "Decide" && p.status !== "Retired").length },
    { value: "Do", label: "Do lane", icon: <ClipboardTaskRegular />, count: all.filter((p) => p.lane === "Do" && p.status !== "Retired").length },
    { value: "attention", label: "Needs a look", icon: <WarningRegular />, count: all.filter(attention).length, urgent: all.some(attention), note: "off, dormant or noisy",
      hint: "A rule that's off, can't evaluate, or is dismissed more often than acted on" },
  ];
  const open = (code: string) => dispatch({ type: "set", patch: { adminRule: code } });
  return (
    <div className={s.stack}>
      <div className={s.head}>
        <Title3 as="h2">Rules</Title3>
        <div className={s.spacer} />
        <Button appearance="primary" icon={<AddRegular />} onClick={onNew}>New rule</Button>
      </div>
      <Caption1 className={s.muted}>Every rule the evaluator runs — nightly, and within a minute of a classification or a budget revision for Decide-lane rules.
        A rule that's off is saved but raises nothing.</Caption1>
      <CountFilters label="Filter rules" items={cards} value={filter} onChange={setFilter} />
      <Table aria-label="Rules" className={s.table} size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Rule</TableHeaderCell><TableHeaderCell>Lane</TableHeaderCell><TableHeaderCell>Type</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell><TableHeaderCell>Open</TableHeaderCell><TableHeaderCell>Action rate</TableHeaderCell><TableHeaderCell>Version</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shown.map((p) => {
            const r = actionRate(p);
            const st = STATUS(p);
            const stats = ruleStats(state, p);
            const v = p.versions[p.versions.length - 1];
            return (
              <TableRow key={p.code} className={s.row} onClick={() => open(p.code)}>
                <TableCell className={s.cell}>
                  <Link onClick={(e) => { e.stopPropagation(); open(p.code); }}>{p.shortName}</Link>
                  <Caption1 className={s.muted} block>{p.code}{p.surface ? ` · ${p.surface}` : ""}</Caption1>
                </TableCell>
                <TableCell className={s.cell}><Caption1>{p.lane}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{p.ruleType}</Caption1></TableCell>
                <TableCell className={s.cell}><Badge appearance="tint" color={st.color}>{st.label}</Badge></TableCell>
                <TableCell className={s.cell}><Caption1>{p.surface ? "—" : stats.open}</Caption1></TableCell>
                <TableCell className={s.cell}>
                  <div className={s.rate}>
                    <Caption1 className={r.noisy ? s.noisy : undefined}>{r.rate === null ? "—" : `${Math.round(r.rate * 100)}%`} · {r.decided} decided</Caption1>
                    <ProgressBar value={r.rate ?? 0} max={1} color={r.noisy ? "warning" : "brand"} thickness="medium" aria-label={`Action rate for ${p.shortName}`} />
                  </div>
                </TableCell>
                <TableCell className={s.cell}><Caption1>v{v.version} · {fmtDate(v.from, true)}</Caption1></TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

const RuleDetail: React.FC<{ p: Policy; onNewVersion: () => void }> = ({ p, onNewVersion }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [retiring, setRetiring] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const v = p.versions[p.versions.length - 1];
  const withBody = [...p.versions].reverse().find((x) => x.clauses);
  const plan = v.plan ?? PLANS[p.code];
  const st = STATUS(p);
  const r = actionRate(p);
  const stats = ruleStats(state, p);
  const audit = state.audit.filter((a) => a.ref.includes(p.code));
  const reasons = (p.lane === "Do" ? DISMISS_WORK_REASONS : DISMISS_REASONS);
  const pairs = (plan?.actions ?? []).flatMap((a, i) => (plan?.actions ?? []).slice(i + 1).filter((b) => excludes(a, b)).map((b) => `“${ACTIONS[b]?.label}” drops out if “${ACTIONS[a]?.label}” is taken`));
  const retired = p.status === "Retired";
  return (
    <div className={s.stack}>
      <div><Button appearance="subtle" icon={<ArrowLeftRegular />} onClick={() => dispatch({ type: "set", patch: { adminRule: null } })}>All rules</Button></div>
      <div className={s.head}>
        <Title3 as="h2">{p.shortName}</Title3>
        <Badge appearance="tint" color={st.color}>{st.label}</Badge>
        <Caption1 className={s.muted}>{p.code} v{v.version} · {p.lane} lane · {p.ruleType}</Caption1>
        <div className={s.spacer} />
        {!retired && p.status !== "Dormant" && (
          <Switch checked={p.enabled} label={p.enabled ? "On" : "Off"} onChange={(_e, d) => dispatch({ type: "policy-enable", code: p.code, enabled: d.checked })} />
        )}
        {!retired && <Button icon={<ArchiveRegular />} onClick={() => setRetiring(true)}>Retire…</Button>}
        {!retired && <Button appearance="primary" icon={<EditRegular />} onClick={onNewVersion}>New version</Button>}
      </div>
      <Text>“{p.name}”</Text>
      {p.dormantBecause && <Caption1 className={s.noisy}>{p.dormantBecause}</Caption1>}

      <div className={s.grid}>
        <section className={s.card} aria-label="Condition">
          <SectionLabel>Condition{withBody && withBody !== v ? ` (v${withBody.version})` : ""}</SectionLabel>
          {withBody?.clauses ? (
            <>
              <ul className={s.list}>{withBody.clauses.map((c) => <li key={c.id}><Text size={200}>{clauseText(c)}</Text></li>)}</ul>
              <Disclosure label="As the evaluator runs it">
                {withBody.clauses.map((c) => <Text key={c.id} block className={s.code}>{clauseFormal(c)}</Text>)}
              </Disclosure>
            </>
          ) : <Caption1 className={s.muted}>{v.summary}</Caption1>}
          {withBody?.message && (
            <>
              <SectionLabel>Says</SectionLabel>
              <Text size={200} className={s.sentence}>{fillSample(withBody.message)}</Text>
            </>
          )}
        </section>

        <section className={s.card} aria-label="Decision plan">
          <SectionLabel>How it's decided</SectionLabel>
          {plan ? (
            <div className={s.kv}>
              <Caption1 className={s.muted}>Steps, in order</Caption1>
              <Text size={200}>{plan.actions.map((a) => ACTIONS[a]?.label ?? "File the email").join(" → ")}</Text>
              {pairs.length > 0 && <><Caption1 className={s.muted}>Can't combine</Caption1><Text size={200}>{pairs.join("; ")}</Text></>}
              <Caption1 className={s.muted}>Next-steps cards</Caption1><Text size={200}>{plan.nextSteps.map((f) => FOLLOW_ONS[f]?.label).join(" · ")}</Text>
              <Caption1 className={s.muted}>Dismiss reasons</Caption1><Text size={200}>{reasons.join(" · ")}</Text>
            </div>
          ) : <Caption1 className={s.muted}>No plan.</Caption1>}
        </section>

        <section className={s.card} aria-label="Scope and noise">
          <SectionLabel>Scope & noise</SectionLabel>
          <div className={s.kv}>
            <Caption1 className={s.muted}>Applies to</Caption1><Text size={200}>{p.scope}</Text>
            <Caption1 className={s.muted}>Priority</Caption1><Text size={200}>{p.priority} (lowest wins)</Text>
            {withBody?.confidence && <><Caption1 className={s.muted}>Confidence</Caption1><Text size={200}>at least {withBody.confidence}</Text></>}
            <Caption1 className={s.muted}>Reads</Caption1><Text size={200}>{p.reads.map((id) => sourceById(id).name).join(" + ")}</Text>
            <Caption1 className={s.muted}>Suppression</Caption1>
            <Text size={200}>{p.countsTowardSuppression
              ? `${p.suppression.maxDismissals} dismissals on a matter → not raised there for ${p.suppression.suppressDays} days. Quiet ${p.suppression.windowDays} days after earlier ones.`
              : "Dismissals are recorded but never suppress this rule."}</Text>
          </div>
        </section>

        <section className={s.card} aria-label="How it has behaved">
          <SectionLabel>How it has behaved</SectionLabel>
          <div className={s.kv}>
            <Caption1 className={s.muted}>Open now</Caption1><Text size={200}>{p.surface ? `— (in ${p.surface})` : stats.open}</Text>
            <Caption1 className={s.muted}>Last raised</Caption1><Text size={200}>{stats.last ? `${fmtDate(stats.last)} ${fmtTime(stats.last)}` : "—"}</Text>
            <Caption1 className={s.muted}>Action rate</Caption1>
            <Text size={200} className={r.noisy ? s.noisy : undefined}>{r.rate === null ? "—" : `${Math.round(r.rate * 100)}%`} — {p.acted} acted, {p.dismissed} dismissed{r.noisy ? ". Below half: a candidate for a new threshold, or retirement." : ""}</Text>
          </div>
          {p.lane === "Do" && <Caption1 className={s.muted}>Computed from how items closed (resolution type), so routine completions count as acted.</Caption1>}
        </section>
      </div>

      <section className={s.card} aria-label="Versions">
        <SectionLabel>Versions — immutable</SectionLabel>
        <ul className={s.list}>
          {[...p.versions].reverse().map((x) => (
            <li key={x.version}>
              <Text size={200}><strong>v{x.version}</strong> · {fmtDate(x.from, true)}{x.to ? ` – ${fmtDate(x.to, true)}` : " – in force"}{x.authoredBy ? ` · ${x.authoredBy}` : ""} · {x.summary}</Text>
              {x.retiredBecause && <Caption1 className={s.muted} block>Ended: {x.retiredBecause}</Caption1>}
            </li>
          ))}
        </ul>
        {audit.length > 0 && (
          <Disclosure label="Change history" count={audit.length}>
            <ul className={s.list}>{audit.map((a) => <li key={a.at + a.what}><Caption1>{fmtDate(a.at)} {fmtTime(a.at)} · {a.who} · {a.what}</Caption1></li>)}</ul>
          </Disclosure>
        )}
      </section>

      {retiring && (
        <Dialog open modalType="alert">
          <DialogSurface aria-label="Retire this rule">
            <DialogBody>
              <DialogTitle>Retire “{p.shortName}”?</DialogTitle>
              <DialogContent>
                <div className={s.stack}>
                  <Text>It stops evaluating. Its {stats.open} open {stats.open === 1 ? "item closes" : "items close"} as “rule retired” — no Decision Record, because nobody decided anything about those matters. Its versions stay readable.</Text>
                  <Field label="Why" required><Input value={reason} onChange={(_e, d) => setReason(d.value)} /></Field>
                </div>
              </DialogContent>
              <DialogActions fluid>
                <Button appearance="secondary" onClick={() => setRetiring(false)}>Cancel</Button>
                <div className={s.spacer} />
                <Button appearance="primary" disabled={!reason.trim()} onClick={() => { dispatch({ type: "policy-retire", code: p.code, reason: reason.trim() }); setRetiring(false); }}>Retire rule</Button>
              </DialogActions>
            </DialogBody>
          </DialogSurface>
        </Dialog>
      )}
    </div>
  );
};
