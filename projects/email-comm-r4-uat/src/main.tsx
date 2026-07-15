/**
 * Communication Code Page harness entry (email-communication-solution-r4 W4).
 *
 * Installs Xrm + auth mocks with the `communication-default` seed (all statuses
 * × channels + task-015 provenance), then mounts the scenario-switcher App.
 * App owns the FluentProvider so the harness can toggle light/dark.
 */

import * as React from "react";
import * as ReactDOM from "react-dom/client";

import { installMocks } from "../../../_infra/mocks";
import { createSeed } from "../../../_infra/seed";
import { App } from "./App";

installMocks({
  seed: createSeed("communication-default"),
  verbose: true,
  broadcast: true,
});

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
