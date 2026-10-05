// Ontology admin — owner, round 3: "design how users will write and manage the policies and other ontology admin areas."
//
// What the ontology project needs administered (design.md §3.2, §5, §7; spec FR-05..FR-17, FR-38..FR-40; security-roles.md):
//   Rules           sprk_policy + immutable sprk_policyversion: write, test, version, enable, retire       (Ontology Administrator)
//   Classification  sprk_triagecategory + classifier guidance, live with no deployment; recall vs its floor
//   Actions         the action catalog + Next steps + dismiss reasons — read-only (authoring actions is the Action Engine, R2)
//   Suppression     what dismissals have quieted, until when; lift it (a Decision Record)
//   Health          the evaluator's runs and triggers, action rate per rule, dismissal clusters, confidence calibration, sources
//   Access & audit  the three roles, and every admin change (audited — never a Decision Record)
//
// D-3 said "the Console acts; the model-driven app authors, administers and audits". Authoring is here instead because a
// rule needs save-time validation, a §0.3 wording check and a dry run — server logic an MDA form can't host without a
// plugin, and ADR-002 forbids plugins (README finding 31). The MDA stays the place to inspect raw rows.
import * as React from "react";
import {
  Badge, Button, Caption1, Field, Input, ProgressBar, Switch, Tab, TabList, Table, TableBody, TableCell, TableHeader, TableHeaderCell,
  TableRow, Text, Textarea, Title2, Title3, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  AddRegular, ArrowLeftRegular, EditRegular, EyeOffRegular, HeartPulseRegular, LightbulbRegular, PeopleTeamRegular, ShieldKeyholeRegular,
  TagMultipleRegular, TextBulletListSquareRegular, WrenchRegular,
} from "@fluentui/react-icons";
import type { Category } from "../model/types";
import { ACTIONS, DISMISS_REASONS, DISMISS_WORK_REASONS, FOLLOW_ONS, LAST_RUN, ME, NOT_MATTER_REASONS, SOURCES } from "../model/mockData";
import { actionRate, excludes } from "../model/derive";
import { fmtDate, fmtTime, relative } from "../model/format";
import { useConsole, type AdminSection } from "../model/store";
import { SectionLabel } from "../ui/bits";
import { DiscardDialog, FormBody, WizardDialog, WizardFooter } from "../wizard/WizardFrame";
import { LANE_ACTIONS, PLANS } from "./catalog";
import { RulesAdmin } from "./RulesAdmin";

const useStyles = makeStyles({
  page: { height: "100%", display: "flex", flexDirection: "column", backgroundColor: tokens.colorNeutralBackground3 },
  top: { display: "flex", alignItems: "flex-start", gap: tokens.spacingHorizontalM, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL, tokens.spacingVerticalS) },
  topText: { flex: 1, display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  body: { flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "220px minmax(0, 1fr)", gap: tokens.spacingHorizontalL, ...shorthands.padding(0, tokens.spacingHorizontalXL, tokens.spacingVerticalL) },
  nav: { backgroundColor: tokens.colorNeutralBackground1, ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge,
    ...shorthands.padding(tokens.spacingVerticalS), alignSelf: "start" },
  content: { minHeight: 0, overflowY: "auto", ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalXS, tokens.spacingVerticalXXL) },
  stack: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL, maxWidth: "1100px" },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  muted: { color: tokens.colorNeutralForeground3 },
  warn: { color: tokens.colorStatusWarningForeground1 },
  ok: { color: tokens.colorStatusSuccessForeground1 },
  table: { backgroundColor: tokens.colorNeutralBackground1, ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge },
  cell: { verticalAlign: "top", ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalS) },
  card: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalL),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorNeutralBackground1 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: tokens.spacingHorizontalL, alignItems: "start" },
  kv: { display: "grid", gridTemplateColumns: "190px minmax(0, 1fr)", columnGap: tokens.spacingHorizontalM, rowGap: tokens.spacingVerticalXS },
  rateRow: { display: "grid", gridTemplateColumns: "minmax(140px, 220px) minmax(0, 1fr) 140px", columnGap: tokens.spacingHorizontalM, alignItems: "center" },
  list: { ...shorthands.margin(0), paddingLeft: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", gap: "2px" },
  hint: { display: "flex", alignItems: "flex-start", gap: tokens.spacingHorizontalXS, color: tokens.colorNeutralForeground2 },
  clip: { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" },
});

