/**
 * Seed presets registry — named scenarios for prototype harnesses.
 *
 * Each preset returns a `SeedStore` ready to pass to `installMocks({seed})`.
 * Add new presets here as new projects need them.
 */

import type { SeedStore } from "../mocks/xrm";
import { smartTodoDefault } from "./presets/smart-todo-default";
import { communicationDefault } from "./presets/communication-default";

export type SeedPresetName = "smart-todo-default" | "communication-default" | "empty";

export function createSeed(preset: SeedPresetName): SeedStore {
  switch (preset) {
    case "smart-todo-default":
      return smartTodoDefault();
    case "communication-default":
      return communicationDefault();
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
export { makeSprkTodo, seedSprkTodos, installSprkTodos } from "./factories/sprk_todo";
export type { SprkTodoOverrides } from "./factories/sprk_todo";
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
