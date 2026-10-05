// The confirmation gate. One model (useGate) and one body (GateBody), hosted by several
// containers — dialog, side panel, inline, staged review — so the containers can be
// compared on equal content. The human IS the authority here (design.md decision 8):
// nothing executes until Confirm, and Confirm always writes exactly one Decision Record.
import * as React from "react";
import {
  Badge, Button, Caption1, Checkbox, Field, Input, MessageBar, MessageBarBody, Radio, RadioGroup,
  Select, Text, Textarea, makeStyles, mergeClasses, shorthands, tokens,
} from "@fluentui/react-components";
import {
  ArrowUndoRegular, CheckmarkCircleRegular, DismissCircleRegular, ShieldCheckmarkRegular, SparkleRegular,
} from "@fluentui/react-icons";
import type { ActionDef, DecisionRecord, Flag, Matter, ParamDef, Policy } from "../model/types";
import { ACTIONS, ME } from "../model/mockData";
import { defaultValues, factSnapshot, fill, isValid, plainSentence, policyOf, recordClassOf, suppressionOf } from "../model/derive";
import { addDays, fmtDate } from "../model/format";
import { matterById, nextDecisionId, nextInquiryId, useConsole } from "../model/store";
import { ClauseMark, PolicyChip, SectionLabel, TierBadge } from "../ui/bits";
import { Sentence } from "../ui/Sentence";
import { DecisionEntry } from "../ui/DecisionEntry";

export interface GateModel {
  flag: Flag;
  matter: Matter;
  action: ActionDef;
  policy: Policy;
  statement: string;
  effects: { text: string; tone?: "warning" | "info" }[];
  others: Flag[];
  valid: boolean;
  drId: string;
  isDismiss: boolean;
  draft: Record<string, string>;
  preview: DecisionRecord;
}

export function useGate(flagId: string, actionId: string, values: Record<string, string>, alsoResolves: string[]): GateModel {
  const { state } = useConsole();
  const flag = state.flags.find((f) => f.id === flagId)!;
  const matter = matterById(state, flag.matterId);
  const action = ACTIONS[actionId];
  const policy = policyOf(state.policies, flag.policyCode);
  const inquiry = flag.subject.kind === "Inquiry" ? state.inquiries.find((i) => i.id === flag.subject.id) : undefined;
  const ctx = { flag, matter, inquiry, nextInquiryId: nextInquiryId(state), values };
  const isDismiss = action.id === "dismiss" || action.id === "dismiss-work";
  const drId = nextDecisionId(state);
  const others = isDismiss ? [] : state.flags.filter((f) => f.status === "Open" && f.matterId === matter.id && f.id !== flag.id);

  const effects: GateModel["effects"] = action.effects.map((t) => ({ text: fill(t, ctx) }));
  if (isDismiss) {
    const reason = values.reason ?? "";
    if (!reason) {
      effects.push({ text: "Choose a reason to see what dismissing does to suppression." });
    } else if (reason.startsWith("Wrong matter")) {
      effects.push({ text: "Not counted toward suppression — a misresolved flag says nothing about the rule. Sent to Resolution review instead.", tone: "info" });
    } else if (!policy.countsTowardSuppression) {
      effects.push({ text: "Recorded, but this rule's dismissals don't count toward suppression.", tone: "info" });
    } else {
      const prior = suppressionOf(state.suppressions, matter.id, policy.code);
      const count = (prior?.dismissals ?? 0) + 1;
      const max = policy.suppression.maxDismissals;
      effects.push(count >= max
        ? { text: `This is dismissal ${count} of ${max}: ${policy.code} stops raising Matter ${matter.number} for ${policy.suppression.suppressDays} days, until ${fmtDate(addDays(state.clock, policy.suppression.suppressDays))}.`, tone: "warning" }
        : { text: `Opens a ${policy.suppression.windowDays}-day suppression window, until ${fmtDate(addDays(state.clock, policy.suppression.windowDays))}. Dismissal ${count} of ${max} for this matter under this rule.`, tone: "info" });
    }
    effects.push({ text: `Closes ${flag.id} as Dismissed` });
  } else {
    effects.push({ text: `Closes ${[flag.id, ...alsoResolves].join(" and ")} as Acted` });
  }
  effects.push({ text: `Writes ${drId} to the Decision Record — append-only` });

  const statement = isDismiss ? `Dismiss ${flag.id} on Matter ${matter.number}` : fill(action.verbPhrase, ctx);
  const preview: DecisionRecord = {
    id: drId, at: state.clock, matterId: matter.id, flagIds: isDismiss ? [flag.id] : [flag.id, ...alsoResolves],
    kind: isDismiss ? "Dismissed" : "Authorized", recordClass: recordClassOf(isDismiss ? [] : [action.id], 0), proposed: isDismiss ? "Dismiss flag" : statement,
    because: plainSentence(flag), policyCode: flag.policyCode, policyVersion: flag.policyVersion,
    gate: action.gate, decidedBy: ME.name, role: ME.role,
    outcome: "Written when you confirm", reason: isDismiss && values.reason ? values.reason + (values.note ? ` — ${values.note}` : "") : undefined,
    actionRef: isDismiss ? null : action.id,
    factSnapshot: factSnapshot(flag),
  };
  return {
    flag, matter, action, policy, statement, effects, others, drId, isDismiss, preview,
    valid: isValid(action, values), draft: defaultValues(action, flag, matter),
  };
}

