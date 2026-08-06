/**
 * Seed presets registry — named scenarios for prototype harnesses.
 *
 * Each preset returns a `SeedStore` ready to pass to `installMocks({seed})`.
 * Add new presets here as new projects need them.
 */

import type { SeedStore } from "../mocks/xrm";
import { smartTodoDefault } from "./presets/smart-todo-default";
import { communicationDefault } from "./presets/communication-default";
import { emailR5Uat } from "./presets/email-r5-uat";
import { externalAccessR2Personas } from "./presets/external-access-r2-personas";

export type SeedPresetName =
  | "smart-todo-default"
  | "communication-default"
  | "email-r5-uat"
  | "external-access-r2-personas"
  | "empty";

export function createSeed(preset: SeedPresetName): SeedStore {
  switch (preset) {
    case "smart-todo-default":
      return smartTodoDefault();
    case "communication-default":
      return communicationDefault();
    case "email-r5-uat":
      return emailR5Uat();
    case "external-access-r2-personas":
      return externalAccessR2Personas();
    case "empty":
      return { records: {} };
    default: {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _exhaust: never = preset;
      return { records: {} };
    }
  }
}

export { smartTodoDefault };
export { communicationDefault };
export { emailR5Uat, EMAIL_R5_UAT_IDS } from "./presets/email-r5-uat";
export { makeSprkTodo, seedSprkTodos, installSprkTodos } from "./factories/sprk_todo";
export type { SprkTodoOverrides } from "./factories/sprk_todo";

// ── External Access Platform R2 (FR-07/08/09/13, NFR-08) ──────────────────────
export {
  externalAccessR2Personas,
  EXTERNAL_ACCESS_R2_PERSONAS,
  OUTSIDE_COUNSEL_CONTACT_ID,
  INTERNAL_EMPLOYEE_USER_ID,
  INTERNAL_EMPLOYEE_CONTACT_ID,
  OTHER_EMPLOYEE_CONTACT_ID,
  ADMIN_USER_ID,
} from "./presets/external-access-r2-personas";
export type { PersonaDescriptor } from "./presets/external-access-r2-personas";
export {
  makeSprkServiceRequest,
  seedSprkServiceRequests,
  installSprkServiceRequests,
  REQUEST_TYPE,
  REQUEST_TYPE_LABEL,
  REQUEST_STATUS,
  REQUEST_STATUS_LABEL,
} from "./factories/sprk_servicerequest";
export type { SprkServiceRequestOverrides } from "./factories/sprk_servicerequest";
export {
  MODULE_ID,
  makeModuleEntitlement,
  makeExternalRecordAccess,
  installModuleEntitlements,
  installExternalRecordAccess,
  SAMPLE_PROJECTS,
} from "./factories/access-entitlement";
export type {
  ModuleEntitlementOverrides,
  ExternalRecordAccessOverrides,
  EntitlementPlane,
  EntitlementSource,
} from "./factories/access-entitlement";
export {
  makeSprkCommunication, seedSprkCommunications, installSprkCommunications,
  COMM_TYPE, ASSOC_STATUS,
} from "./factories/sprk_communication";
export type { SprkCommunicationOverrides, ProvenanceDoc, ProvenanceCandidate } from "./factories/sprk_communication";
export type { SeedStore };

// ── Daily Briefing render fixture (spaarke-daily-update-service-r5 task 020) ──
// NOT an Xrm SeedStore — see the docstring in
// `factories/daily-briefing-render.ts` for why this one is registered
// separately from the `createSeed()` switch above (it mocks a BFF fetch
// route, not Xrm.WebApi).
export { makeDailyBriefingMixedItemFixture } from "./factories/daily-briefing-render";
export type {
  NarrateResponseFixture,
  ChannelNarrationFixture,
  NarrativeBulletFixture,
  HighPriorityItemFixture,
  TldrFixture,
} from "./factories/daily-briefing-render";
