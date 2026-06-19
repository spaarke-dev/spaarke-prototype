/**
 * Harness App — template stub.
 *
 * Replace the placeholder below with the production component you want
 * to mount. Examples:
 *
 * ```typescript
 * // Mount the SmartTodo widget:
 * import { SmartTodoWidget } from "@spaarke/smart-todo-components";
 * import { getWebApi } from "../mocks/getWebApi";  // wraps window.Xrm
 * return (
 *   <SmartTodoWidget
 *     webApi={getWebApi()}
 *     dataverseService={dataverseService}
 *     onAddTodo={() => console.log("onAddTodo")}
 *     onOpenTodo={(id) => console.log("onOpenTodo", id)}
 *   />
 * );
 * ```
 *
 * ```typescript
 * // Mount the SmartTodo Code Page App:
 * import { SmartTodoApp } from "@/path/to/SmartTodoApp"; // via shared-libs alias
 * return <SmartTodoApp />;
 * ```
 */

import * as React from "react";
import { makeStyles, tokens, Title3, Caption1 } from "@fluentui/react-components";

const useStyles = makeStyles({
  page: {
    minHeight: "100vh",
    backgroundColor: tokens.colorNeutralBackground2,
    padding: tokens.spacingHorizontalL,
  },
  panel: {
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingHorizontalXL,
    maxWidth: "800px",
    margin: "0 auto",
    boxShadow: tokens.shadow4,
  },
  title: {
    marginBottom: tokens.spacingVerticalM,
  },
  note: {
    color: tokens.colorNeutralForeground2,
  },
});

export function App(): React.ReactElement {
  const s = useStyles();
  return (
    <div className={s.page}>
      <div className={s.panel}>
        <Title3 className={s.title}>Spaarke Prototype Harness — template</Title3>
        <Caption1 className={s.note}>
          Edit <code>src/App.tsx</code> to mount your production component.
          See the docstring above for examples. The Xrm + auth + BroadcastChannel
          mocks are already installed by <code>src/main.tsx</code> before this
          component renders.
        </Caption1>
      </div>
    </div>
  );
}
