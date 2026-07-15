/**
 * Communication default preset (email-communication-solution-r4 W4).
 *
 * A curated cross-section of `sprk_communication` records covering every
 * `sprk_associationstatus` (Resolved / Suggested / Pending Review / Ambiguous)
 * and channel (Email / Teams / SMS / Notification), each carrying a realistic
 * task-015-shaped `sprk_associationprovenance` payload — including an Ambiguous
 * record with two competing high-confidence matter candidates for the tie-break
 * design. Feeds the Communication Code Page shell + the (to-be-designed)
 * association review surface + triage view.
 */

import { seedSprkCommunications } from "../factories/sprk_communication";
import type { SeedStore } from "../../mocks/xrm";

export function communicationDefault(): SeedStore {
  return {
    records: {
      sprk_communication: seedSprkCommunications(),
    },
  };
}
