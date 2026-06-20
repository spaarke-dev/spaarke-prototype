/**
 * Harness entry point — installs mocks, then mounts the React app.
 *
 * Edit `createSeed('...')` to switch to a different seed preset, OR
 * pass a custom seed store directly. See _infra/seed/index.ts for
 * available presets.
 */

import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";

import { installMocks } from "../../../_infra/mocks";
import { createSeed } from "../../../_infra/seed";
import { App } from "./App";

// 1. Install mocks BEFORE mounting React, so any component that touches
//    Xrm during render finds the fake.
installMocks({
  seed: createSeed("smart-todo-default"),
  verbose: true,
  broadcast: true,
  // UAT 2026-06-19 — persist the mock store to localStorage so pin moves,
  // drag-drop, and quick-creates survive harness refreshes (simulates
  // production Dataverse persistence). To reset to the seed, clear:
  //   localStorage.removeItem("spaarke-prototype/smart-todo-r4-uat/store")
  persistKey: "spaarke-prototype/smart-todo-r4-uat/store",
});

// 2. Mount React.
const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <FluentProvider theme={webLightTheme}>
      <App />
    </FluentProvider>
  </React.StrictMode>,
);
