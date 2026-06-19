/**
 * Smart To Do R4 UAT Harness — mounts the production SmartTodoWidget against
 * mocked Xrm + seeded sprk_todo data for sub-second visual iteration.
 *
 * # What this renders
 *
 * The widget at top of page with full Wave A → Wave E behaviour:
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
 * # What to do next
 *
 * - Edit the widget's source in `c:\code_files\spaarke-wt-smart-todo-r4\src\client\shared\Spaarke.SmartTodo.Components\` — HMR reloads the browser instantly
 * - Edit `_infra/seed/factories/sprk_todo.ts` to change seed data shape
 * - Open browser DevTools → Console to see Xrm + auth + BroadcastChannel logs (verbose mode is ON)
 * - To mount the SmartTodoApp Code Page alongside: add a new section below + import `@/path/to/SmartTodoApp` via shared-libs alias (TBD — needs separate vite alias entry)
 */

import * as React from "react";
import {
  makeStyles,
  tokens,
  Title3,
  Caption1,
  Divider,
} from "@fluentui/react-components";
import { SmartTodoWidget } from "@spaarke/smart-todo-components";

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
  widgetFrame: {
    maxWidth: "1200px",
    margin: "0 auto",
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalM,
    minHeight: "600px",
  },
  widgetTitle: {
    marginBottom: tokens.spacingVerticalS,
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

export function App(): React.ReactElement {
  const s = useStyles();

  // Capture services once on mount. installMocks() ran before React mounted,
  // so window.Xrm is guaranteed present here.
  const webApi = React.useMemo(() => getMockedWebApi(), []);
  const dataverseService = React.useMemo(() => makeMockedDataverseService(), []);

  // Refetch handle exposed by the widget — captured here so the test page
  // could surface a manual "refetch" button if needed.
  const refetchRef = React.useRef<(() => void) | null>(null);
  const onRefetchReady = React.useCallback((refetch: () => void) => {
    refetchRef.current = refetch;
  }, []);

  // Track badge count (the host normally renders this on a tab counter; here
  // we just display it as a meta line for visibility).
  const [badgeCount, setBadgeCount] = React.useState(0);

  // Open handler — production wiring dispatches the openTodo launch context;
  // here we just log so the dev can see which item would have opened.
  const onOpenTodo = React.useCallback((todoId?: string) => {
    // eslint-disable-next-line no-console
    console.log("[smart-todo-r4-uat] onOpenTodo", { todoId });
  }, []);

  // Add handler — production wiring opens the CreateTodo wizard; here we log.
  const onAddTodo = React.useCallback(() => {
    // eslint-disable-next-line no-console
    console.log("[smart-todo-r4-uat] onAddTodo (would launch CreateTodo wizard)");
  }, []);

  return (
    <div className={s.page}>
      <header className={s.header}>
        <Title3>Smart To Do R4 — Widget UAT Harness</Title3>
        <Caption1 className={s.meta} block>
          Production widget mounted with mocked Xrm + 15 seeded todos · open browser DevTools console for Xrm/auth/broadcast logs
        </Caption1>
        <Caption1 className={s.meta} block>
          Active items badge: <strong>{badgeCount}</strong> · refetch handle:{" "}
          {refetchRef.current ? "ready" : "pending"}
        </Caption1>
      </header>

      <Divider />

      <section className={s.widgetFrame}>
        <Title3 className={s.widgetTitle}>Smart To Do</Title3>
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
    </div>
  );
}
