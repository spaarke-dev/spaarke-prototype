import { useMemo, useState } from 'react';
import {
  makeStyles,
  tokens,
  Card,
  Text,
  Caption1,
  Subtitle2,
  Body1,
  Badge,
  Button,
  Divider,
  Table,
  TableHeader,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  TabList,
  Tab,
  Tooltip,
  type SelectTabData,
  type SelectTabEvent,
  type BadgeProps,
} from '@fluentui/react-components';
import {
  ArrowExportRegular,
  DocumentRegular,
  LinkRegular,
  ArrowDownloadRegular,
  ArrowResetRegular,
} from '@fluentui/react-icons';
import { iconThumbnailMap } from '../data/icon-thumbnail-map';
import type { IconRequirement, DataverseMapping, RequirementStatus } from '../data/types';

interface ExportTabProps {
  requirements: IconRequirement[];
  mappings: DataverseMapping[];
  onDownloadManifest: () => void;
  onResetStatuses: () => void;
}

type SubTab = 'mappings' | 'webresources' | 'sitemap';

const statusColorMap: Record<RequirementStatus, BadgeProps['color']> = {
  Draft: 'warning',
  Approved: 'brand',
  Deployed: 'success',
  Rejected: 'danger',
};

const statusLabelMap: Record<RequirementStatus, string> = {
  Draft: 'Draft',
  Approved: 'Approved',
  Deployed: 'Deployed',
  Rejected: 'Rejected',
};

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  summaryRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    flexWrap: 'wrap',
  },
  summaryCard: {
    flex: '1 1 160px',
    padding: tokens.spacingVerticalM,
    textAlign: 'center',
  },
  summaryValue: {
    display: 'block',
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightHero700,
  },
  summaryLabel: {
    display: 'block',
    color: tokens.colorNeutralForeground3,
  },
  codeBlock: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    backgroundColor: tokens.colorNeutralBackground3,
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'auto',
    maxHeight: '400px',
    whiteSpace: 'pre',
    lineHeight: '1.5',
  },
  monoCell: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
  },
  actionBar: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    alignItems: 'center',
  },
  infoCard: {
    padding: tokens.spacingVerticalM,
  },
  subTabBar: {
    marginBottom: tokens.spacingVerticalM,
  },
  thumbnailIcon: {
    fontSize: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: tokens.colorNeutralForeground1,
  },
  thumbnailPlaceholder: {
    width: '20px',
    height: '20px',
    borderRadius: tokens.borderRadiusSmall,
    backgroundColor: tokens.colorNeutralBackground3,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deployedRow: {
    opacity: 0.6,
  },
});

