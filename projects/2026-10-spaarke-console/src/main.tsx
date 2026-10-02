import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { App } from "./App";

// FluentProvider lives inside <App/> because App owns the light/dark toggle.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
