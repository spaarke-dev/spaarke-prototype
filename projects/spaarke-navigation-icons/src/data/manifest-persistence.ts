import type { IconManifestEntry, RequirementStatus } from './types';

const STORAGE_KEY = 'spaarke-icon-manifest-statuses';

/** Load persisted status overrides from localStorage */
export function loadPersistedStatuses(): Record<string, RequirementStatus> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Persist current icon statuses to localStorage */
export function persistStatuses(entries: IconManifestEntry[]): void {
  const statuses: Record<string, RequirementStatus> = {};
  for (const entry of entries) {
    statuses[entry.id] = entry.status;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
}

/** Clear all persisted statuses (revert to manifest defaults) */
export function clearPersistedStatuses(): void {
  localStorage.removeItem(STORAGE_KEY);
}
