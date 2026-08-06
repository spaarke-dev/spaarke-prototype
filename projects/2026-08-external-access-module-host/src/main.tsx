/**
 * Mode-1 experiment entry point.
 *
 * The FluentProvider lives INSIDE <App> because the active theme is dynamic
 * (driven by the shared ThemeToggle + the harness theme-family control), so
 * main.tsx just mounts the app. No production data mocks are installed — this
 * is greenfield UX with invented mock data (src/mockData.ts).
 */

import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { App } from "./App";

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