const useStyles = makeStyles({
  wide: { display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr)", gap: tokens.spacingHorizontalXL, alignItems: "start" },
  col: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, minWidth: 0 },
  aside: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, minWidth: 0,
    backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusLarge,
    ...shorthands.padding(tokens.spacingVerticalM, tokens.spacingHorizontalM) },
  stack: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  compact: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  statement: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  gateLine: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap", color: tokens.colorNeutralForeground3 },
  effects: { margin: 0, paddingLeft: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", gap: "2px" },
  warn: { color: tokens.colorStatusWarningForeground1 },
  clauses: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  clause: { display: "grid", gridTemplateColumns: "auto auto minmax(0, 1fr)", gap: tokens.spacingHorizontalXS, alignItems: "start" },
  ok: { color: tokens.colorStatusSuccessForeground1, fontSize: "16px" },
  muted: { color: tokens.colorNeutralForeground3 },
  radioWrap: { flexWrap: "wrap", rowGap: 0 },
  labelRow: { display: "inline-flex", alignItems: "center", gap: tokens.spacingHorizontalXS },
  footer: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  spacer: { flex: 1 },
  rejectRow: { display: "flex", gap: tokens.spacingHorizontalS, alignItems: "end", flexWrap: "wrap" },
});

// ── Parameter fields ─────────────────────────────────────────────────────────────────

export const ParamFields: React.FC<{ g: GateModel; values: Record<string, string>; onValues: (v: Record<string, string>) => void; compact?: boolean }> = ({ g, values, onValues, compact }) => (
  <Fields params={g.action.params} draft={g.draft} values={values} onValues={onValues} compact={compact}
    hint={(h) => fill(h, { flag: g.flag, matter: g.matter, nextInquiryId: "", values })} />
);

/** Any set of parameters — a gated action's or a Next-steps item's. Assistant-drafted fields say so until edited. */
export const Fields: React.FC<{
  params: ParamDef[];
  values: Record<string, string>;
  onValues: (v: Record<string, string>) => void;
  draft?: Record<string, string>;
  hint?: (h: string) => string;
  compact?: boolean;
}> = ({ params, values, onValues, draft = {}, hint: fillHint = (h) => h, compact }) => {
  const s = useStyles();
  const set = (id: string, v: string) => onValues({ ...values, [id]: v });
  return (
    <>
      {params.map((p) => {
        const required = p.required || (!!p.requiredWhen && values[p.requiredWhen.param] === p.requiredWhen.equals);
        const v = values[p.id] ?? "";
        const edited = p.assistantDrafted && draft[p.id] !== undefined && v !== draft[p.id];
        const label = p.assistantDrafted ? (
          <span className={s.labelRow}>
            {p.label}
            {edited
              ? <Badge size="small" appearance="outline" color="informative">Edited by you</Badge>
              : <Badge size="small" appearance="tint" color="brand" icon={<SparkleRegular />}>Drafted by Assistant — review before sending</Badge>}
          </span>
        ) : p.label;
        const hint = p.hint ? fillHint(p.hint) : undefined;
        return (
          <Field key={p.id} label={{ children: label }} required={required} hint={hint}>
            {p.kind === "text" && <Input value={v} onChange={(_e, d) => set(p.id, d.value)} />}
            {p.kind === "money" && <Input value={v} contentBefore="$" inputMode="numeric" onChange={(_e, d) => set(p.id, d.value)} />}
            {p.kind === "textarea" && (
              <Textarea value={v} resize="vertical" rows={p.assistantDrafted ? (compact ? 6 : 9) : compact ? 2 : 3}
                onChange={(_e, d) => set(p.id, d.value)} />
            )}
            {p.kind === "choice" && (
              <Select value={v} onChange={(_e, d) => set(p.id, d.value)}>
                {!v && <option value="">Choose…</option>}
                {p.options!.map((o) => <option key={o} value={o}>{o}</option>)}
              </Select>
            )}
            {p.kind === "radio" && (
              <RadioGroup value={v} layout={compact ? "horizontal" : "vertical"} className={compact ? s.radioWrap : undefined}
                onChange={(_e, d) => set(p.id, d.value)}>
                {p.options!.map((o) => <Radio key={o} value={o} label={o} />)}
              </RadioGroup>
            )}
          </Field>
        );
      })}
      {params.some((p) => p.assistantDrafted && draft[p.id] !== undefined && values[p.id] !== draft[p.id]) && (
        <div>
          <Button size="small" appearance="subtle" icon={<ArrowUndoRegular />}
            onClick={() => onValues({ ...values, ...Object.fromEntries(params.filter((p) => p.assistantDrafted).map((p) => [p.id, draft[p.id]])) })}>
            Restore Assistant draft
          </Button>
        </div>
      )}
    </>
  );
};

