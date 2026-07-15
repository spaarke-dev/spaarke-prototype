/**
 * Communication Code Page harness — scenario switcher.
 *
 * Mounts the production <CommunicationLayout/> (tasks 040/041) against seeded
 * sprk_communication records. A control bar flips: which record (status ×
 * channel), the mode (compose/view/reply/forward/draft), and light/dark theme —
 * so we iterate the WHOLE Code Page UX (chrome, composer framing, read-only
 * channels, and the to-be-designed review surface) with HMR + realistic data.
 *
 * Production source lives in the email-r4 worktree; edits there hot-reload here.
 */

import * as React from "react";
import {
  FluentProvider, webLightTheme, webDarkTheme, makeStyles, tokens,
  Title2, Body1, Caption1, Dropdown, Option, Switch, Label, Badge, Divider,
} from "@fluentui/react-components";

import { CommunicationLayout, type ILayoutContext, type ReviewVariant } from "@spaarke/communication-page";
import {
  CommunicationType, COMMUNICATION_MODES,
  type CommunicationMode, type ICommunicationRecord, type ICommunicationPageParams,
} from "@spaarke/communication-page/types";
import { authenticatedFetch } from "@spaarke/auth";

const ASSOC_STATUS_LABEL: Record<number, { label: string; color: "success" | "warning" | "danger" | "informative" }> = {
  100000000: { label: "Resolved", color: "success" },
  100000001: { label: "Pending Review", color: "informative" },
  100000003: { label: "Suggested", color: "warning" },
  100000004: { label: "Ambiguous", color: "danger" },
};
const CHANNEL_LABEL: Record<number, string> = {
  [CommunicationType.Email]: "Email", [CommunicationType.TeamsMessage]: "Teams",
  [CommunicationType.Sms]: "SMS", [CommunicationType.Notification]: "Notification",
};
const VARIANT_LABEL: Record<ReviewVariant, string> = {
  slim: "A · Summary bar", card: "C · Connections card", rail: "B · Right rail",
};