export const ExportTab: React.FC<ExportTabProps> = ({
  requirements,
  mappings,
  onDownloadManifest,
  onResetStatuses,
}) => {
  const styles = useStyles();
  const [subTab, setSubTab] = useState<SubTab>('mappings');

  const onSubTabSelect = (_event: SelectTabEvent, data: SelectTabData) => {
    setSubTab(data.value as SubTab);
  };

  const entityMappings = useMemo(
    () => mappings.filter(m => m.usageType === 'entity'),
    [mappings],
  );
  const navMappings = useMemo(
    () => mappings.filter(m => m.usageType === 'navigation'),
    [mappings],
  );
  const cmdMappings = useMemo(
    () => mappings.filter(m => m.usageType === 'command'),
    [mappings],
  );
  const statusMappings = useMemo(
    () => mappings.filter(m => m.usageType === 'status'),
    [mappings],
  );

  const approvedCount = useMemo(
    () => requirements.filter(r => r.status === 'Approved').length,
    [requirements],
  );
  const deployedCount = useMemo(
    () => requirements.filter(r => r.status === 'Deployed').length,
    [requirements],
  );
  const draftCount = useMemo(
    () => requirements.filter(r => r.status === 'Draft').length,
    [requirements],
  );
  const rejectedCount = useMemo(
    () => requirements.filter(r => r.status === 'Rejected').length,
    [requirements],
  );

  // Only include Approved icons in generated XML (not Deployed, not Draft, not Rejected)
  const exportableMappings = useMemo(
    () =>
      mappings.filter(m => {
        const req = requirements.find(r => r.id === m.requirementId);
        return req && req.status === 'Approved';
      }),
    [requirements, mappings],
  );

  const exportableEntityMappings = useMemo(
    () => exportableMappings.filter(m => m.usageType === 'entity'),
    [exportableMappings],
  );
  const exportableNavMappings = useMemo(
    () => exportableMappings.filter(m => m.usageType === 'navigation'),
    [exportableMappings],
  );

  const renderThumbnail = (req: IconRequirement | undefined) => {
    if (!req) {
      return (
        <span className={styles.thumbnailPlaceholder}>
          <Caption1>&mdash;</Caption1>
        </span>
      );
    }
    if (req.svgContent) {
      return (
        <Tooltip content={req.currentIcon ?? req.name} relationship="label">
          <span
            className={styles.thumbnailIcon}
            dangerouslySetInnerHTML={{ __html: req.svgContent }}
          />
        </Tooltip>
      );
    }
    if (req.currentIcon && iconThumbnailMap[req.currentIcon]) {
      return (
        <Tooltip content={req.currentIcon} relationship="label">
          <span className={styles.thumbnailIcon}>
            {iconThumbnailMap[req.currentIcon]}
          </span>
        </Tooltip>
      );
    }
    return (
      <span className={styles.thumbnailPlaceholder}>
        <Caption1>&mdash;</Caption1>
      </span>
    );
  };

  // Generate web resource XML snippet — only for Approved (not Deployed) icons
  const webResourceXml = useMemo(() => {
    if (exportableEntityMappings.length === 0) {
      return '<!-- No approved entity icons ready for export. Deployed icons are excluded. -->';
    }
    return exportableEntityMappings
      .map(m => {
        const req = requirements.find(r => r.id === m.requirementId);
        return `<!-- ${req?.name ?? m.requirementId} (${req?.currentIcon ?? ''}) -->
<WebResource>
  <Name>${m.webResourceName}</Name>
  <DisplayName>${req?.name ?? m.entityLogicalName} Icon</DisplayName>
  <Type>11</Type><!-- SVG -->
  <Description>Fluent UI icon for ${m.entityLogicalName}</Description>
</WebResource>`;
      })
      .join('\n\n');
  }, [exportableEntityMappings, requirements]);

  // Generate sitemap icon XML snippet — only for Approved (not Deployed) icons
  const sitemapXml = useMemo(() => {
    if (exportableNavMappings.length === 0) {
      return '<!-- No approved navigation icons ready for export. Deployed icons are excluded. -->';
    }
    return exportableNavMappings
      .map(m => {
        const req = requirements.find(r => r.id === m.requirementId);
        return `<SubArea Id="${req?.id ?? m.requirementId}"
  Entity="${m.entityLogicalName ?? ''}"
  Title="${req?.name ?? ''}"
  Icon="$webresource:${m.webResourceName}" />`;
      })
      .join('\n');
  }, [exportableNavMappings, requirements]);

  return (
    <div className={styles.root}>
      {/* Manifest Actions */}
      <div className={styles.actionBar}>
        <Button
          appearance="primary"
          icon={<ArrowDownloadRegular />}
          onClick={onDownloadManifest}
        >
          Download Manifest
        </Button>
        <Button
          appearance="subtle"
          icon={<ArrowResetRegular />}
          onClick={onResetStatuses}
        >
          Reset Cached Statuses
        </Button>
        <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
          Statuses persist in browser storage. Download manifest to save permanently.
        </Caption1>
      </div>

      {/* Summary */}
      <div className={styles.summaryRow}>
        <Card className={styles.summaryCard}>
          <Text className={styles.summaryValue}>{approvedCount}</Text>
          <Caption1 className={styles.summaryLabel}>Approved</Caption1>
        </Card>
        <Card className={styles.summaryCard}>
          <Text className={styles.summaryValue}>{deployedCount}</Text>
          <Caption1 className={styles.summaryLabel}>Deployed</Caption1>
        </Card>
        <Card className={styles.summaryCard}>
          <Text className={styles.summaryValue}>{draftCount}</Text>
          <Caption1 className={styles.summaryLabel}>Draft</Caption1>
        </Card>
        <Card className={styles.summaryCard}>
          <Text className={styles.summaryValue}>{rejectedCount}</Text>
          <Caption1 className={styles.summaryLabel}>Rejected</Caption1>
        </Card>
        <Card className={styles.summaryCard}>
          <Text className={styles.summaryValue}>{exportableEntityMappings.length}</Text>
          <Caption1 className={styles.summaryLabel}>Entity Icons Ready</Caption1>
        </Card>
        <Card className={styles.summaryCard}>
          <Text className={styles.summaryValue}>{exportableNavMappings.length}</Text>
          <Caption1 className={styles.summaryLabel}>Nav Icons Ready</Caption1>
        </Card>
      </div>

      {/* Info Card */}
      <Card className={styles.infoCard}>
        <Subtitle2>Dataverse Export Workflow</Subtitle2>
        <Divider style={{ margin: `${tokens.spacingVerticalS} 0` }} />
        <Body1>
          Only <strong>Approved</strong> icons appear in the generated XML.
          <strong> Deployed</strong> icons are excluded (already in Dataverse).
          Go to the Requirements tab to review and change statuses.
        </Body1>
        <ol style={{ paddingLeft: tokens.spacingHorizontalL, lineHeight: '1.8' }}>
          <li><strong>Draft</strong> — new/proposed icons under evaluation</li>
          <li><strong>Approved</strong> — reviewed and accepted, included in export XML</li>
          <li><strong>Deployed</strong> — already pushed to Dataverse, excluded from export</li>
          <li><strong>Rejected</strong> — not accepted, excluded from export</li>
        </ol>
      </Card>

      {/* Sub tabs */}
      <div className={styles.subTabBar}>
        <TabList selectedValue={subTab} onTabSelect={onSubTabSelect}>
          <Tab icon={<LinkRegular />} value="mappings">
            Entity Mappings
          </Tab>
          <Tab icon={<DocumentRegular />} value="webresources">
            Web Resources XML
            {exportableEntityMappings.length > 0 && (
              <Badge appearance="filled" color="brand" size="small" style={{ marginLeft: 6 }}>
                {exportableEntityMappings.length}
              </Badge>
            )}
          </Tab>
          <Tab icon={<ArrowExportRegular />} value="sitemap">
            Sitemap XML
            {exportableNavMappings.length > 0 && (
              <Badge appearance="filled" color="brand" size="small" style={{ marginLeft: 6 }}>
                {exportableNavMappings.length}
              </Badge>
            )}
          </Tab>
        </TabList>
      </div>

      {/* Entity Mappings Table */}
      {subTab === 'mappings' && (
        <>
          <Subtitle2>Entity Icon Mappings</Subtitle2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHeaderCell style={{ width: '36px' }}>{/* icon */}</TableHeaderCell>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Logical Name</TableHeaderCell>
                <TableHeaderCell>Web Resource</TableHeaderCell>
                <TableHeaderCell>Usage</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mappings.map(mapping => {
                const req = requirements.find(r => r.id === mapping.requirementId);
                const isDeployed = req?.status === 'Deployed';
                return (
                  <TableRow
                    key={mapping.requirementId}
                    className={isDeployed ? styles.deployedRow : undefined}
                  >
                    <TableCell>
                      {renderThumbnail(req)}
                    </TableCell>
                    <TableCell>
                      <Text weight="semibold">{req?.name ?? mapping.requirementId}</Text>
                    </TableCell>
                    <TableCell>
                      <Text className={styles.monoCell}>
                        {mapping.entityLogicalName ?? '—'}
                      </Text>
                    </TableCell>
                    <TableCell>
                      <Text className={styles.monoCell}>
                        {mapping.webResourceName}
                      </Text>
                    </TableCell>
                    <TableCell>
                      <Badge appearance="outline" size="small">
                        {mapping.usageType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {req ? (
                        <Badge
                          appearance="filled"
                          color={statusColorMap[req.status]}
                          size="small"
                        >
                          {statusLabelMap[req.status]}
                        </Badge>
                      ) : (
                        <Badge appearance="filled" color="warning" size="small">
                          Unknown
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className={styles.actionBar}>
            <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
              {entityMappings.length} entity + {navMappings.length} navigation +{' '}
              {cmdMappings.length} command + {statusMappings.length} status ={' '}
              {mappings.length} total mappings
            </Caption1>
          </div>
        </>
      )}

      {/* Web Resources XML */}
      {subTab === 'webresources' && (
        <>
          <div className={styles.actionBar}>
            <Subtitle2>Web Resource Definitions</Subtitle2>
            <Button
              appearance="primary"
              icon={<ArrowExportRegular />}
              onClick={() => navigator.clipboard.writeText(webResourceXml)}
              disabled={exportableEntityMappings.length === 0}
            >
              Copy XML
            </Button>
          </div>
          <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
            {exportableEntityMappings.length > 0
              ? `${exportableEntityMappings.length} approved entity icon(s) ready for export. Deployed icons are excluded.`
              : 'No approved entity icons ready for export. Deployed icons are excluded.'}
          </Caption1>
          <pre className={styles.codeBlock}>{webResourceXml}</pre>
        </>
      )}

      {/* Sitemap XML */}
      {subTab === 'sitemap' && (
        <>
          <div className={styles.actionBar}>
            <Subtitle2>Sitemap Icon References</Subtitle2>
            <Button
              appearance="primary"
              icon={<ArrowExportRegular />}
              onClick={() => navigator.clipboard.writeText(sitemapXml)}
              disabled={exportableNavMappings.length === 0}
            >
              Copy XML
            </Button>
          </div>
          <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
            {exportableNavMappings.length > 0
              ? `${exportableNavMappings.length} approved navigation icon(s) ready. Deployed icons are excluded.`
              : 'No approved navigation icons ready for export. Deployed icons are excluded.'}
          </Caption1>
          <pre className={styles.codeBlock}>{sitemapXml}</pre>
        </>
      )}
    </div>
  );
};