// ── Read-only sections ───────────────────────────────────────────────────────────────

const Because: React.FC<{ g: GateModel }> = ({ g }) => {
  const s = useStyles();
  const untested = g.flag.evidence.filter((e) => !e.tests);
  return (
    <div className={s.stack}>
      <div>
        <SectionLabel>Because</SectionLabel>
        <Sentence segments={g.flag.sentence} />
      </div>
      <div className={s.clauses}>
        {g.flag.clauses.map((c) => {
          const w = g.flag.evidence.find((e) => e.id === c.witnessEvidenceId);
          return (
            <div key={c.id} className={s.clause}>
              <CheckmarkCircleRegular className={s.ok} aria-label="holds" />
              <ClauseMark id={c.id} />
              <div>
                <Text size={200} block>{c.plain}</Text>
                {w && <Caption1 className={s.muted}><TierBadge tier={w.tier} /> {w.text}{w.confidence !== undefined ? ` · confidence ${w.confidence}` : ""}</Caption1>}
              </div>
            </div>
          );
        })}
        {untested.map((e) => (
          <Caption1 key={e.id} className={s.muted}>
            <TierBadge tier={e.tier} /> {e.text} — shown as evidence; this rule does not test it.
          </Caption1>
        ))}
      </div>
      <div className={s.gateLine}><PolicyChip code={g.flag.policyCode} version={g.flag.policyVersion} /><Caption1>{g.policy.name}</Caption1></div>
    </div>
  );
};

/** `plain` (v2): no record ids or rule codes — the decision bar already names the record. */
export const Effects: React.FC<{ g: GateModel; plain?: boolean }> = ({ g, plain }) => {
  const s = useStyles();
  const { state } = useConsole();
  const items = !plain ? g.effects : g.effects
    .filter((e) => !e.text.startsWith("Writes "))
    .map((e) => {
      if (e.text.startsWith("Closes ")) {
        const n = (e.text.match(/SIG-\d+/g) ?? []).length;
        return { ...e, text: n > 1 ? `Closes this issue and ${n - 1} other on this matter` : "Closes this issue" };
      }
      return { ...e, text: state.policies.reduce((t, p) => t.split(p.code).join(`the “${p.shortName}” rule`), e.text) };
    });
  return (
    <div>
      <SectionLabel>What will happen when you confirm</SectionLabel>
      <ul className={s.effects}>
        {items.map((e, i) => (
          <li key={i}><Text size={200} className={e.tone === "warning" ? s.warn : undefined}>{e.text}</Text></li>
        ))}
      </ul>
    </div>
  );
};

export const AlsoResolves: React.FC<{ others: Flag[]; also: string[]; setAlso: (v: string[]) => void; plain?: boolean }> = ({ others, also, setAlso, plain }) => {
  const s = useStyles();
  const { state } = useConsole();
  if (!others.length) return null;
  return (
    <div>
      <SectionLabel>{plain ? "Also open on this matter" : "Other open flags on this matter"}</SectionLabel>
      {others.map((f) => (
        <Checkbox key={f.id} checked={also.includes(f.id)}
          onChange={(_e, d) => setAlso(d.checked ? [...also, f.id] : also.filter((x) => x !== f.id))}
          label={plain
            ? <span>Also resolve <strong>{f.headline.map((h) => h.text).join("")}</strong> ({policyOf(state.policies, f.policyCode).shortName})</span>
            : <span>Also resolves <strong>{f.id}</strong> · {f.policyCode} v{f.policyVersion} — {plainSentence(f)}</span>} />
      ))}
      {plain ? (
        <Caption1 className={s.muted} block>Leave it unticked to decide it on its own. If this decision makes it untrue, it clears itself at the next evaluation — and is then not counted as acted on.</Caption1>
      ) : <Caption1 className={s.muted} block>
        Unchecked flags stay open. If this decision makes their condition false, the next evaluation closes them as
        Condition cleared — not credited to this decision, and not counted in either rule's action rate.
      </Caption1>}
    </div>
  );
};

