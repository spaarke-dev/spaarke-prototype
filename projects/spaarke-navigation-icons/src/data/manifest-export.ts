import type { IconManifest, IconManifestEntry } from './types';

/** Recompute category counts from current icon entries */
function computeCategories(
  icons: IconManifestEntry[],
): Record<string, { count: number; directory: string }> {
  const dirMap: Record<string, string> = {
    navigation: 'icons/nav/',
    entity: 'icons/entity/',
    command: 'icons/cmd/',
    status: 'icons/status/',
  };
  const categories: Record<string, { count: number; directory: string }> = {};
  for (const icon of icons) {
    const key = icon.usageType;
    if (!categories[key]) {
      categories[key] = { count: 0, directory: dirMap[key] ?? `icons/${key}/` };
    }
    categories[key].count++;
  }
  return categories;
}

/** Download the full manifest JSON with current statuses */
export function downloadManifest(icons: IconManifestEntry[]): void {
  const manifest: IconManifest & { $schema: string; source: string; standardSize: number; standardStyle: string } = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    version: '2.0.0',
    generatedAt: new Date().toISOString().split('T')[0],
    source: 'FluentUI Icons (https://github.com/microsoft/fluentui-system-icons)',
    standardSize: 20,
    standardStyle: 'Regular',
    totalIcons: icons.length,
    categories: computeCategories(icons),
    icons,
  };

  const json = JSON.stringify(manifest, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'icon-manifest.json';
  a.click();
  URL.revokeObjectURL(url);
}
