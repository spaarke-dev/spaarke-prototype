/**
 * Smart To Do default preset.
 *
 * 15 todos spread evenly across Today/Tomorrow/Future buckets, with realistic
 * legal-domain titles. Tuned to exercise the widget's:
 *
 * - 3 bucket columns (Today / Tomorrow / Future) — all populated
 * - Color tints (R4-103 — red/yellow/green semantic tokens)
 * - Multi-select (R4-102)
 * - Drag-drop between columns (R4-102)
 * - Pin functionality (R4-102 — at least one todo is pre-pinned)
 * - Status code variation (Open + In Progress; no Completed in active view)
 * - Priority score sort (descending)
 */

import { seedSprkTodos } from "../factories/sprk_todo";
import { seedSprkContacts } from "../factories/sprk_contact";
import type { SeedStore } from "../../mocks/xrm";

export function smartTodoDefault(): SeedStore {
  return {
    records: {
      // UAT 2026-06-19 — seed sprk_contact for the assigned-to migration.
      // The widget + Code Page resolve current user → sprk_contact at mount
      // via useCurrentContactId; this seed makes that resolution succeed.
      sprk_contact: seedSprkContacts(),
      sprk_todo: seedSprkTodos(15),
    },
  };
}
