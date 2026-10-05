// Wizard chrome — a visual mirror of the shared library, so every wizard here reads as the production pattern:
//
//   WizardShell (Create New Matter, every shipped wizard) — named `wizard` size (62vw × min(74vh, 760px)), 200px "Steps"
//                                                 sidebar, maximize/restore + ×, Cancel left / Skip · Back · Next right
//   SprkModal (ADR-050)                         — ‹ N of M › header nav; explicit dismiss (Escape and backdrop don't close)
//
// Not in WizardShell today, each listed in HANDOFF.md §4.1: the `nav` group, a "skipped" step state, a status-bar slot with
// a read-only footer for a decided item — and its envelope is its own Dialog rather than SprkModal's.
//
// Presentational only: the consumer decides the steps, their states and the footer. Not production code.
import * as React from "react";
import {
  Button, Dialog, DialogActions, DialogBody, DialogContent, DialogSurface, DialogTitle, Text, Tooltip, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  CheckmarkCircleRegular, ChevronLeft20Regular, ChevronRight20Regular, ContractDownLeft20Regular, Dismiss20Regular,
  ExpandUpRight20Regular, SubtractCircleRegular,
} from "@fluentui/react-icons";

export type StepState = "pending" | "active" | "done" | "skipped";
export interface FrameStep { id: string; label: string; state: StepState }
export interface BrowseNavProps { index: number; total: number; noun?: string; onNavigate: (dir: "prev" | "next") => void }

// SIZE_SPEC.wizard in SprkModal/sizes.ts; "form" ≈ FormModal's standard size, height from content.
const SIZES = { wizard: { maxWidth: "62vw", height: "min(74vh, 760px)" }, wide: { maxWidth: "80vw", height: "min(82vh, 860px)" }, form: { maxWidth: "560px", height: "auto" } };

const useStyles = makeStyles({
  // WizardShell
  surface: { width: "100%", ...shorthands.padding(0), resize: "both", overflow: "auto", display: "flex", flexDirection: "column",
    borderRadius: tokens.borderRadiusXLarge, ...shorthands.border(tokens.strokeWidthThin, "solid", tokens.colorNeutralStroke1) },
  body: { ...shorthands.padding(0), display: "flex", flexDirection: "column", gap: "0px", flex: 1, minHeight: 0, overflow: "hidden" },
  titleBar: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: tokens.spacingHorizontalM, flexShrink: 0,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalL),
    ...shorthands.borderBottom(tokens.strokeWidthThin, "solid", tokens.colorNeutralStroke2) },
  titleLeft: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, minWidth: 0 },
  titleText: { flex: "1 1 auto", minWidth: 0, color: tokens.colorNeutralForeground1, fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase400, lineHeight: tokens.lineHeightBase400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  controls: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalXXS, flexShrink: 0 },
  mainArea: { display: "flex", flex: "1 1 auto", overflow: "hidden", minHeight: 0 },
  contentArea: { flex: "1 1 auto", display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, overflowY: "auto", minWidth: 0,
    ...shorthands.padding(tokens.spacingVerticalXL, tokens.spacingHorizontalXL, tokens.spacingVerticalL), "& > *": { flexShrink: 0 } },
  footer: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: tokens.spacingHorizontalS, flexShrink: 0,
    ...shorthands.padding(tokens.spacingVerticalS, tokens.spacingHorizontalL),
    ...shorthands.borderTop(tokens.strokeWidthThin, "solid", tokens.colorNeutralStroke2), backgroundColor: tokens.colorNeutralBackground1 },
  footerEnd: { justifyContent: "flex-end" },
  footerSlot: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  // SprkModal nav group
  navGroup: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalXXS, flexShrink: 0 },
  counter: { fontVariantNumeric: "tabular-nums", color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200, whiteSpace: "nowrap" },
  // WizardStepper
  stepper: { display: "flex", flexDirection: "column", width: "200px", flexShrink: 0, boxSizing: "border-box", overflowY: "auto",
    ...shorthands.padding(tokens.spacingVerticalXL, tokens.spacingHorizontalM, tokens.spacingVerticalXL, tokens.spacingHorizontalL),
    backgroundColor: tokens.colorNeutralBackground2, ...shorthands.borderRight("1px", "solid", tokens.colorNeutralStroke2) },
  stepsLabel: { color: tokens.colorNeutralForeground3, marginBottom: tokens.spacingVerticalM, textTransform: "uppercase", letterSpacing: "0.05em" },
  stepList: { listStyleType: "none", ...shorthands.margin(0), ...shorthands.padding(0), display: "flex", flexDirection: "column" },
  stepItem: { display: "flex", flexDirection: "column", position: "relative" },
  stepRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, ...shorthands.padding(tokens.spacingVerticalS, 0) },
  stepConnector: { position: "absolute", left: "11px", top: "36px", bottom: "0px", width: "1px", backgroundColor: tokens.colorNeutralStroke2 },
  ring: { width: "22px", height: "22px", boxSizing: "border-box", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
    ...shorthands.border("2px", "solid", tokens.colorNeutralStroke1) },
  ringActive: { ...shorthands.borderColor(tokens.colorBrandForeground1) },
  activeDot: { width: "8px", height: "8px", borderRadius: "50%", backgroundColor: tokens.colorBrandForeground1 },
  iconDone: { color: tokens.colorBrandForeground1, flexShrink: 0, display: "flex" },
  iconSkipped: { color: tokens.colorNeutralForeground3, flexShrink: 0, display: "flex" },
  labelPending: { color: tokens.colorNeutralForeground3, lineHeight: "1.3" },
  labelActive: { color: tokens.colorNeutralForeground1, fontWeight: tokens.fontWeightSemibold, lineHeight: "1.3" },
  labelDone: { color: tokens.colorNeutralForeground2, lineHeight: "1.3" },
  labelBlock: { display: "flex", flexDirection: "column", minWidth: 0 },
  skippedNote: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase100, lineHeight: tokens.lineHeightBase100 },
  // DiscardDialog (ConfirmModal look)
  discardList: { ...shorthands.margin(tokens.spacingVerticalS, 0, 0), paddingLeft: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", gap: "2px" },
  discardSpacer: { flex: 1 },
  formBody: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, ...shorthands.padding(tokens.spacingVerticalL, tokens.spacingHorizontalXL), overflowY: "auto" },
});

