/**
 * Smart To Do R4 UAT Harness — mounts BOTH production surfaces against mocked
 * Xrm + seeded sprk_todo data for sub-second visual iteration:
 *
 *   1. SmartTodoWidget — the LegalWorkspace widget (from @spaarke/smart-todo-components)
 *   2. SmartTodoApp    — the standalone Code Page (from @spaarke/smart-todo-app,
 *                        which aliases to src/solutions/SmartTodo/src/SmartTodoApp.tsx)
 *
 * The two surfaces are tab-switched (not stacked) because SmartTodoApp is a
 * full-height Code Page chrome (header + Kanban/List body) that would compete
 * with the widget if rendered together.
 *
 * # What's rendered
 *
 * Widget tab (Wave A → Wave E behaviour):
 *   - 3 grouped columns (Today/Tomorrow/Future) with light bg tints (R4-103)
 *   - Capital Case labels (R4-103)
 *   - Multi-select + card tools (R4-102)
 *   - Drag-drop between columns (R4-102)
 *   - Pin functionality (R4-102)
 *   - Orientation toggle (R4-102)
 *   - Search-as-icon expand/collapse (R4-103)
 *   - Open always-enabled (R4-103)
 *   - Inline QuickAdd input + Add button (R4-103)
 *
 * Code Page tab (R4-030 / R4-104 consolidated chrome):
 *   - Single-row Toolbar with title + QuickAdd + view toggles
 *   - Selection-aware Open/Delete/Email/Pin
 *   - Kanban OR List view (toggled via header)
 *   - Hybrid modal on card open (mocked — modal will open against the seed data)
 *
 * # What to do next
 *
 * - Edit the widget's source in `c:\code_files\spaarke-wt-smart-todo-r4\src\client\shared\Spaarke.SmartTodo.Components\` — HMR reloads the browser instantly
 * - Edit the Code Page's source in `c:\code_files\spaarke-wt-smart-todo-r4\src\solutions\SmartTodo\src\` — same HMR loop
 * - Edit `_infra/seed/factories/sprk_todo.ts` to change seed data shape
 * - Open browser DevTools → Console to see Xrm + auth + BroadcastChannel logs (verbose mode is ON)
 */

import * as React from "react";
import {
  makeStyles,
  tokens,
  Title3,
  Caption1,
  Divider,
  TabList,
  Tab,
  SelectTabEvent,
  SelectTabData,
} from "@fluentui/react-components";
import { SmartTodoWidget } from "@spaarke/smart-todo-components";
import { SmartTodoApp } from "@spaarke/smart-todo-app";
import { CreateTodoWizard } from "@spaarke/ui-components";
import {
  createXrmDataService,
  createXrmNavigationService,
} from "@spaarke/ui-components/utils";
import { authenticatedFetch } from "@spaarke/auth";

const useStyles = makeStyles({
  page: {
    minHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground2,
    padding: tokens.spacingHorizontalL,
  },
  header: {
    maxWidth: "1200px",
    margin: `0 auto ${tokens.spacingVerticalM}`,
    padding: `${tokens.spacingVerticalS} 0`,
  },
  meta: {
    color: tokens.colorNeutralForeground2,
    marginTop: tokens.spacingVerticalXS,
  },
  tabRow: {
    maxWidth: "1200px",
    margin: `0 auto ${tokens.spacingVerticalS}`,
  },
  widgetFrame: {
    maxWidth: "1200px",
    margin: "0 auto",
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    // Plain block element with a CONCRETE height — matches appFrame pattern
    // (Code Page tab works the same way). The widget's own root already does
    // `height: 100% + display:flex + flexDirection:column` internally, so
    // adding display:flex HERE creates a flex-of-flex situation that breaks
    // the inner height resolution. Keep the frame simple; let the widget's
    // internal flex layout do the work.
    height: "calc(100vh - 260px)",
    minHeight: "600px",
    overflow: "hidden",
  },
  /**
   * The Code Page's outer `page` style is `height: 100%` — give it a fixed
   * viewport-relative frame so it has something to fill. This mimics the
   * Custom Page iframe sizing without actually running inside an iframe.
   */
  appFrame: {
    maxWidth: "1400px",
    margin: "0 auto",
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    height: "calc(100vh - 220px)",
    minHeight: "600px",
    overflow: "hidden",
  },
  widgetTitle: {
    maxWidth: "1200px",
    margin: `0 auto ${tokens.spacingVerticalS}`,
    padding: `0 ${tokens.spacingHorizontalS}`,
  },
});

/**
 * Adapter — wraps `window.Xrm.WebApi` (set up by installMocks() before render)
 * into the shape the widget's `IWebApi` interface expects. The mock's WebApi
 * already implements the same signatures, so this is a straight passthrough.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
function getMockedWebApi(): any {
  const xrm = (window as any).Xrm;
  if (!xrm?.WebApi) {
    throw new Error(
      "[smart-todo-r4-uat] window.Xrm.WebApi not installed. Did installMocks() run?",
    );
  }
  return xrm.WebApi;
}

/**
 * Minimal IKanbanDataverseService adapter for the widget's drag-drop persistence.
 * Wraps the mock WebApi.updateRecord call.
 */
