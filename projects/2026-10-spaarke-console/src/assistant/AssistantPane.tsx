import * as React from "react";
import {
  Button, Caption1, Link, Spinner, Text, Textarea, makeStyles, shorthands, tokens,
} from "@fluentui/react-components";
import {
  CheckmarkCircleRegular, DismissCircleRegular, PanelLeftContractRegular, SendRegular, ShieldCheckmarkRegular,
  SparkleRegular, SubtractCircleRegular, TrayItemAddRegular,
} from "@fluentui/react-icons";
import { ACTIONS } from "../model/mockData";
import { useConsole } from "../model/store";
import { DecisionEntry } from "../ui/DecisionEntry";
import { useDecide } from "../decision/useDecide";
import { respond, suggestions, type Block } from "./script";

interface Msg { id: number; role: "user" | "assistant"; blocks: Block[] }

const useStyles = makeStyles({
  pane: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 },
  head: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, minHeight: "44px",
    ...shorthands.padding(0, tokens.spacingHorizontalS, 0, tokens.spacingHorizontalM), ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2) },
  spacer: { flex: 1 },
  log: { flex: 1, minHeight: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM) },
  trust: { display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM), borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2, color: tokens.colorNeutralForeground2 },
  user: { alignSelf: "flex-end", maxWidth: "88%", ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    borderRadius: tokens.borderRadiusLarge, backgroundColor: tokens.colorBrandBackground2, color: tokens.colorNeutralForeground1 },
  bot: { display: "grid", gridTemplateColumns: "20px minmax(0, 1fr)", gap: tokens.spacingHorizontalS },
  botIcon: { color: tokens.colorBrandForeground1, paddingTop: "2px" },
  blocks: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, minWidth: 0 },
  cites: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  trace: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalS),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium },
  line: { display: "grid", gridTemplateColumns: "18px minmax(0, 1fr)", gap: tokens.spacingHorizontalXS, alignItems: "start" },
  ok: { color: tokens.colorStatusSuccessForeground1 },
  bad: { color: tokens.colorStatusDangerForeground1 },
  na: { color: tokens.colorNeutralForeground3 },
  muted: { color: tokens.colorNeutralForeground3 },
  prop: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, ...shorthands.padding(tokens.spacingVerticalXS, tokens.spacingHorizontalS),
    ...shorthands.border("1px", "solid", tokens.colorNeutralStroke2), borderRadius: tokens.borderRadiusMedium },
  propText: { display: "flex", flexDirection: "column", minWidth: 0, flex: 1 },
  foot: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM, tokens.spacingVerticalM),
    ...shorthands.borderTop("1px", "solid", tokens.colorNeutralStroke2) },
  chips: { display: "flex", gap: tokens.spacingHorizontalXS, flexWrap: "wrap" },
  composer: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: tokens.spacingHorizontalS, alignItems: "end" },
});

const Proposal: React.FC<{ flagId: string; actionId: string; note: string }> = ({ flagId, actionId, note }) => {
  const s = useStyles();
  const { state } = useConsole();
  const { start } = useDecide();
  const flag = state.flags.find((f) => f.id === flagId);
  const open = flag?.status === "Open";
  const staged = state.staged.some((x) => x.flagId === flagId && x.actionId === actionId);
  const stage = state.surface === "stage";
  return (
    <div className={s.prop}>
      <div className={s.propText}>
        <Text size={200} weight="semibold">{ACTIONS[actionId].label}</Text>
        <Caption1 className={s.muted}>{note}</Caption1>
      </div>
      {!open ? <Caption1 className={s.muted}>closed</Caption1>
        : staged ? <Caption1 className={s.muted}>staged</Caption1>
        : (
          <Button size="small" appearance={stage ? "secondary" : "primary"} icon={stage ? <TrayItemAddRegular /> : undefined}
            onClick={() => start(flagId, actionId, {}, "Assistant")}>
            {state.layout === "v2" ? "Review" : stage ? "Stage" : "Review in gate"}
          </Button>
        )}
    </div>
  );
};

