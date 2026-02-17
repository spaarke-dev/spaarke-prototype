export type IconCategory = 'Navigation' | 'Entity' | 'Action' | 'Status';
export type RequirementStatus = 'Draft' | 'Approved' | 'Deployed' | 'Rejected';
export type IconStyle = 'Regular' | 'Filled';
export type IconSize = 16 | 20 | 24 | 28 | 32 | 48;
export type UsageType = 'entity' | 'navigation' | 'command' | 'status';

export interface IconCandidate {
  name: string;
  style: IconStyle;
  size: IconSize;
  svgContent?: string;
  notes?: string;
}

export interface IconRequirement {
  id: string;
  name: string;
  category: IconCategory;
  description: string;
  /** Fluent UI React component name, e.g. 'Home20Regular' */
  currentIcon?: string;
  currentSize?: IconSize;
  /** Fluent UI icon file name, e.g. 'ic_fluent_home_20_regular.svg' */
  fluentName?: string;
  /** Repo-relative path to the stored SVG, e.g. 'src/assets/icons/nav/home.svg' */
  localPath?: string;
  /** Raw SVG content for inline thumbnail rendering */
  svgContent?: string;
  candidates: IconCandidate[];
  selectedIcon?: string;
  status: RequirementStatus;
}

export interface DataverseMapping {
  requirementId: string;
  entityLogicalName?: string;
  webResourceName?: string;
  usageType: UsageType;
}

export interface IconInventoryEntry {
  requirementId: string;
  iconName: string;
  style: IconStyle;
  sizes: IconSize[];
  svgContent: Record<number, string>;
  dataverseMapping?: DataverseMapping;
}

/** A single entry in icon-manifest.json — the single source of truth */
export interface IconManifestEntry {
  id: string;
  name: string;
  category: IconCategory;
  description: string;
  fluentComponent: string;
  fluentSvgName: string;
  localPath: string;
  webResourceName: string;
  usageType: UsageType;
  entityLogicalName: string | null;
  status: RequirementStatus;
}

/** Top-level shape of icon-manifest.json */
export interface IconManifest {
  version: string;
  generatedAt: string;
  totalIcons: number;
  categories: Record<string, { count: number; directory: string }>;
  icons: IconManifestEntry[];
}