const SECTIONS: { id: AdminSection; label: string; icon: React.ReactElement }[] = [
  { id: "rules", label: "Rules", icon: <TextBulletListSquareRegular /> },
  { id: "categories", label: "Classification", icon: <TagMultipleRegular /> },
  { id: "actions", label: "Actions", icon: <WrenchRegular /> },
  { id: "suppression", label: "Suppression", icon: <EyeOffRegular /> },
  { id: "health", label: "Health", icon: <HeartPulseRegular /> },
  { id: "access", label: "Access & audit", icon: <ShieldKeyholeRegular /> },
];

export const AdminView: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const set = (adminSection: AdminSection) => dispatch({ type: "set", patch: { adminSection, adminRule: null } });
  return (
    <div className={s.page}>
      <div className={s.top}>
        <div className={s.topText}>
          <Title2 as="h1">Ontology admin</Title2>
          <Text className={s.muted}>The rules, categories and actions the worklist is made of. Ontology Administrator role — every change audited.</Text>
        </div>
        <Button icon={<ArrowLeftRegular />} onClick={() => dispatch({ type: "set", patch: { adminOpen: false } })}>Back to the Console</Button>
      </div>
      <div className={s.body}>
        <nav className={s.nav} aria-label="Admin sections">
          <TabList vertical selectedValue={state.adminSection} onTabSelect={(_e, d) => set(d.value as AdminSection)}>
            {SECTIONS.map((x) => <Tab key={x.id} value={x.id} icon={x.icon}>{x.label}</Tab>)}
          </TabList>
        </nav>
        <div className={s.content}>
          <div className={s.stack}>
            {state.adminSection === "rules" && <RulesAdmin />}
            {state.adminSection === "categories" && <Categories />}
            {state.adminSection === "actions" && <Actions />}
            {state.adminSection === "suppression" && <Suppression />}
            {state.adminSection === "health" && <Health />}
            {state.adminSection === "access" && <Access />}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Classification ───────────────────────────────────────────────────────────────────

const Categories: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  const [editing, setEditing] = React.useState<Category | "new" | null>(null);
  const usedBy = (c: Category) => state.policies.filter((p) => p.versions.some((v) => v.clauses?.some((cl) => cl.where.some((w) => w.includes(c.name))))).map((p) => p.shortName);
  return (
    <>
      <div className={s.head}>
        <Title3 as="h2">Classification categories</Title3>
        <div className={s.spacer} />
        <Button appearance="primary" icon={<AddRegular />} onClick={() => setEditing("new")}>New category</Button>
      </div>
      <Caption1 className={s.muted}>The bounded set the classifier must choose from — a category and its guidance go into the prompt and the allowed answers on the
        next classification, with no deployment. The model can't invent one. Rules read categories; nothing else the model says is a rule input.</Caption1>
      <Table aria-label="Categories" className={s.table} size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Category</TableHeaderCell><TableHeaderCell>Guidance</TableHeaderCell><TableHeaderCell>Read by rules</TableHeaderCell>
            <TableHeaderCell>Last 30 days</TableHeaderCell><TableHeaderCell>Recall (floor 80%)</TableHeaderCell><TableHeaderCell />
          </TableRow>
        </TableHeader>
        <TableBody>
          {state.categories.map((c) => {
            const rules = usedBy(c);
            return (
              <TableRow key={c.id}>
                <TableCell className={s.cell}>
                  <Text weight="semibold" size={200}>{c.name}</Text>
                  {!c.enabled && <Caption1 className={s.warn} block>Off — the classifier can't choose it</Caption1>}
                </TableCell>
                <TableCell className={s.cell}><Caption1 className={c.guidance ? s.clip : s.warn}>{c.guidance || "No guidance — the model sees a bare label"}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{rules.length ? rules.join(", ") : "—"}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{c.volume30d}</Caption1></TableCell>
                <TableCell className={s.cell}>
                  {c.recall ? <Caption1 className={c.recall.value >= 0.8 && c.recall.labelled >= 50 ? s.ok : s.warn}>{Math.round(c.recall.value * 100)}% on {c.recall.labelled} labelled</Caption1>
                    : rules.length ? <Caption1 className={s.warn}>Not measured — a rule reads it</Caption1> : <Caption1 className={s.muted}>—</Caption1>}
                </TableCell>
                <TableCell className={s.cell}><Button size="small" appearance="subtle" icon={<EditRegular />} aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)} /></TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <span className={s.hint}><LightbulbRegular aria-hidden /><Caption1>A rule whose condition reads a category is only as good as the classifier's recall on it.
        Below the floor, every other check can pass while the rule silently misses real cases (criterion 11).</Caption1></span>
      {editing && <CategoryDialog category={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  );
};

const CategoryDialog: React.FC<{ category?: Category; onClose: () => void }> = ({ category, onClose }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [c, setC] = React.useState<Category>(category ?? { id: `cat-${state.categories.length + 1}`, name: "", enabled: false, guidance: "", volume30d: 0 });
  const [touched, setTouched] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const edit = (p: Partial<Category>) => { setC({ ...c, ...p }); setTouched(true); };
  const taken = !category && state.categories.some((x) => x.name.toLowerCase() === c.name.trim().toLowerCase());
  const rules = category ? state.policies.filter((p) => p.versions.some((v) => v.clauses?.some((cl) => cl.where.some((w) => w.includes(category.name))))) : [];
  const close = () => (touched ? setConfirming(true) : onClose());
  return (
    <>
      <WizardDialog title={category ? `Category — ${category.name}` : "New category"} size="form" onClose={close}>
        <FormBody>
          <Field label="Name" required validationMessage={taken ? "That category exists." : undefined}
            hint={rules.length ? `Read by ${rules.map((p) => p.shortName).join(", ")} — renaming it changes what those rules match.` : "The label the classifier chooses."}>
            <Input value={c.name} disabled={rules.length > 0} onChange={(_e, d) => edit({ name: d.value })} />
          </Field>
          <Field label="Guidance" hint="Told to the classifier next to the name — what belongs here and what doesn't.">
            <Textarea value={c.guidance} rows={4} onChange={(_e, d) => edit({ guidance: d.value })} />
          </Field>
          <Switch checked={c.enabled} label={c.enabled ? "On — the classifier can choose it" : "Off — invisible to the classifier"} onChange={(_e, d) => edit({ enabled: d.checked })} />
          <Caption1 className={s.muted}>{category ? "Changes are live on the next classification — no deployment." : "Saved off unless you turn it on: an off category is invisible to the classifier (the 29 Sep trap was the opposite — rows nobody turned on)."}</Caption1>
        </FormBody>
        <WizardFooter start={<Button appearance="secondary" onClick={close}>Cancel</Button>}
          end={<Button appearance="primary" disabled={!c.name.trim() || taken} onClick={() => { dispatch({ type: "category-save", category: { ...c, name: c.name.trim() }, isNew: !category }); onClose(); }}>Save</Button>} />
        {confirming && <DiscardDialog title="Discard your changes?" body="Nothing has been saved." keepLabel="Keep editing" discardLabel="Discard" onKeep={() => setConfirming(false)} onDiscard={onClose} />}
      </WizardDialog>
    </>
  );
};

// ── Actions (read-only) ──────────────────────────────────────────────────────────────

const Actions: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  const usedBy = (a: string) => state.policies.filter((p) => (p.versions[p.versions.length - 1].plan ?? PLANS[p.code])?.actions.includes(a)).map((p) => p.shortName);
  const rows = [...LANE_ACTIONS.Decide, ...LANE_ACTIONS.Do];
  return (
    <>
      <Title3 as="h2">Actions</Title3>
      <Caption1 className={s.muted}>What a rule can offer. Each is a row with a Binding on the dispatch spine that already ships — the gate decides whether it needs
        confirmation. Read-only here: writing new actions is the Action Engine (R2). A rule chooses from this list in the rule editor.</Caption1>
      <Table aria-label="Actions" className={s.table} size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Action</TableHeaderCell><TableHeaderCell>Lane</TableHeaderCell><TableHeaderCell>Gate</TableHeaderCell>
            <TableHeaderCell>Recorded as</TableHeaderCell><TableHeaderCell>Can't combine with</TableHeaderCell><TableHeaderCell>Offered by</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((id) => {
            const a = ACTIONS[id];
            const ex = rows.filter((b) => b !== id && excludes(id, b)).map((b) => ACTIONS[b].label);
            return (
              <TableRow key={id}>
                <TableCell className={s.cell}><Text weight="semibold" size={200}>{a.label}</Text><Caption1 className={s.muted} block>{a.summary.replace(/\{\w+\}/g, "…")}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{LANE_ACTIONS.Do.includes(id) ? "Do" : "Decide"}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{a.gate}</Caption1></TableCell>
                <TableCell className={s.cell}><Badge appearance="outline" color="informative">{a.recordClass ?? "Judgement"}</Badge></TableCell>
                <TableCell className={s.cell}><Caption1>{ex.join(", ") || "—"}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{usedBy(id).join(", ") || "—"}</Caption1></TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      <div className={s.grid}>
        <section className={s.card} aria-label="Next steps">
          <SectionLabel>Next steps — follow-on work, not gated</SectionLabel>
          <ul className={s.list}>{Object.values(FOLLOW_ONS).map((f) => <li key={f.id}><Text size={200}><strong>{f.label}</strong> — {f.description}</Text></li>)}</ul>
          <Caption1 className={s.muted}>The shared FollowOnGrid cards. Any Next step makes the record a Judgement.</Caption1>
        </section>
        <section className={s.card} aria-label="Dismiss reasons">
          <SectionLabel>Dismiss reasons</SectionLabel>
          <div className={s.kv}>
            <Caption1 className={s.muted}>Decide lane</Caption1><Text size={200}>{DISMISS_REASONS.join(" · ")}</Text>
            <Caption1 className={s.muted}>Do lane</Caption1><Text size={200}>{DISMISS_WORK_REASONS.join(" · ")}</Text>
            <Caption1 className={s.muted}>Email Review</Caption1><Text size={200}>{NOT_MATTER_REASONS.join(" · ")}</Text>
          </div>
          <Caption1 className={s.muted}>Fixed lists, so dismissals cluster: the same reason many times is a missing fact, not a bad rule.</Caption1>
        </section>
      </div>
    </>
  );
};

// ── Suppression ──────────────────────────────────────────────────────────────────────

const Suppression: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const rows = state.suppressions;
  const name = (code: string) => state.policies.find((p) => p.code === code)?.shortName ?? code;
  return (
    <>
      <Title3 as="h2">Suppression</Title3>
      <Caption1 className={s.muted}>Three dismissals of one rule on one matter stop it raising there for 30 days, then it may fire again — a permanent mute looks
        exactly like a broken rule. Items that clear on their own never count, and nor do rules set not to count (Email Review).</Caption1>
      <Table aria-label="Suppressions" className={s.table} size="small">
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Matter</TableHeaderCell><TableHeaderCell>Rule</TableHeaderCell><TableHeaderCell>Dismissals</TableHeaderCell>
            <TableHeaderCell>Until</TableHeaderCell><TableHeaderCell>Would it fire today?</TableHeaderCell><TableHeaderCell />
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((x) => {
            const m = state.matters.find((mm) => mm.id === x.matterId)!;
            return (
              <TableRow key={x.matterId + x.policyCode}>
                <TableCell className={s.cell}><Text size={200} weight="semibold">{m.name}</Text></TableCell>
                <TableCell className={s.cell}><Caption1>{name(x.policyCode)}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{x.dismissals} — {[...new Set(x.reasons)].join(", ")}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{x.until ? fmtDate(x.until, true) : "—"}{x.permanent ? "" : " (quiet window)"}</Caption1></TableCell>
                <TableCell className={s.cell}><Caption1>{x.wouldFireNow ?? "—"}</Caption1></TableCell>
                <TableCell className={s.cell}>{x.permanent && <Button size="small" onClick={() => dispatch({ type: "lift-suppression", matterId: x.matterId, policyCode: x.policyCode })}>Lift</Button>}</TableCell>
              </TableRow>
            );
          })}
          {rows.length === 0 && <TableRow><TableCell colSpan={6}><Caption1 className={s.muted}>Nothing is suppressed.</Caption1></TableCell></TableRow>}
        </TableBody>
      </Table>
      {rows.some((x) => new Set(x.reasons).size === 1 && x.reasons.length >= 3) && (
        <span className={s.hint}><LightbulbRegular aria-hidden /><Caption1>The same reason every time usually means a missing fact, not a bad rule — offline approvals aren't
          recorded anywhere a rule can read. Lifting raises the item again and writes a Decision Record.</Caption1></span>
      )}
    </>
  );
};

// ── Health ───────────────────────────────────────────────────────────────────────────

const BANDS = [
  { band: "0.70 – 0.79", acted: 1, dismissed: 3 },
  { band: "0.80 – 0.89", acted: 6, dismissed: 1 },
  { band: "0.90 and up", acted: 9, dismissed: 0 },
];

const Health: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  const live = state.policies.filter((p) => p.status !== "Retired" && p.status !== "Dormant");
  const reasons = state.decisions.filter((d) => d.reason).reduce<Record<string, { n: number; rule: string }>>((acc, d) => {
    const key = `${d.reason!.split(" — ")[0]}|${d.policyCode}`;
    acc[key] = { n: (acc[key]?.n ?? 0) + 1, rule: state.policies.find((p) => p.code === d.policyCode)?.shortName ?? d.policyCode };
    return acc;
  }, {});
  return (
    <>
      <Title3 as="h2">Health</Title3>
      <div className={s.grid}>
        <section className={s.card} aria-label="Evaluation">
          <SectionLabel>Evaluation</SectionLabel>
          <div className={s.kv}>
            <Caption1 className={s.muted}>Nightly run</Caption1><Text size={200}>{state.run.id} · {fmtDate(state.run.at)} {fmtTime(state.run.at)} · {LAST_RUN.matters} matters · {live.filter((p) => p.enabled).length} rules · 1.4 s</Text>
            <Caption1 className={s.muted}>On classification</Caption1><Text size={200}>Last 09:08 today — Decide-lane rules, that matter only</Text>
            <Caption1 className={s.muted}>On budget revision</Caption1><Text size={200}>Last 24 Sep — clears “Change without budget revision” at once</Text>
            <Caption1 className={s.muted}>On filing (proposed)</Caption1><Text size={200} className={s.warn}>Not a trigger yet — an email classified before it's filed waits for the nightly run</Text>
          </div>
        </section>
        <section className={s.card} aria-label="Classifier">
          <SectionLabel>Classifier recall — the rule's weakest input</SectionLabel>
          {state.categories.filter((c) => c.recall).map((c) => (
            <div key={c.id} className={s.rateRow}>
              <Text size={200}>{c.name}</Text>
              <ProgressBar value={c.recall!.value} max={1} thickness="large" color={c.recall!.value >= 0.8 ? "success" : "warning"} aria-label={`${c.name} recall`} />
              <Caption1 className={c.recall!.value >= 0.8 ? s.ok : s.warn}>{Math.round(c.recall!.value * 100)}% · {c.recall!.labelled} labelled</Caption1>
            </div>
          ))}
          <Caption1 className={s.muted}>Floor: 80% on at least 50 labelled items. Below it, the project doesn't exit (D-10).</Caption1>
        </section>
      </div>
      <section className={s.card} aria-label="Action rate">
        <SectionLabel>Action rate — acted ÷ decided, version in force, 90 days</SectionLabel>
        {live.filter((p) => p.acted + p.dismissed > 0).map((p) => {
          const r = actionRate(p);
          return (
            <div key={p.code} className={s.rateRow}>
              <Text size={200}>{p.shortName}</Text>
              <ProgressBar value={r.rate ?? 0} max={1} thickness="large" color={r.noisy ? "warning" : "brand"} aria-label={`Action rate ${p.shortName}`} />
              <Caption1 className={r.noisy ? s.warn : undefined}>{r.rate === null ? "—" : `${Math.round(r.rate * 100)}%`} · {r.decided}{r.noisy ? " · noisy" : ""}</Caption1>
            </div>
          );
        })}
        <Caption1 className={s.muted}>Below half, a rule is generating noise: re-threshold it or retire it. Do-lane rules count how items closed, so routine completions count as acted.</Caption1>
      </section>
      <div className={s.grid}>
        <section className={s.card} aria-label="Calibration">
          <SectionLabel>Confidence calibration — Change without budget revision</SectionLabel>
          <Table size="small" aria-label="Calibration bands">
            <TableHeader><TableRow><TableHeaderCell>Classification confidence</TableHeaderCell><TableHeaderCell>Acted</TableHeaderCell><TableHeaderCell>Dismissed</TableHeaderCell></TableRow></TableHeader>
            <TableBody>{BANDS.map((b) => <TableRow key={b.band}><TableCell>{b.band}</TableCell><TableCell>{b.acted}</TableCell><TableCell>{b.dismissed}</TableCell></TableRow>)}</TableBody>
          </Table>
          <Caption1>Set at 0.80. The record supports it: below 0.80, three of four were dismissed.</Caption1>
          <Caption1 className={s.muted}>Thresholds come from what people decided, not from a guess (criterion 5).</Caption1>
        </section>
        <section className={s.card} aria-label="Dismissal reasons">
          <SectionLabel>Dismissal reasons, clustered</SectionLabel>
          <ul className={s.list}>
            {Object.entries(reasons).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => (
              <li key={k}><Text size={200}><strong>{k.split("|")[0]}</strong> × {v.n} — {v.rule}</Text></li>
            ))}
          </ul>
          <Caption1 className={s.muted}>The same reason, again and again, on one rule is a fact the rule can't read yet.</Caption1>
        </section>
      </div>
      <section className={s.card} aria-label="Sources">
        <SectionLabel>Sources — an absence is only as true as its source is fresh</SectionLabel>
        {SOURCES.map((x) => (
          <div key={x.id} className={s.rateRow}>
            <Text size={200}>{x.name}</Text>
            <Caption1>{x.holds} · {x.mode}</Caption1>
            <Caption1 className={x.freshness === "fresh" ? s.ok : s.warn}>{x.freshness === "unbound" ? "not connected" : `${x.freshness} · ${relative(x.lastSync, state.clock)}`}</Caption1>
          </div>
        ))}
      </section>
    </>
  );
};

// ── Access & audit ───────────────────────────────────────────────────────────────────

const ROLES = [
  { role: "Spaarke Console User", who: "Everyone who works the list", can: "Decide and do work items, review email, read rules and the Decision Record. Writes Decision Records — never edits one." },
  { role: "Spaarke Ontology Administrator", who: "Legal-ops admins who write rules", can: "Write, test, version, enable and retire rules; manage categories; lift suppression. Can't edit or delete a Decision Record or a saved rule version — append-only holds for admins too." },
  { role: "Spaarke Ontology Service", who: "The evaluator (an application identity, not a person)", can: "The only role that creates work items. Owns them by the matter's business unit, so people see only what they could already open." },
];

const Access: React.FC = () => {
  const s = useStyles();
  const { state } = useConsole();
  return (
    <>
      <Title3 as="h2">Access & audit</Title3>
      <Table aria-label="Roles" className={s.table} size="small">
        <TableHeader><TableRow><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell>Held by</TableHeaderCell><TableHeaderCell>Can</TableHeaderCell></TableRow></TableHeader>
        <TableBody>
          {ROLES.map((r) => (
            <TableRow key={r.role}>
              <TableCell className={s.cell}><Text weight="semibold" size={200}>{r.role}</Text></TableCell>
              <TableCell className={s.cell}><Caption1>{r.who}</Caption1></TableCell>
              <TableCell className={s.cell}><Caption1>{r.can}</Caption1></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <span className={s.hint}><PeopleTeamRegular aria-hidden /><Caption1>You ({ME.name}) hold Console User and Ontology Administrator. They are separate roles so the append-only
        guarantee is checked in one place — privileges add up across roles, and there is no “deny”.</Caption1></span>
      <section className={s.card} aria-label="Audit">
        <SectionLabel>Admin changes — audited, not Decision Records</SectionLabel>
        <ul className={s.list}>
          {state.audit.map((a) => <li key={a.at + a.what}><Caption1>{fmtDate(a.at)} {fmtTime(a.at)} · <strong>{a.who}</strong> · {a.what} — {a.ref}</Caption1></li>)}
        </ul>
      </section>
    </>
  );
};
