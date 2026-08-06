import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Divider,
  Label,
  RadioGroup,
  Radio,
  Switch,
  Dropdown,
  Option,
} from "@fluentui/react-components";
import type {
  HarnessState,
  SurfaceId,
  ThemeFamily,
  FrontDoorPersonaKey,
  FrontDoorScreenId,
  FrontDoorDataState,
  NdaOutcomeId,
} from "../harnessState";
import type { EntitlementScenario } from "../mockData";

const useStyles = makeStyles({
  rail: {
    width: "260px",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
    backgroundColor: tokens.colorNeutralBackground2,
    borderRightWidth: tokens.strokeWidthThin,
    borderRightStyle: "solid",
    borderRightColor: tokens.colorNeutralStroke2,
    overflowY: "auto",
  },
  group: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  caption: { color: tokens.colorNeutralForeground3 },
});

const SURFACES: { value: SurfaceId; label: string }[] = [
  { value: "home", label: "Home (shell + launcher)" },
  { value: "launcher", label: "Launcher only" },
  { value: "realm", label: "Sign-in / realm chooser" },
  { value: "front-door", label: "Legal Front Door (module)" },
  { value: "policies", label: "Policy Library (FR-25)" },
  { value: "assistant", label: "Ask Legal — assistant (FR-26)" },
];

const MSG_DATA: { value: "ready" | "empty" | "error"; label: string }[] = [
  { value: "ready", label: "Ready (mixed thread)" },
  { value: "empty", label: "Empty (no messages)" },
  { value: "error", label: "Error" },
];

const FD_PERSONAS: { value: FrontDoorPersonaKey; label: string }[] = [
  { value: "sam", label: "Sam Rivera (3 requests)" },
  { value: "priya", label: "Priya Nair (1 request)" },
];

const FD_SCREENS: { value: FrontDoorScreenId; label: string }[] = [
  { value: "nda", label: "Start an NDA (assessment)" },
  { value: "requests", label: "My requests" },
  { value: "upload", label: "Document upload" },
  { value: "messages", label: "Messages (FR-27)" },
];

const NDA_OUTCOMES: { value: NdaOutcomeId; label: string }[] = [
  { value: "compliant", label: "(a) Fully compliant → e-sign" },
  { value: "minor", label: "(b) Minor edits → redline" },
  { value: "review", label: "(c) Legal review → submit" },
];