const Statement: React.FC<{ g: GateModel }> = ({ g }) => {
  const s = useStyles();
  return (
    <div className={s.statement}>
      <Caption1 className={s.muted}>You are deciding to</Caption1>
      <Text size={400} weight="semibold">{g.statement}</Text>
      <div className={s.gateLine}>
        <ShieldCheckmarkRegular aria-hidden />
        <Caption1>{g.action.gate}</Caption1>
        <Caption1>·</Caption1>
        <Caption1>You confirm as {ME.name}, {ME.role}</Caption1>
      </div>
    </div>
  );
};

// ── Body ─────────────────────────────────────────────────────────────────────────────

export const GateBody: React.FC<{
  g: GateModel;
  values: Record<string, string>;
  onValues: (v: Record<string, string>) => void;
  also: string[];
  setAlso: (v: string[]) => void;
  variant: "wide" | "narrow" | "compact";
}> = ({ g, values, onValues, also, setAlso, variant }) => {
  const s = useStyles();
  if (variant === "compact") {
    // Inline: the row's own evidence is directly above, so the gate does not repeat it.
    return (
      <div className={s.compact}>
        <ParamFields g={g} values={values} onValues={onValues} compact />
        <AlsoResolves others={g.others} also={also} setAlso={setAlso} />
        <Effects g={g} />
      </div>
    );
  }
  if (variant === "narrow") {
    return (
      <div className={s.stack}>
        <Statement g={g} />
        <ParamFields g={g} values={values} onValues={onValues} />
        <AlsoResolves others={g.others} also={also} setAlso={setAlso} />
        <Effects g={g} />
        <Because g={g} />
        <div><SectionLabel>Decision Record entry</SectionLabel><DecisionEntry record={g.preview} preview compact /></div>
      </div>
    );
  }
  return (
    <div className={s.wide}>
      <div className={s.col}>
        <Statement g={g} />
        <ParamFields g={g} values={values} onValues={onValues} />
        <AlsoResolves others={g.others} also={also} setAlso={setAlso} />
      </div>
      <div className={s.aside}>
        <Because g={g} />
        <Effects g={g} />
        <div><SectionLabel>Decision Record entry</SectionLabel><DecisionEntry record={g.preview} preview /></div>
      </div>
    </div>
  );
};

// ── Footer ───────────────────────────────────────────────────────────────────────────

export const GateFooter: React.FC<{
  g: GateModel;
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  onReject?: (reason: string) => void;
  onRemove?: () => void;
}> = ({ g, onCancel, onConfirm, cancelLabel = "Close — nothing recorded", onReject, onRemove }) => {
  const s = useStyles();
  const [rejecting, setRejecting] = React.useState(false);
  const [reason, setReason] = React.useState("");
  if (rejecting && onReject) {
    return (
      <div className={s.rejectRow}>
        <Field label="Why are you rejecting this proposal?" required style={{ flex: 1, minWidth: 220 }}>
          <Input value={reason} onChange={(_e, d) => setReason(d.value)} autoFocus />
        </Field>
        <Button onClick={() => setRejecting(false)}>Back</Button>
        <Button appearance="primary" disabled={!reason.trim()} onClick={() => onReject(reason.trim())}>Record rejection</Button>
      </div>
    );
  }
  return (
    <div className={s.footer}>
      <Button onClick={onCancel}>{cancelLabel}</Button>
      {onRemove && <Button appearance="subtle" onClick={onRemove}>Remove from tray</Button>}
      <div className={s.spacer} />
      {onReject && !g.isDismiss && (
        <Button appearance="secondary" icon={<DismissCircleRegular />} onClick={() => setRejecting(true)}>Reject…</Button>
      )}
      <Button appearance="primary" disabled={!g.valid} onClick={onConfirm} className={mergeClasses()}>
        {g.action.confirmLabel}
      </Button>
    </div>
  );
};

export const GateValidityNote: React.FC<{ g: GateModel }> = ({ g }) =>
  g.valid ? null : (
    <MessageBar intent="info" layout="multiline"><MessageBarBody>Complete the required fields to confirm.</MessageBarBody></MessageBar>
  );
