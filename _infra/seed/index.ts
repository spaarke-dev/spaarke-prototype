/**
 * Seed presets registry — named scenarios for prototype harnesses.
 *
 * Each preset returns a `SeedStore` ready to pass to `installMocks({seed})`.
 * Add new presets here as new projects need them.
 */

import type { SeedStore } from "../mocks/xrm";
import { smartTodoDefault } from "./presets/smart-todo-default";

export type SeedPresetName = "smart-todo-default" | "empty";

export function createSeed(preset: SeedPresetName): SeedStore {
  switch (preset) {
    case "smart-todo-default":
      return smartTodoDefault();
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
export { makeSprkTodo, seedSprkTodos, installSprkTodos } from "./factories/sprk_todo";
export type { SprkTodoOverrides } from "./factories/sprk_todo";
export type { SeedStore };
