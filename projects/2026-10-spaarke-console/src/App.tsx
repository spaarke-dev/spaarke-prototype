import * as React from "react";
import { FluentProvider, Toaster, webDarkTheme, webLightTheme } from "@fluentui/react-components";
import { ConsoleProvider } from "./model/store";
import { ConsoleShell } from "./shell/ConsoleShell";
import { TOASTER_ID } from "./decision/useDecide";

const THEME_KEY = "spaarke-console-proto-theme";

function initialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === "dark";
  } catch { /* storage unavailable */ }
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function App(): React.ReactElement {
  const [dark, setDarkState] = React.useState(initialDark);
  const setDark = (v: boolean) => {
    setDarkState(v);
    try { localStorage.setItem(THEME_KEY, v ? "dark" : "light"); } catch { /* ignore */ }
  };
  return (
    <FluentProvider theme={dark ? webDarkTheme : webLightTheme} style={{ height: "100vh" }}>
      <ConsoleProvider>
        <ConsoleShell dark={dark} setDark={setDark} />
        <Toaster toasterId={TOASTER_ID} position="bottom" pauseOnHover />
      </ConsoleProvider>
    </FluentProvider>
  );
}
