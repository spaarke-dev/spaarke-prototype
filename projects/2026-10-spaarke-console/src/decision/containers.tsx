// The gate containers. Same GateBody in each; what differs is how much of the Console
// stays visible while you decide, and how heavy the moment of commitment feels.
import * as React from "react";
import {
  Badge, Button, Caption1, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle,
  MessageBar, MessageBarBody, Text, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  DismissRegular, ShieldCheckmarkRegular, SparkleRegular, TrayItemAddRegular,
} from "@fluentui/react-icons";
import { ACTIONS } from "../model/mockData";
import { matterById, useConsole } from "../model/store";
import type { StagedDecision } from "../model/types";
import { GateBody, GateFooter, useGate } from "./Gate";
import { useDecide } from "./useDecide";

const useStyles = makeStyles({
  surface: { maxWidth: "min(1040px, 94vw)", width: "100%" },
  content: { maxHeight: "68vh", overflowY: "auto", paddingRight: tokens.spacingHorizontalS },
  titleRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  muted: { color: tokens.colorNeutralForeground3, fontWeight: tokens.fontWeightRegular },
  actions: { width: "100%" },
  panel: { display: "flex", flexDirection: "column", height: "100%", minHeight: 0 },
  panelHead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.borderBottom("1px", "solid", tokens.colorNeutralStroke2), minHeight: "44px", boxSizing: "border-box" },
  panelBody: { flex: 1, minHeight: 0, overflowY: "auto", ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM) },
  panelFoot: { ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM),
    ...shorthands.borderTop("1px", "solid", tokens.colorNeutralStroke2) },
  spacer: { flex: 1 },
  inline: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS,
    ...shorthands.border("1px", "solid", tokens.colorBrandStroke1), borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2, ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalM) },
  inlineHead: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  tray: { position: "sticky", bottom: 0, zIndex: 1, display: "flex", alignItems: "center", gap: tokens.spacingHorizontalM,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalL),
    backgroundColor: tokens.colorNeutralBackground1, ...shorthands.borderTop("1px", "solid", tokens.colorBrandStroke1),
    boxShadow: tokens.shadow8 },
  review: { display: "grid", gridTemplateColumns: "240px minmax(0, 1fr)", gap: tokens.spacingHorizontalL, minHeight: "52vh" },
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS, ...shorthands.borderRight("1px", "solid", tokens.colorNeutralStroke2), paddingRight: tokens.spacingHorizontalM },
  item: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "2px", textAlign: "left", width: "100%",
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalS), borderRadius: tokens.borderRadiusMedium,
    ...shorthands.border("1px", "solid", "transparent"), backgroundColor: "transparent", cursor: "pointer", color: tokens.colorNeutralForeground1,
    ":hover": { backgroundColor: tokens.colorNeutralBackground1Hover } },
  itemOn: { backgroundColor: tokens.colorNeutralBackground1Selected, ...shorthands.border("1px", "solid", tokens.colorBrandStroke1) },
  reviewMain: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, minWidth: 0 },
});

/** Hosts the dialog container. Mounted once in the shell. */
export const DecisionDialog: React.FC = () => {
  const { state } = useConsole();
  const a = state.active;
  if (!a || a.container !== "dialog") return null;
  return <DialogInner key={`${a.flagId}:${a.actionId}`} />;
};

