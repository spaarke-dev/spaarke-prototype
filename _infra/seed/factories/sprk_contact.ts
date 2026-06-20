/**
 * sprk_contact (Person) factory.
 *
 * UAT 2026-06-19 — added to support the migrated `sprk_todo.sprk_assignedto`
 * Contact lookup. The Code Page + widget resolve their "Assigned to Me"
 * filter via:
 *
 *   1. Get current systemuser GUID (Xrm.Utility.getGlobalContext().userSettings.userId)
 *   2. Query sprk_contact where `_sprk_systemuser_value eq <userId>`
 *      → returns the prototype contact record
 *   3. Use that contact's GUID for the sprk_todo.sprk_assignedto filter
 *
 * The default seed creates ONE contact linked to the prototype user, so
 * the harness's `useCurrentContactId` hook resolves to a known GUID and the
 * Assigned to Me filter on sprk_todo matches the seeded todos.
 *
 * # Sandbox-only
 *
 * This factory lives in spaarke-prototype/_infra/. Production code never
 * imports from here. The data is mock-only.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import type { SeedStore } from "../../mocks/xrm";

// Canonical prototype contact GUID — used by the seed sprk_todo records'
// sprk_assignedto + linked to the prototype user systemuser GUID.
export const PROTOTYPE_CONTACT_ID = "00000000-0000-0000-0000-0000000000c0";
export const PROTOTYPE_USER_ID = "00000000-0000-0000-0000-000000000001";

export interface SprkContactOverrides {
  sprk_contactid?: string;
  sprk_name?: string;
  sprk_email?: string;
  sprk_systemuser?: string; // lookup GUID to systemuser
  createdon?: string;
  modifiedon?: string;
}

function generateGuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function makeSprkContact(overrides: SprkContactOverrides = {}): any {
  const now = new Date();
  return {
    sprk_contactid: overrides.sprk_contactid ?? generateGuid(),
    sprk_name: overrides.sprk_name ?? "Prototype Contact",
    sprk_email: overrides.sprk_email ?? "prototype.contact@spaarke.local",
    sprk_systemuser: overrides.sprk_systemuser ?? PROTOTYPE_USER_ID,
    createdon: overrides.createdon ?? now.toISOString(),
    modifiedon: overrides.modifiedon ?? now.toISOString(),
  };
}

/**
 * Seed the canonical "current user's contact" record so useCurrentContactId
 * resolves to PROTOTYPE_CONTACT_ID. Single record sufficient for the harness;
 * extend with more contacts for multi-person assignment scenarios.
 */
export function seedSprkContacts(): any[] {
  return [
    makeSprkContact({
      sprk_contactid: PROTOTYPE_CONTACT_ID,
      sprk_name: "Prototype User",
      sprk_email: "prototype.user@spaarke.local",
      sprk_systemuser: PROTOTYPE_USER_ID,
    }),
  ];
}

export function installSprkContacts(store: SeedStore): void {
  if (!store.records.sprk_contact) {
    store.records.sprk_contact = [];
  }
  store.records.sprk_contact.push(...seedSprkContacts());
}