const FD_DATA: { value: FrontDoorDataState; label: string }[] = [
  { value: "ready", label: "Ready (list)" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
];

const THEMES: { value: ThemeFamily; label: string }[] = [
  { value: "web", label: "Web (default)" },
  { value: "teams", label: "Teams theme" },
  { value: "teams-hc", label: "Teams high-contrast" },
];

const SCENARIOS: { value: EntitlementScenario; label: string }[] = [
  { value: "entitled-ab", label: "Entitled: A + B (C hidden)" },
  { value: "entitled-all", label: "Entitled: all modules" },
  { value: "none", label: "None → empty-state" },
  { value: "loading", label: "Loading (spinner)" },
  { value: "error", label: "Error" },
];

export interface StateHarnessProps {
  state: HarnessState;
  update: (patch: Partial<HarnessState>) => void;
}

/**
 * StateHarness — PROTOTYPE-ONLY control rail (not a production surface).
 * Flips the mock states so a reviewer can walk the ux-brief §4 checklist.
 */
export const StateHarness: React.FC<StateHarnessProps> = ({ state, update }) => {
  const s = useStyles();
  return (
    <aside className={s.rail} aria-label="Prototype controls">
      <div className={s.group}>
        <Text weight="semibold">Prototype controls</Text>
        <Text size={200} className={s.caption}>
          Mock toggles — walk every required state.
        </Text>
      </div>

      <Divider />

      <div className={s.group}>
        <Label weight="semibold">Surface</Label>
        <RadioGroup
          value={state.surface}
          onChange={(_, d) => update({ surface: d.value as SurfaceId })}
        >
          {SURFACES.map((o) => (
            <Radio key={o.value} value={o.value} label={o.label} />
          ))}
        </RadioGroup>
      </div>

      <Divider />

      <div className={s.group}>
        <Label weight="semibold" htmlFor="scenario">
          Entitlement scenario
        </Label>
        <Dropdown
          id="scenario"
          value={SCENARIOS.find((o) => o.value === state.scenario)?.label ?? ""}
          selectedOptions={[state.scenario]}
          onOptionSelect={(_, d) =>
            update({ scenario: d.optionValue as EntitlementScenario })
          }
        >
          {SCENARIOS.map((o) => (
            <Option key={o.value} value={o.value}>
              {o.label}
            </Option>
          ))}
        </Dropdown>
      </div>

      <Divider />

      <div className={s.group}>
        <Label weight="semibold">Theme family</Label>
        <Text size={200} className={s.caption}>
          Light/dark is driven by the ThemeToggle in the header.
        </Text>
        <RadioGroup
          value={state.themeFamily}
          onChange={(_, d) => update({ themeFamily: d.value as ThemeFamily })}
        >
          {THEMES.map((o) => (
            <Radio key={o.value} value={o.value} label={o.label} />
          ))}
        </RadioGroup>
      </div>

      <Divider />

      <div className={s.group}>
        <Switch
          checked={state.teamsHost}
          label="Teams host (hide chrome, silent SSO)"
          onChange={(_, d) => update({ teamsHost: d.checked })}
        />
        <Switch
          checked={state.narrow}
          label="Narrow (Teams personal-tab width)"
          onChange={(_, d) => update({ narrow: d.checked })}
        />
      </div>

      {state.surface === "front-door" && (
        <>
          <Divider />
          <div className={s.group}>
            <Label weight="semibold">Front Door — caller</Label>
            <Text size={200} className={s.caption}>
              requester == caller (FR-17): each persona sees ONLY their own
              requests.
            </Text>
            <RadioGroup
              value={state.frontDoorPersona}
              onChange={(_, d) =>
                update({ frontDoorPersona: d.value as FrontDoorPersonaKey })
              }
            >
              {FD_PERSONAS.map((o) => (
                <Radio key={o.value} value={o.value} label={o.label} />
              ))}
            </RadioGroup>
          </div>

          <div className={s.group}>
            <Label weight="semibold">Front Door — tab</Label>
            <RadioGroup
              value={state.frontDoorScreen}
              onChange={(_, d) =>
                update({ frontDoorScreen: d.value as FrontDoorScreenId })
              }
            >
              {FD_SCREENS.map((o) => (
                <Radio key={o.value} value={o.value} label={o.label} />
              ))}
            </RadioGroup>
          </div>

          {state.frontDoorScreen === "nda" && (
            <div className={s.group}>
              <Label weight="semibold">NDA assessment — outcome</Label>
              <Text size={200} className={s.caption}>
                FR-23: upload → assess → one of three outcomes.
              </Text>
              <RadioGroup
                value={state.ndaOutcome}
                onChange={(_, d) => update({ ndaOutcome: d.value as NdaOutcomeId })}
              >
                {NDA_OUTCOMES.map((o) => (
                  <Radio key={o.value} value={o.value} label={o.label} />
                ))}
              </RadioGroup>
            </div>
          )}

          {state.frontDoorScreen === "messages" && (
            <div className={s.group}>
              <Label weight="semibold" htmlFor="msg-data">
                Messages — data state
              </Label>
              <Dropdown
                id="msg-data"
                value={MSG_DATA.find((o) => o.value === state.messagesData)?.label ?? ""}
                selectedOptions={[state.messagesData]}
                onOptionSelect={(_, d) =>
                  update({ messagesData: d.optionValue as "ready" | "empty" | "error" })
                }
              >
                {MSG_DATA.map((o) => (
                  <Option key={o.value} value={o.value}>
                    {o.label}
                  </Option>
                ))}
              </Dropdown>
            </div>
          )}

          <div className={s.group}>
            <Label weight="semibold" htmlFor="fd-data">
              My-requests data state
            </Label>
            <Dropdown
              id="fd-data"
              value={FD_DATA.find((o) => o.value === state.frontDoorData)?.label ?? ""}
              selectedOptions={[state.frontDoorData]}
              onOptionSelect={(_, d) =>
                update({ frontDoorData: d.optionValue as FrontDoorDataState })
              }
            >
              {FD_DATA.map((o) => (
                <Option key={o.value} value={o.value}>
                  {o.label}
                </Option>
              ))}
            </Dropdown>
          </div>

          <div className={s.group}>
            <Switch
              checked={state.frontDoorUnentitled}
              label="Unentitled / denied state"
              onChange={(_, d) => update({ frontDoorUnentitled: d.checked })}
            />
            <Switch
              checked={state.induceUploadFailure}
              label="Induce upload failure"
              onChange={(_, d) => update({ induceUploadFailure: d.checked })}
            />
            <Switch
              checked={state.ndaLowConfidence}
              label="NDA wizard: low-confidence AI (manual fallback)"
              onChange={(_, d) => update({ ndaLowConfidence: d.checked })}
            />
          </div>
        </>
      )}

      {state.surface === "policies" && (
        <>
          <Divider />
          <div className={s.group}>
            <Label weight="semibold" htmlFor="policy-data">
              Policy library — data state
            </Label>
            <Dropdown
              id="policy-data"
              value={FD_DATA.find((o) => o.value === state.policyData)?.label ?? ""}
              selectedOptions={[state.policyData]}
              onOptionSelect={(_, d) =>
                update({ policyData: d.optionValue as FrontDoorDataState })
              }
            >
              {FD_DATA.map((o) => (
                <Option key={o.value} value={o.value}>
                  {o.label}
                </Option>
              ))}
            </Dropdown>
            <Switch
              checked={state.policyUnentitled}
              label="Unentitled / denied state"
              onChange={(_, d) => update({ policyUnentitled: d.checked })}
            />
          </div>
        </>
      )}

      {state.surface === "assistant" && (
        <>
          <Divider />
          <div className={s.group}>
            <Label weight="semibold">Assistant states</Label>
            <Switch
              checked={state.assistantError}
              label="Induce error answer"
              onChange={(_, d) => update({ assistantError: d.checked })}
            />
            <Switch
              checked={state.assistantUnentitled}
              label="Unentitled / denied state"
              onChange={(_, d) => update({ assistantUnentitled: d.checked })}
            />
            <Switch
              checked={state.ndaLowConfidence}
              label="Launched NDA wizard: low-confidence AI"
              onChange={(_, d) => update({ ndaLowConfidence: d.checked })}
            />
          </div>
        </>
      )}

      <Divider />

      <Text size={200} className={s.caption}>
        Keyboard-only: press Tab to walk every interactive element — focus
        rings are visible on cards, buttons, and the theme toggle.
      </Text>
    </aside>
  );
};