// ── Header ───────────────────────────────────────────────────────────────────────────

/** SprkModal's browse group: ‹ N of M ›. Disabled at the ends — it doesn't wrap. */
export const BrowseNav: React.FC<BrowseNavProps & { noun?: string }> = ({ index, total, onNavigate, noun = "issue" }) => {
  const s = useStyles();
  return (
    <div className={s.navGroup} role="group" aria-label={`Browse ${noun}s`}>
      <Tooltip content={`Previous ${noun}`} relationship="label">
        <Button appearance="subtle" size="small" icon={<ChevronLeft20Regular />} disabled={index <= 0} onClick={() => onNavigate("prev")} />
      </Tooltip>
      <span className={s.counter} aria-live="polite">{total > 0 ? `${index + 1} of ${total}` : "0 of 0"}</span>
      <Tooltip content={`Next ${noun}`} relationship="label">
        <Button appearance="subtle" size="small" icon={<ChevronRight20Regular />} disabled={index >= total - 1} onClick={() => onNavigate("next")} />
      </Tooltip>
    </div>
  );
};

/** The dialog envelope + title bar. Children are the main area and the footer. Stays mounted while browsing. */
export const WizardDialog: React.FC<{
  title: string;
  nav?: BrowseNavProps;
  onClose: () => void;
  /** wizard = the named `wizard` size; wide = Email Review's two-pane landscape; form = a FormModal-size single step. */
  size?: keyof typeof SIZES;
  children: React.ReactNode;
}> = ({ title, nav, onClose, size: kind = "wizard", children }) => {
  const s = useStyles();
  const [max, setMax] = React.useState(false);
  const size = max ? { maxWidth: "100vw", height: "100vh" } : SIZES[kind];
  return (
    // Explicit dismiss (owner-confirmed, round 3): only × and the footer close it — a stray Escape can't throw away a draft.
    <Dialog open modalType="modal">
      <DialogSurface className={s.surface} style={{ maxWidth: size.maxWidth, height: size.height, minHeight: size.height === "auto" ? undefined : size.height }} aria-label={title}>
        <DialogBody className={s.body}>
          <div className={s.titleBar}>
            <div className={s.titleLeft}>
              {nav && <BrowseNav {...nav} />}
              <Text as="h1" title={title} className={s.titleText}>{title}</Text>
            </div>
            <div className={s.controls}>
              {kind !== "form" && <Button appearance="subtle" size="small" icon={max ? <ContractDownLeft20Regular /> : <ExpandUpRight20Regular />}
                aria-label={max ? "Restore dialog size" : "Maximize dialog"} onClick={() => setMax(!max)} />}
              <Button appearance="subtle" size="small" icon={<Dismiss20Regular />} aria-label="Close" onClick={onClose} />
            </div>
          </div>
          {children}
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

// ── Body ─────────────────────────────────────────────────────────────────────────────

export const WizardStepper: React.FC<{ steps: FrameStep[] }> = ({ steps }) => {
  const s = useStyles();
  return (
    <nav className={s.stepper} aria-label="Wizard steps">
      <Text size={100} weight="semibold" className={s.stepsLabel} aria-hidden>Steps</Text>
      <ol className={s.stepList} aria-label="Step list">
        {steps.map((st, i) => (
          <li key={st.id} className={s.stepItem} aria-current={st.state === "active" ? "step" : undefined}>
            <div className={s.stepRow}>
              {st.state === "done" && <span className={s.iconDone} aria-hidden><CheckmarkCircleRegular fontSize={22} /></span>}
              {st.state === "skipped" && <span className={s.iconSkipped} aria-hidden><SubtractCircleRegular fontSize={22} /></span>}
              {st.state === "active" && <span className={mergeClasses(s.ring, s.ringActive)} aria-hidden><span className={s.activeDot} /></span>}
              {st.state === "pending" && <span className={s.ring} aria-hidden />}
              <span className={s.labelBlock}>
                <Text size={200} aria-label={`${st.label}, ${st.state === "done" ? "completed" : st.state}`}
                  className={st.state === "active" ? s.labelActive : st.state === "pending" || st.state === "skipped" ? s.labelPending : s.labelDone}>
                  {st.label}
                </Text>
                {st.state === "skipped" && <span className={s.skippedNote} aria-hidden>Skipped</span>}
              </span>
            </div>
            {i < steps.length - 1 && <span className={s.stepConnector} aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
};

/** Stepper on the left; on the right an optional status bar (delta 2) and the step's content. */
export const WizardMain: React.FC<{ steps: FrameStep[]; statusBar?: React.ReactNode; children: React.ReactNode }> = ({ steps, statusBar, children }) => {
  const s = useStyles();
  return (
    <div className={s.mainArea}>
      <WizardStepper steps={steps} />
      <div className={s.contentArea}>
        {statusBar}
        {children}
      </div>
    </div>
  );
};

/** A single-step body (FormModal look): padded, scrolls. */
export const FormBody: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const s = useStyles();
  return <div className={s.formBody}>{children}</div>;
};

/**
 * "Discard unrecorded work?" — the ConfirmModal shape (Cancel-left · destructive primary right). The seam production already
 * has for this is BrowseModal.onBeforeNavigate / RecordNavigationModalShell's dirty-check (ADR-050).
 */
export const DiscardDialog: React.FC<{
  title: string; body: string; items?: string[]; keepLabel: string; discardLabel: string; onKeep: () => void; onDiscard: () => void;
}> = ({ title, body, items, keepLabel, discardLabel, onKeep, onDiscard }) => {
  const s = useStyles();
  return (
    <Dialog open modalType="alert">
      <DialogSurface aria-label={title}>
        <DialogBody>
          <DialogTitle>{title}</DialogTitle>
          <DialogContent>
            <Text>{body}</Text>
            {items && items.length > 0 && <ul className={s.discardList}>{items.map((t) => <li key={t}><Text size={200}>{t}</Text></li>)}</ul>}
          </DialogContent>
          <DialogActions fluid>
            <Button appearance="secondary" onClick={onKeep}>{keepLabel}</Button>
            <span className={s.discardSpacer} />
            <Button appearance="primary" onClick={onDiscard}>{discardLabel}</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

/** Cancel (or Close) on the left; Skip · Back · primary on the right. With no start slot, actions sit right. */
export const WizardFooter: React.FC<{ start?: React.ReactNode; end: React.ReactNode }> = ({ start, end }) => {
  const s = useStyles();
  return (
    <div className={mergeClasses(s.footer, !start && s.footerEnd)}>
      {start && <div className={s.footerSlot}>{start}</div>}
      <div className={s.footerSlot}>{end}</div>
    </div>
  );
};