function makeMockedDataverseService(): any {
  const webApi = getMockedWebApi();
  return {
    async updateTodo(id: string, fields: Record<string, any>): Promise<void> {
      await webApi.updateRecord("sprk_todo", id, fields);
    },
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

type Surface = "widget" | "app";

export function App(): React.ReactElement {
  const s = useStyles();
  const [surface, setSurface] = React.useState<Surface>("widget");

  // Capture services once on mount. installMocks() ran before React mounted,
  // so window.Xrm is guaranteed present here.
  const webApi = React.useMemo(() => getMockedWebApi(), []);
  const dataverseService = React.useMemo(() => makeMockedDataverseService(), []);

  // Wizard launched by Widget tab's "+ New" → CreateTodoWizard from
  // @spaarke/ui-components. The wizard's data + nav services read window.Xrm
  // (installed by installMocks). The createXrm* adapters return null when
  // Xrm is absent, but that's not the case here.
  const wizardDataService = React.useMemo(() => createXrmDataService(), []);
  const wizardNavigationService = React.useMemo(
    () => createXrmNavigationService(),
    [],
  );
  const [wizardOpen, setWizardOpen] = React.useState(false);
  const resolveMockSpeContainerId = React.useCallback(
    async (): Promise<string> => "00000000-0000-0000-0000-000000000abc",
    [],
  );

  // Refetch handle exposed by the widget — captured here so the test page
  // could surface a manual "refetch" button if needed.
  const refetchRef = React.useRef<(() => void) | null>(null);
  const onRefetchReady = React.useCallback((refetch: () => void) => {
    refetchRef.current = refetch;
  }, []);

  // Track badge count (the host normally renders this on a tab counter; here
  // we just display it as a meta line for visibility).
  const [badgeCount, setBadgeCount] = React.useState(0);

  // UAT 2026-06-19 — Widget card click → open the Code Page modal.
  //
  // Production: the LegalWorkspace widget shim navigates to the SmartTodo
  // Code Page URL with `?action=openTodo&todoId=<guid>`. The Code Page's
  // useLaunchContext parses those params at mount and auto-opens
  // SmartTodoModal on the requested record.
  //
  // Harness: we simulate the same flow inline — set URL params, switch tab,
  // remount SmartTodoApp via a key bump so useLaunchContext re-reads.
  const [codePageKey, setCodePageKey] = React.useState(0);
  const onOpenTodo = React.useCallback((todoId?: string) => {
    if (!todoId) {
      // No selection → just switch to Code Page at default view
      setSurface("app");
      return;
    }
    // Push URL params + remount SmartTodoApp so useLaunchContext catches the action.
    const url = new URL(window.location.href);
    url.searchParams.set("action", "openTodo");
    url.searchParams.set("todoId", todoId);
    window.history.replaceState({}, "", url.toString());
    setCodePageKey((k) => k + 1);
    setSurface("app");
  }, []);

  // Add handler — opens the production CreateTodoWizard so you can walk
  // through the create flow visually. The mock Xrm.WebApi will accept the
  // createRecord call and persist the new sprk_todo in the in-memory store;
  // call refetch() (exposed by the widget below) to see the new item.
  const onAddTodo = React.useCallback(() => {
    setWizardOpen(true);
  }, []);
  const onWizardClose = React.useCallback(() => {
    setWizardOpen(false);
    // After the wizard closes (success or cancel), refetch so any newly-created
    // todo shows up in the widget. Production uses BroadcastChannel for this;
    // here we just call the refetch directly.
    refetchRef.current?.();
  }, []);

  const onTabSelect = React.useCallback(
    (_ev: SelectTabEvent, data: SelectTabData) => {
      setSurface(data.value as Surface);
    },
    [],
  );

  return (
    <div className={s.page}>
      <header className={s.header}>
        <Title3>Smart To Do R4 — UAT Harness</Title3>
        <Caption1 className={s.meta} block>
          Production surfaces mounted with mocked Xrm + 15 seeded todos · open browser DevTools console for Xrm/auth/broadcast logs
        </Caption1>
        <Caption1 className={s.meta} block>
          Widget badge: <strong>{badgeCount}</strong> · refetch:{" "}
          {refetchRef.current ? "ready" : "pending"}
        </Caption1>
      </header>

      <Divider />

      <div className={s.tabRow}>
        <TabList selectedValue={surface} onTabSelect={onTabSelect}>
          <Tab value="widget">Widget (LegalWorkspace)</Tab>
          <Tab value="app">Code Page (SmartTodoApp)</Tab>
        </TabList>
      </div>

      {surface === "widget" ? (
        // Title is now rendered INSIDE the widget (titleRow) per UAT 2026-06-19
        // chrome uniformity. No harness-level title needed.
        <section className={s.widgetFrame}>
          <SmartTodoWidget
            webApi={webApi}
            dataverseService={dataverseService}
            userId="00000000-0000-0000-0000-000000000001"
            scope="my"
            onAddTodo={onAddTodo}
            onOpenTodo={onOpenTodo}
            onBadgeCountChange={setBadgeCount}
            onRefetchReady={onRefetchReady}
          />
        </section>
      ) : (
        <section className={s.appFrame}>
          {/* key prop forces remount when widget triggers openTodo, so
              useLaunchContext re-reads window.location.search and opens
              the modal on the requested record. */}
          <SmartTodoApp key={codePageKey} />
        </section>
      )}

      {/* CreateTodoWizard — opened by Widget "+ New". Mounted at App level so
          it persists across tab switches (the user's wizard progress isn't
          lost if they switch tabs mid-flow). */}
      <CreateTodoWizard
        open={wizardOpen}
        onClose={onWizardClose}
        dataService={wizardDataService}
        navigationService={wizardNavigationService}
        authenticatedFetch={authenticatedFetch}
        bffBaseUrl=""
        resolveSpeContainerId={resolveMockSpeContainerId}
      />
    </div>
  );
}