const DialogInner: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const { commit } = useDecide();
  const a = state.active!;
  const [also, setAlso] = React.useState<string[]>([]);
  const g = useGate(a.flagId, a.actionId, a.values, also);
  const close = () => dispatch({ type: "close-decision" });
  return (
    <Dialog open modalType={g.action.risk === "internal" ? "modal" : "alert"} onOpenChange={(_e, d) => { if (!d.open) close(); }}>
      <DialogSurface className={s.surface} aria-label={`Decide: ${g.action.label}`}>
        <DialogBody>
          <DialogTitle action={<Button appearance="subtle" icon={<DismissRegular />} aria-label="Close — nothing recorded" onClick={close} />}>
            <span className={s.titleRow}>
              {g.action.label}
              <Text size={300} className={s.muted}>Matter {g.matter.number} · {g.matter.name} · {g.flag.id}</Text>
            </span>
          </DialogTitle>
          <DialogContent className={s.content}>
            <GateBody g={g} values={a.values} onValues={(v) => dispatch({ type: "update-active", values: v })} also={also} setAlso={setAlso} variant="wide" />
          </DialogContent>
          <DialogActions fluid className={s.actions}>
            <div style={{ width: "100%" }}>
              <GateFooter g={g} onCancel={close} onConfirm={() => commit(a.flagId, a.actionId, a.values, also)} />
            </div>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

/** Side-panel container: takes over the Context pane while deciding. */
export const DecisionPanel: React.FC = () => {
  const { state } = useConsole();
  const a = state.active!;
  return <PanelInner key={`${a.flagId}:${a.actionId}`} />;
};

const PanelInner: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const { commit } = useDecide();
  const a = state.active!;
  const [also, setAlso] = React.useState<string[]>([]);
  const g = useGate(a.flagId, a.actionId, a.values, also);
  const close = () => dispatch({ type: "close-decision" });
  return (
    <div className={s.panel} role="region" aria-label={`Decide: ${g.action.label}`}>
      <div className={s.panelHead}>
        <ShieldCheckmarkRegular aria-hidden />
        <Text weight="semibold">Decide · {g.action.label}</Text>
        <div className={s.spacer} />
        <Button appearance="subtle" icon={<DismissRegular />} aria-label="Close — nothing recorded" onClick={close} />
      </div>
      <div className={s.panelBody}>
        <GateBody g={g} values={a.values} onValues={(v) => dispatch({ type: "update-active", values: v })} also={also} setAlso={setAlso} variant="narrow" />
      </div>
      <div className={s.panelFoot}>
        <GateFooter g={g} cancelLabel="Close" onCancel={close} onConfirm={() => commit(a.flagId, a.actionId, a.values, also)} />
      </div>
    </div>
  );
};

/** Inline container: the row grows the gate in place. */
export const InlineDecision: React.FC<{ flagId: string }> = ({ flagId }) => {
  const { state } = useConsole();
  const a = state.active;
  if (!a || a.container !== "inline" || a.flagId !== flagId) return null;
  return <InlineInner key={a.actionId} />;
};

const InlineInner: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const { commit } = useDecide();
  const a = state.active!;
  const [also, setAlso] = React.useState<string[]>([]);
  const g = useGate(a.flagId, a.actionId, a.values, also);
  const close = () => dispatch({ type: "close-decision" });
  return (
    <div className={s.inline} role="region" aria-label={`Decide: ${g.action.label}`}>
      <div className={s.inlineHead}>
        <ShieldCheckmarkRegular aria-hidden />
        <Text weight="semibold">{g.statement}</Text>
        <Caption1 className={s.muted}>{g.action.gate}</Caption1>
      </div>
      <GateBody g={g} values={a.values} onValues={(v) => dispatch({ type: "update-active", values: v })} also={also} setAlso={setAlso} variant="compact" />
      <GateFooter g={g} cancelLabel="Cancel" onCancel={close} onConfirm={() => commit(a.flagId, a.actionId, a.values, also)} />
    </div>
  );
};

// ── Stage & commit ───────────────────────────────────────────────────────────────────

export const StagedTray: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  if (!state.staged.length) return null;
  const byAssistant = state.staged.filter((x) => x.stagedBy === "Assistant").length;
  return (
    <div className={s.tray} role="region" aria-label="Staged decisions">
      <TrayItemAddRegular aria-hidden />
      <div>
        <Text weight="semibold" block>{state.staged.length} staged {state.staged.length === 1 ? "decision" : "decisions"} — nothing has happened yet</Text>
        <Caption1 className={s.muted}>
          {byAssistant ? `${byAssistant} prepared by the Assistant. ` : ""}Each one is confirmed on its own and writes its own record.
        </Caption1>
      </div>
      <div className={s.spacer} />
      <Button appearance="primary" onClick={() => dispatch({ type: "set", patch: { reviewOpen: true } })}>Review & commit</Button>
    </div>
  );
};