const Blocks: React.FC<{ blocks: Block[] }> = ({ blocks }) => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const { start } = useDecide();
  return (
    <div className={s.blocks}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "text": return <Text key={i} size={300}>{b.text}</Text>;
          case "note": return <Caption1 key={i} className={s.muted}>{b.text}</Caption1>;
          case "cites": return (
            <div key={i} className={s.cites}>
              {b.items.map((c) => (
                <Link key={c.label} onClick={() => dispatch({ type: "select-matter", matterId: c.matterId, tab: c.tab, highlight: c.highlight })}>{c.label} ›</Link>
              ))}
            </div>
          );
          case "trace": return (
            <div key={i} className={s.trace}>
              <Caption1><strong>{b.title}</strong></Caption1>
              {b.lines.map((l, j) => (
                <div key={j} className={s.line}>
                  {l.ok === true ? <CheckmarkCircleRegular className={s.ok} aria-label="held" /> : l.ok === false ? <DismissCircleRegular className={s.bad} aria-label="failed" /> : <SubtractCircleRegular className={s.na} aria-label="not applicable" />}
                  <Caption1>{l.text}</Caption1>
                </div>
              ))}
              {b.foot && <Caption1 className={s.muted}>{b.foot}</Caption1>}
            </div>
          );
          case "proposals": {
            const openItems = b.items.filter((p) => state.flags.find((f) => f.id === p.flagId)?.status === "Open" && !state.staged.some((x) => x.flagId === p.flagId));
            return (
              <div key={i} className={s.blocks}>
                {b.items.map((p) => <Proposal key={p.flagId} {...p} />)}
                {b.stageAll && state.surface === "stage" && openItems.length > 1 && (
                  <div>
                    <Button size="small" appearance="primary" icon={<TrayItemAddRegular />}
                      onClick={() => openItems.forEach((p) => start(p.flagId, p.actionId, {}, "Assistant"))}>
                      Stage all {openItems.length}
                    </Button>
                  </div>
                )}
              </div>
            );
          }
          case "records": return (
            <div key={i} className={s.blocks}>
              {b.ids.map((id) => { const d = state.decisions.find((x) => x.id === id); return d ? <DecisionEntry key={id} record={d} compact /> : null; })}
            </div>
          );
        }
      })}
    </div>
  );
};

export const AssistantPane: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [msgs, setMsgs] = React.useState<Msg[]>([]);
  const [draft, setDraft] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const logRef = React.useRef<HTMLDivElement>(null);
  const stateRef = React.useRef(state);
  stateRef.current = state;
  const seq = React.useRef(1);

  const ask = React.useCallback((text: string) => {
    const q = text.trim();
    if (!q) return;
    setMsgs((m) => [...m, { id: seq.current++, role: "user", blocks: [{ kind: "text", text: q }] }]);
    setBusy(true);
    window.setTimeout(() => {
      setMsgs((m) => [...m, { id: seq.current++, role: "assistant", blocks: respond(q, stateRef.current) }]);
      setBusy(false);
    }, 450);
  }, []);

  const lastAsk = React.useRef(0);
  React.useEffect(() => {
    if (state.ask && state.ask.n !== lastAsk.current) { lastAsk.current = state.ask.n; ask(state.ask.text); }
  }, [state.ask, ask]);

  React.useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);

  const send = () => { ask(draft); setDraft(""); };

  return (
    <div className={s.pane} role="complementary" aria-label="Assistant">
      <div className={s.head}>
        <SparkleRegular aria-hidden />
        <Text weight="semibold">Assistant</Text>
        <div className={s.spacer} />
        <Button appearance="subtle" icon={<PanelLeftContractRegular />} aria-label="Collapse assistant pane"
          onClick={() => dispatch({ type: "set", patch: { assistantCollapsed: true } })} />
      </div>
      <div className={s.log} ref={logRef} aria-live="polite">
        <div className={s.trust}>
          <ShieldCheckmarkRegular aria-hidden />
          <Caption1>
            I explain and draft. Your rules decide what's on the list; you decide what happens.
          </Caption1>
        </div>
        {msgs.map((m) => m.role === "user"
          ? <div key={m.id} className={s.user}><Text size={300}>{(m.blocks[0] as { text: string }).text}</Text></div>
          : (
            <div key={m.id} className={s.bot}>
              <SparkleRegular className={s.botIcon} aria-hidden />
              <Blocks blocks={m.blocks} />
            </div>
          ))}
        {busy && <div className={s.bot}><SparkleRegular className={s.botIcon} aria-hidden /><Spinner size="tiny" label="Reading the record…" labelPosition="after" /></div>}
      </div>
      <div className={s.foot}>
        <div className={s.chips} aria-label="Suggested questions">
          {suggestions(state).map((q) => (
            <Button key={q} size="small" shape="circular" appearance="outline" onClick={() => ask(q)}>{q}</Button>
          ))}
        </div>
        <div className={s.composer}>
          <Textarea value={draft} resize="none" rows={2} placeholder="Ask about a flag, a matter or a decision…" aria-label="Ask the Assistant"
            onChange={(_e, d) => setDraft(d.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <Button appearance="primary" icon={<SendRegular />} aria-label="Send" disabled={!draft.trim()} onClick={send} />
        </div>
      </div>
    </div>
  );
};

