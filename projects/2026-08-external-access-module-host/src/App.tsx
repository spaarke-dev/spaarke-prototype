import * as React from "react";
import {
  FluentProvider,
  makeStyles,
  tokens,
  webLightTheme,
  webDarkTheme,
  teamsLightTheme,
  teamsDarkTheme,
  teamsHighContrastTheme,
  type Theme,
} from "@fluentui/react-components";
// Real shared production hook — drives light/dark via the header ThemeToggle.
import { useTheme } from "@spaarke/ui-components/useTheme";

import { usePersistedHarnessState, type SurfaceId } from "./harnessState";
import {
  fetchMe,
  entitledModules,
  type MeResponse,
  type ModuleCard,
} from "./mockData";
import { StateHarness } from "./components/StateHarness";
import { ShellChrome } from "./components/ShellChrome";
import { CardLauncher } from "./components/CardLauncher";
import { RealmChooser } from "./components/RealmChooser";
import { LegalFrontDoor } from "./components/frontdoor/LegalFrontDoor";
import { PolicyLibrary } from "./components/policies/PolicyLibrary";
import { AssistantPanel } from "./components/assistant/AssistantPanel";
import {
  FRONT_DOOR_PERSONAS,
  seedServiceRequests,
  type ServiceRequest,
} from "./frontDoorData";

const useStyles = makeStyles({
  layout: {
    display: "flex",
    minHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground3,
  },
  previewWrap: {
    flexGrow: 1,
    minWidth: 0,
    display: "flex",
    justifyContent: "center",
    padding: tokens.spacingVerticalXL,
    overflowX: "hidden",
  },
  frame: {
    width: "100%",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    borderWidth: tokens.strokeWidthThin,
    borderStyle: "solid",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    overflow: "hidden",
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
  },
  frameNarrow: {
    maxWidth: "380px",
  },
  frameWide: {
    maxWidth: "1160px",
  },
});

/** Map (mode, themeFamily) → a Fluent v9 theme. */
function resolveTheme(mode: "light" | "dark", family: string): Theme {
  if (family === "teams-hc") return teamsHighContrastTheme;
  if (family === "teams") return mode === "dark" ? teamsDarkTheme : teamsLightTheme;
  return mode === "dark" ? webDarkTheme : webLightTheme;
}

export const App: React.FC = () => {
  const s = useStyles();
  const [state, update] = usePersistedHarnessState();
  const { themeMode } = useTheme();

  const activeTheme = resolveTheme(themeMode, state.themeFamily);

  // ── Mock `/me` fetch, re-run on scenario change ──────────────────────────
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [me, setMe] = React.useState<MeResponse | null>(null);

  const load = React.useCallback(() => {
    setLoading(true);
    setError(null);
    setMe(null);
    fetchMe(state.scenario)
      .then((res) => {
        setMe(res);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, [state.scenario]);

  React.useEffect(() => {
    load();
  }, [load]);

  const modules: ModuleCard[] = me ? entitledModules(me.entitlements, me.plane) : [];

  // Legal Front Door mock store — seeded from the task-002 persona shapes; new
  // intake submissions append here so the my-requests list updates live.
  const [requests, setRequests] = React.useState<ServiceRequest[]>(() =>
    seedServiceRequests(),
  );
  const addRequest = React.useCallback((req: ServiceRequest) => {
    setRequests((prev) => [req, ...prev]);
  }, []);
  const frontDoorPersona = FRONT_DOOR_PERSONAS[state.frontDoorPersona];

  const onLaunch = React.useCallback(
    (moduleId: string) => {
      // Launching a card navigates to its module surface (ux-brief §1.3 hub
      // routing). The five R2 additions each register a launch target here.
      const route: Record<string, SurfaceId> = {
        "legal-front-door": "front-door",
        "policy-library": "policies",
        assistant: "assistant",
      };
      const target = route[moduleId];
      if (target) {
        update({ surface: target });
        return;
      }
      // eslint-disable-next-line no-console
      console.log(`[prototype] launch module: ${moduleId}`);
    },
    [update],
  );

  const frontDoorNode = (
    <LegalFrontDoor
      persona={frontDoorPersona}
      requests={requests}
      onSubmitted={addRequest}
      screen={state.frontDoorScreen}
      dataState={state.frontDoorData}
      unentitled={state.frontDoorUnentitled}
      induceUploadFailure={state.induceUploadFailure}
      induceLowConfidence={state.ndaLowConfidence}
      ndaOutcome={state.ndaOutcome}
      messagesData={state.messagesData}
      onRetry={load}
    />
  );

  // ── Surface selection ────────────────────────────────────────────────────
  let surface: React.ReactNode;
  if (state.surface === "front-door") {
    surface = (
      <ShellChrome
        userName={frontDoorPersona.displayName}
        teamsHost={state.teamsHost}
        breadcrumb={[
          { label: "Home", onClick: () => update({ surface: "home" }) },
          { label: "Legal Front Door" },
        ]}
      >
        {frontDoorNode}
      </ShellChrome>
    );
  } else if (state.surface === "policies") {
    surface = (
      <ShellChrome
        userName={frontDoorPersona.displayName}
        teamsHost={state.teamsHost}
        breadcrumb={[
          { label: "Home", onClick: () => update({ surface: "home" }) },
          { label: "Policy Library" },
        ]}
      >
        <PolicyLibrary
          requesterContactId={frontDoorPersona.contactId}
          onSubmitted={addRequest}
          dataState={state.policyData}
          unentitled={state.policyUnentitled}
          onRetry={load}
        />
      </ShellChrome>
    );
  } else if (state.surface === "assistant") {
    surface = (
      <ShellChrome
        userName={frontDoorPersona.displayName}
        teamsHost={state.teamsHost}
        breadcrumb={[
          { label: "Home", onClick: () => update({ surface: "home" }) },
          { label: "Ask Legal" },
        ]}
      >
        <AssistantPanel
          requesterContactId={frontDoorPersona.contactId}
          onSubmitted={addRequest}
          induceError={state.assistantError}
          unentitled={state.assistantUnentitled}
          induceLowConfidence={state.ndaLowConfidence}
        />
      </ShellChrome>
    );
  } else if (state.surface === "realm") {
    surface = <RealmChooser teamsHost={state.teamsHost} onChoose={() => undefined} />;
  } else if (state.surface === "launcher") {
    surface = (
      <div style={{ padding: tokens.spacingHorizontalXL }}>
        <CardLauncher
          loading={loading}
          error={error}
          modules={modules}
          onRetry={load}
          onLaunch={onLaunch}
        />
      </div>
    );
  } else {
    // Home = shell chrome wrapping the launcher.
    surface = (
      <ShellChrome
        userName={me?.displayName ?? null}
        teamsHost={state.teamsHost}
        breadcrumb={[{ label: "Home" }]}
      >
        <CardLauncher
          loading={loading}
          error={error}
          modules={modules}
          onRetry={load}
          onLaunch={onLaunch}
        />
      </ShellChrome>
    );
  }

  return (
    <FluentProvider theme={activeTheme} style={{ minHeight: "100vh" }}>
      <div className={s.layout}>
        <StateHarness state={state} update={update} />
        <div className={s.previewWrap}>
          <div
            className={`${s.frame} ${
              state.narrow ? s.frameNarrow : s.frameWide
            }`}
          >
            {surface}
          </div>
        </div>
      </div>
    </FluentProvider>
  );
};
