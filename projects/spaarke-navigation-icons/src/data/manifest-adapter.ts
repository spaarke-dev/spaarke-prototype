import type {
  IconManifest,
  IconManifestEntry,
  IconRequirement,
  DataverseMapping,
  RequirementStatus,
} from './types';
import { loadPersistedStatuses } from './manifest-persistence';

/** Convert a manifest entry to the IconRequirement shape consumed by components */
export function manifestEntryToRequirement(entry: IconManifestEntry): IconRequirement {
  return {
    id: entry.id,
    name: entry.name,
    category: entry.category,
    description: entry.description,
    currentIcon: entry.fluentComponent,
    currentSize: 20,
    fluentName: entry.fluentSvgName,
    localPath: entry.localPath,
    candidates: [],
    status: entry.status,
  };
}

/** Convert a manifest entry to the DataverseMapping shape */
export function manifestEntryToMapping(entry: IconManifestEntry): DataverseMapping {
  return {
    requirementId: entry.id,
    entityLogicalName: entry.entityLogicalName ?? undefined,
    webResourceName: entry.webResourceName,
    usageType: entry.usageType,
  };
}

/** Load manifest icons with localStorage status overrides applied */
export function loadManifestWithPersistedStatuses(
  manifest: IconManifest,
): IconManifestEntry[] {
  const persisted = loadPersistedStatuses();
  if (!persisted) return manifest.icons;

  return manifest.icons.map(icon => {
    const savedStatus = persisted[icon.id] as RequirementStatus | undefined;
    return savedStatus ? { ...icon, status: savedStatus } : icon;
  });
}

/** Convert full manifest to requirements array (with persisted statuses) */
export function manifestToRequirements(manifest: IconManifest): IconRequirement[] {
  const entries = loadManifestWithPersistedStatuses(manifest);
  return entries.map(manifestEntryToRequirement);
}

/** Convert full manifest to mappings array */
export function manifestToMappings(manifest: IconManifest): DataverseMapping[] {
  return manifest.icons.map(manifestEntryToMapping);
}