const useStyles = makeStyles({
  root: { minHeight: "100vh", backgroundColor: tokens.colorNeutralBackground2, display: "flex", flexDirection: "column" },
  bar: {
    display: "flex", alignItems: "flex-end", gap: tokens.spacingHorizontalL, flexWrap: "wrap",
    padding: tokens.spacingHorizontalL, backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  field: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  grow: { flex: 1 },
  badges: { display: "flex", gap: tokens.spacingHorizontalS, alignItems: "center" },
  stage: {
    flex: 1, margin: tokens.spacingHorizontalL, borderRadius: tokens.borderRadiusLarge,
    border: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground1,
    overflow: "auto", minHeight: 0, boxShadow: tokens.shadow4,
  },
});

/* eslint-disable @typescript-eslint/no-explicit-any */
async function loadCommunications(): Promise<ICommunicationRecord[]> {
  const xrm = (window as any).Xrm;
  if (!xrm?.WebApi) return [];
  const res = await xrm.WebApi.retrieveMultipleRecords("sprk_communication", "");
  return (res?.entities ?? []) as ICommunicationRecord[];
}
/* eslint-enable @typescript-eslint/no-explicit-any */

function Inner(): React.ReactElement {
  const s = useStyles();
  const [records, setRecords] = React.useState<ICommunicationRecord[]>([]);
  const [selectedId, setSelectedId] = React.useState<string>("");
  const [mode, setMode] = React.useState<CommunicationMode>("view");
  const [variant, setVariant] = React.useState<ReviewVariant>("rail"); // OOB 66/34 accessories column — the chosen direction

  React.useEffect(() => {
    loadCommunications().then((rows) => {
      setRecords(rows);
      if (rows.length) setSelectedId(rows[0].sprk_communicationid);
    });
  }, []);

  const record = React.useMemo(
    () => records.find((r) => r.sprk_communicationid === selectedId) ?? null,
    [records, selectedId],
  );
  const isCompose = mode === "compose";
  const effectiveRecord = isCompose ? null : record;

  const ctx: ILayoutContext = React.useMemo(() => {
    const params: ICommunicationPageParams = {
      mode, id: effectiveRecord?.sprk_communicationid, to: [], cc: [],
      subject: undefined, body: undefined, associations: [], auth: {}, warnings: [],
    };
    return {
      params, record: effectiveRecord, authenticatedFetch, bffBaseUrl: "", reviewVariant: variant,
      nav: {
        onSent: (id: string) => console.log("[harness] onSent", id),
        onClose: () => console.log("[harness] onClose"),
      },
    };
  }, [mode, effectiveRecord, variant]);

  const status = record?.sprk_associationstatus != null ? ASSOC_STATUS_LABEL[record.sprk_associationstatus] : undefined;
  const channel = record?.sprk_communicationtype != null ? CHANNEL_LABEL[record.sprk_communicationtype] : undefined;

  return (
    <div className={s.root}>
      <div className={s.bar}>
        <div className={s.field} style={{ minWidth: 340 }}>
          <Label size="small">Scenario (seeded sprk_communication)</Label>
          <Dropdown
            value={record ? `${record.sprk_subject}` : "Loading…"}
            selectedOptions={selectedId ? [selectedId] : []}
            onOptionSelect={(_, d) => d.optionValue && setSelectedId(d.optionValue)}
          >
            {records.map((r) => {
              const st = r.sprk_associationstatus != null ? ASSOC_STATUS_LABEL[r.sprk_associationstatus]?.label : "";
              const ch = r.sprk_communicationtype != null ? CHANNEL_LABEL[r.sprk_communicationtype] : "";
              return (
                <Option key={r.sprk_communicationid} value={r.sprk_communicationid} text={r.sprk_subject ?? "(no subject)"}>
                  {`${r.sprk_subject}  ·  ${ch} · ${st}`}
                </Option>
              );
            })}
          </Dropdown>
        </div>

        <div className={s.field} style={{ minWidth: 160 }}>
          <Label size="small">Mode (email branch)</Label>
          <Dropdown
            value={mode}
            selectedOptions={[mode]}
            onOptionSelect={(_, d) => d.optionValue && setMode(d.optionValue as CommunicationMode)}
          >
            {COMMUNICATION_MODES.map((m) => (
              <Option key={m} value={m} text={m}>{m}</Option>
            ))}
          </Dropdown>
        </div>

        <div className={s.field} style={{ minWidth: 190 }}>
          <Label size="small">Review layout (compare)</Label>
          <Dropdown
            value={VARIANT_LABEL[variant]}
            selectedOptions={[variant]}
            onOptionSelect={(_, d) => d.optionValue && setVariant(d.optionValue as ReviewVariant)}
          >
            {(Object.keys(VARIANT_LABEL) as ReviewVariant[]).map((v) => (
              <Option key={v} value={v} text={VARIANT_LABEL[v]}>{VARIANT_LABEL[v]}</Option>
            ))}
          </Dropdown>
        </div>

        <div className={s.badges}>
          {channel && <Badge appearance="tint" color="brand">{channel}</Badge>}
          {status && <Badge appearance="filled" color={status.color}>{status.label}</Badge>}
        </div>

        <div className={s.grow} />
        <ThemeToggleSlot />
      </div>

      <div className={s.stage}>
        {records.length === 0 ? (
          <div style={{ padding: 24 }}><Body1>Loading seeded communications… (check console for [xrm-mock] logs)</Body1></div>
        ) : (
          <CommunicationLayout {...ctx} />
        )}
      </div>
    </div>
  );
}

// Theme toggle is lifted to App (owns FluentProvider); Inner reads it via context.
const ThemeCtx = React.createContext<{ dark: boolean; setDark: (v: boolean) => void }>({ dark: false, setDark: () => {} });
function ThemeToggleSlot(): React.ReactElement {
  const { dark, setDark } = React.useContext(ThemeCtx);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Caption1>Harness</Caption1>
      <Divider vertical style={{ height: 20 }} />
      <Switch checked={dark} onChange={(_, d) => setDark(d.checked)} label={dark ? "Dark" : "Light"} />
    </div>
  );
}

export function App(): React.ReactElement {
  const [dark, setDark] = React.useState(false);
  return (
    <ThemeCtx.Provider value={{ dark, setDark }}>
      <FluentProvider theme={dark ? webDarkTheme : webLightTheme} style={{ height: "100vh" }}>
        <Inner />
      </FluentProvider>
    </ThemeCtx.Provider>
  );
}