export const StagedReview: React.FC = () => {
  const { state, dispatch } = useConsole();
  if (!state.reviewOpen || state.staged.length === 0) return null;
  return (
    <Dialog open modalType="modal" onOpenChange={(_e, d) => { if (!d.open) dispatch({ type: "set", patch: { reviewOpen: false } }); }}>
      <ReviewInner />
    </Dialog>
  );
};

const ReviewInner: React.FC = () => {
  const s = useStyles();
  const { state, dispatch } = useConsole();
  const [sel, setSel] = React.useState(state.staged[0].key);
  const current = state.staged.find((x) => x.key === sel) ?? state.staged[0];
  const listRef = React.useRef<HTMLDivElement>(null);
  const count = React.useRef(state.staged.length);
  React.useEffect(() => { if (!state.staged.some((x) => x.key === sel)) setSel(state.staged[0]?.key); }, [state.staged, sel]);
  // When an item is confirmed or rejected it leaves the list; keep keyboard focus inside the dialog.
  React.useEffect(() => {
    if (state.staged.length < count.current) listRef.current?.querySelector<HTMLElement>("[aria-selected=true]")?.focus();
    count.current = state.staged.length;
  }, [state.staged.length, current.key]);
  const close = () => dispatch({ type: "set", patch: { reviewOpen: false } });
  return (
    <DialogSurface className={s.surface} aria-label="Review staged decisions">
      <DialogBody>
        <DialogTitle action={<Button appearance="subtle" icon={<DismissRegular />} aria-label="Close" onClick={close} />}>
          Review staged decisions
        </DialogTitle>
        <DialogContent className={s.content}>
          <MessageBar intent="info" layout="multiline" style={{ marginBottom: tokens.spacingVerticalM }}>
            <MessageBarBody>
              Nothing below has happened yet. Each confirmation is its own gate decision and its own Decision Record —
              there is deliberately no “confirm all”.
            </MessageBarBody>
          </MessageBar>
          <div className={s.review}>
            <div className={s.list} role="listbox" aria-label="Staged decisions" ref={listRef}>
              {state.staged.map((x, i) => <StagedListItem key={x.key} x={x} i={i} on={x.key === current.key} onSelect={() => setSel(x.key)} />)}
            </div>
            <div className={s.reviewMain}>
              <ReviewItem key={current.key} x={current} />
            </div>
          </div>
        </DialogContent>
      </DialogBody>
    </DialogSurface>
  );
};

const StagedListItem: React.FC<{ x: StagedDecision; i: number; on: boolean; onSelect: () => void }> = ({ x, i, on, onSelect }) => {
  const s = useStyles();
  const { state } = useConsole();
  const flag = state.flags.find((f) => f.id === x.flagId)!;
  const m = matterById(state, flag.matterId);
  return (
    <button type="button" role="option" aria-selected={on} className={mergeClasses(s.item, on && s.itemOn)} onClick={onSelect}>
      <Caption1 className={s.muted}>{i + 1} of {state.staged.length}</Caption1>
      <Text weight="semibold" size={200}>{ACTIONS[x.actionId].label}</Text>
      <Caption1>Matter {m.number} · {m.name}</Caption1>
      {x.stagedBy === "Assistant" && <Badge size="small" appearance="tint" color="brand" icon={<SparkleRegular />}>Prepared by Assistant</Badge>}
    </button>
  );
};

const ReviewItem: React.FC<{ x: StagedDecision }> = ({ x }) => {
  const { dispatch } = useConsole();
  const { commit, reject } = useDecide();
  const [also, setAlso] = React.useState<string[]>([]);
  const g = useGate(x.flagId, x.actionId, x.values, also);
  return (
    <>
      <GateBody g={g} values={x.values} onValues={(v) => dispatch({ type: "update-staged", key: x.key, values: v })} also={also} setAlso={setAlso} variant="narrow" />
      <GateFooter g={g} cancelLabel="Later"
        onCancel={() => dispatch({ type: "set", patch: { reviewOpen: false } })}
        onRemove={() => dispatch({ type: "unstage", key: x.key })}
        onReject={(reason) => reject(x.flagId, x.actionId, reason, x.key)}
        onConfirm={() => commit(x.flagId, x.actionId, x.values, also, x.key)} />
    </>
  );
};
