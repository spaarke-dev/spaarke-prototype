/**
 * Prototype state-harness model.
 *
 * The state harness is PROTOTYPE SCAFFOLDING (not a production surface): a
 * control rail that flips mock states so a reviewer can walk the ux-brief §4
 * required-states checklist for each surface. State persists to sessionStorage
 * so it survives the one-time page reload the shared `ThemeToggle` triggers
 * (its production `applyMdaTheme` appends a dark-mode URL flag + reloads).
 */

import * as React from "react";
import type { EntitlementScenario } from "./mockData";

/**
 * Which north-star surface is on screen. Messages is no longer a top-level
 * surface — it moved into a tab inside the Legal Front Door (FR-27 refined).
 */
export type SurfaceId =
  | "home"
  | "launcher"
  | "realm"
  | "front-door"
  | "policies"
  | "assistant";

/** Fluent theme family (base light/dark comes from the shared ThemeToggle). */
export type ThemeFamily = "web" | "teams" | "teams-hc";

/** Active Front Door caller — drives the `requester == caller` filter (FR-17). */
export type FrontDoorPersonaKey = "sam" | "priya";

/** Which Front Door tab is previewed (now includes NDA assessment + Messages). */
export type FrontDoorScreenId = "nda" | "requests" | "upload" | "messages";

/** Which of the three NDA-assessment outcomes to render (FR-23 refined). */
export type NdaOutcomeId = "compliant" | "minor" | "review";

/** Data state for the my-requests list (ux-brief §4 required states). */
export type FrontDoorDataState = "ready" | "loading" | "empty" | "error";

export interface HarnessState {
  /** Active surface preview. */
  surface: SurfaceId;
  /** Theme family layered on top of the light/dark mode. */
  themeFamily: ThemeFamily;
  /** Entitlement / load scenario feeding the launcher. */
  scenario: EntitlementScenario;
  /**
   * Teams-host emulation. Hides redundant shell chrome and suppresses the
   * realm chooser (Teams = silent SSO). Independent of themeFamily so you can
   * show Teams-theme-in-browser parity too.
   */
  teamsHost: boolean;
  /** Constrain the surface to a Teams personal-tab narrow width. */
  narrow: boolean;
  /** Active Front Door caller (requester == caller isolation demo). */
  frontDoorPersona: FrontDoorPersonaKey;
  /** Which Front Door screen the preview shows. */
  frontDoorScreen: FrontDoorScreenId;
  /** My-requests list data state. */
  frontDoorData: FrontDoorDataState;
  /** Show the Front Door denied/unentitled state. */
  frontDoorUnentitled: boolean;
  /** Induce an upload failure on the upload surface. */
  induceUploadFailure: boolean;
  /** Induce the low-confidence AI pre-fill path in the NDA wizard (FR-23). */
  ndaLowConfidence: boolean;
  /** Which NDA-assessment outcome renders (FR-23 refined — compliant/minor/review). */
  ndaOutcome: NdaOutcomeId;
  // ── Policy library (FR-25) ─────────────────────────────────────────────────
  /** Policy library data state. */
  policyData: FrontDoorDataState;
  /** Show the policy library denied/unentitled state. */
  policyUnentitled: boolean;
  // ── Q&A assistant (FR-26) ──────────────────────────────────────────────────
  /** Induce an error answer in the assistant. */
  assistantError: boolean;
  /** Show the assistant denied/unentitled state. */
  assistantUnentitled: boolean;
  // ── Messages (FR-27) ───────────────────────────────────────────────────────
  /** Messages data state (ready / empty / error). */
  messagesData: "ready" | "empty" | "error";
}

export const DEFAULT_HARNESS_STATE: HarnessState = {
  surface: "home",
  themeFamily: "web",
  scenario: "entitled-ab",
  teamsHost: false,
  narrow: false,
  frontDoorPersona: "sam",
  frontDoorScreen: "nda",
  frontDoorData: "ready",
  frontDoorUnentitled: false,
  induceUploadFailure: false,
  ndaLowConfidence: false,
  ndaOutcome: "compliant",
  policyData: "ready",
  policyUnentitled: false,
  assistantError: false,
  assistantUnentitled: false,
  messagesData: "ready",
};

const KEY = "eap-harness-state";

/** React state persisted to sessionStorage (survives the ThemeToggle reload). */
export function usePersistedHarnessState(): [
  HarnessState,
  (patch: Partial<HarnessState>) => void,
] {
  const [state, setState] = React.useState<HarnessState>(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) return { ...DEFAULT_HARNESS_STATE, ...JSON.parse(raw) };
    } catch {
      /* ignore */
    }
    return DEFAULT_HARNESS_STATE;
  });

  const update = React.useCallback((patch: Partial<HarnessState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return [state, update];
}
