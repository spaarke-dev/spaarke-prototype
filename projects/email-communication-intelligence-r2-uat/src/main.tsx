/**
 * email-communication-intelligence-r2-uat — harness entry point.
 *
 * Mounts the production `<DataGrid>` (the reconciliation grid, Pillar E) against a
 * seeded `sprk_communication` store via the reusable `MockDataverseClient` — no
 * real Xrm/BFF. installMocks() still runs (EmailConnectionsReview + friends read
 * `Xrm.WebApi`), and the SAME seed backs the DataGrid client.
 */

import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";

import { installMocks, MockDataverseClient } from "../../../_infra/mocks";
import { createSeed } from "../../../_infra/seed";
import { App } from "./App";
import {
  EMAIL_INTAKE_CONFIG_ID,
  EMAIL_INTAKE_CONFIG_JSON,
  SPRK_COMMUNICATION_METADATA,
  emailOnly,
} from "./emailIntake.config";

// 1. One seed store, shared by the Xrm mock AND the DataGrid client.
const seed = createSeed("communication-default");

installMocks({ seed, verbose: true, broadcast: true });

// 2. Reusable mock IDataverseClient for the production DataGrid.
const dvClient = new MockDataverseClient({
  store: seed,
  gridConfigs: { [EMAIL_INTAKE_CONFIG_ID]: EMAIL_INTAKE_CONFIG_JSON },
  metadata: { sprk_communication: SPRK_COMMUNICATION_METADATA },
  filter: { sprk_communication: emailOnly },
});

// 3. Mount.
const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <FluentProvider theme={webLightTheme}>
      <App dvClient={dvClient} configId={EMAIL_INTAKE_CONFIG_ID} />
    </FluentProvider>
  </React.StrictMode>,
);
