/**
 * INVENTED mock data — this is a Mode-1 greenfield experiment (no production
 * schema yet). Shapes here validate the FR-01/02/03 UX; they do NOT need to
 * match the eventual Dataverse / BFF `/me` contract. When this graduates to
 * production, the dev team defines the real schema.
 *
 * The module-host home shows ONLY the modules a user is entitled to
 * (ux-brief §1 "entitlement-honest"; spec FR-02). Entitlement here is a flat
 * list of module ids on the mock `/me` payload.
 */

import type { FluentIcon } from "@fluentui/react-icons";
import {
  BriefcaseRegular,
  DocumentAddRegular,
  MoneyRegular,
  LibraryRegular,
  SparkleRegular,
} from "@fluentui/react-icons";

/** A launchable module card in the home launcher. */
export interface ModuleCard {
  id: string;
  label: string;
  ariaLabel: string;
  icon: FluentIcon;
  /** Persona/route hint shown only in the prototype for context. */
  hint: string;
}

/**
 * The full module catalog. The launcher filters this by the caller's
 * entitlements — a module absent from `/me.entitlements` is NEVER rendered
 * (no disabled-but-visible teasers — ux-brief §1.5).
 */
export const MODULE_CATALOG: ModuleCard[] = [
  {
    id: "assigned-work",
    label: "Assigned Work",
    ariaLabel: "Open Assigned Work — your matters and documents",
    icon: BriefcaseRegular,
    hint: "Outside counsel · R1 parity",
  },
  {
    id: "legal-front-door",
    label: "Legal Front Door",
    ariaLabel: "Open Legal Front Door — submit an NDA or policy request",
    icon: DocumentAddRegular,
    hint: "Internal employee · typed intake",
  },
  {
    id: "policy-library",
    label: "Policy Library",
    ariaLabel: "Open the Policy & Procedures library — browse and read policies",
    icon: LibraryRegular,
    hint: "P&P library · browse + request (FR-25)",
  },
  {
    id: "assistant",
    label: "Ask Legal",
    ariaLabel: "Open the Q&A assistant — grounded answers and quick requests",
    icon: SparkleRegular,
    // WORKFORCE-INTERNAL ONLY (FR-26 refined): never shown to outside-counsel
    // (CIAM). Gated in entitledModules() by plane. Messages (FR-27) is no longer
    // a top-level card — it is a tab inside the Legal Front Door.
    hint: "AI assistant · instant, non-authoritative · internal only (FR-26)",
  },
  {
    id: "e-billing",
    label: "E-Billing",
    ariaLabel: "Open E-Billing",
    icon: MoneyRegular,
    hint: "R3 — not yet entitled to anyone",
  },
];

/** Mock `/me` payload — the server-truth entitlement list (Tier 1). */
export interface MeResponse {
  displayName: string;
  email: string;
  plane: "workforce" | "ciam";
  /** Module ids this caller is entitled to (server-enforced in production). */
  entitlements: string[];
}

/** Named entitlement scenarios exercised by the prototype state harness. */
export type EntitlementScenario =
  | "entitled-ab"
  | "entitled-all"
  | "none"
  | "loading"
  | "error";

export const ENTITLEMENT_SCENARIOS: Record<
  Exclude<EntitlementScenario, "loading" | "error">,
  MeResponse
> = {
  "entitled-ab": {
    displayName: "Dana Okafor",
    email: "dana.okafor@partner-firm.example",
    plane: "ciam",
    // Outside counsel (CIAM). Entitled to the Front Door + Policy Library, but
    // NOT "Ask Legal" — that assistant is workforce-internal only (FR-26
    // refined; also enforced by plane in entitledModules). Messages is now a
    // Front Door tab, not a card. No e-billing (R3).
    entitlements: ["assigned-work", "legal-front-door", "policy-library"],
  },
  "entitled-all": {
    displayName: "Sam Rivera",
    email: "sam.rivera@contoso.example",
    plane: "workforce",
    // Internal employee (workforce) — sees "Ask Legal" (internal-only AI).
    entitlements: [
      "assigned-work",
      "legal-front-door",
      "policy-library",
      "assistant",
      "e-billing",
    ],
  },
  none: {
    displayName: "Jordan Lee",
    email: "jordan.lee@newpartner.example",
    plane: "ciam",
    // No entitlements yet → graceful empty-state (not blank, not error).
    entitlements: [],
  },
};

/**
 * Simulated `/me` fetch. Resolves after a short delay (to show the loading
 * state) or rejects (to show the error state). `loading` never resolves so the
 * spinner stays visible for review.
 */
export function fetchMe(scenario: EntitlementScenario): Promise<MeResponse> {
  return new Promise((resolve, reject) => {
    if (scenario === "loading") {
      return; // never settles — parks the surface in its loading state
    }
    window.setTimeout(() => {
      if (scenario === "error") {
        reject(new Error("Unable to reach the entitlement service (/me)."));
        return;
      }
      resolve(ENTITLEMENT_SCENARIOS[scenario]);
    }, 600);
  });
}

/**
 * Modules that are WORKFORCE-INTERNAL only — never surfaced to the CIAM /
 * outside-counsel plane even if present in the entitlement list. "Ask Legal"
 * (FR-26 refined) is internal-only: an instant, non-authoritative AI assistant.
 */
const WORKFORCE_ONLY_MODULES = new Set<string>(["assistant"]);

/**
 * Resolve the entitled subset of the catalog, preserving catalog order.
 * `plane` gates workforce-internal-only modules so the outside-counsel (CIAM)
 * persona never sees the "Ask Legal" card (FR-26 refined).
 */
export function entitledModules(
  entitlements: string[],
  plane: MeResponse["plane"],
): ModuleCard[] {
  const set = new Set(entitlements);
  return MODULE_CATALOG.filter(
    (m) =>
      set.has(m.id) &&
      (plane === "workforce" || !WORKFORCE_ONLY_MODULES.has(m.id)),
  );
}
