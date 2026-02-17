import { useMemo, useState } from 'react';
import {
  makeStyles,
  tokens,
  Card,
  Text,
  Caption1,
  Subtitle2,
  Badge,
  Dropdown,
  Option,
  Divider,
  Table,
  TableHeader,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  Tooltip,
} from '@fluentui/react-components';
import { iconComponentMap } from '../data/icon-thumbnail-map';
import type { IconRequirement, IconCategory } from '../data/types';

interface InventoryTabProps {
  requirements: IconRequirement[];
}

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  toolbar: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    alignItems: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: tokens.spacingHorizontalM,
  },
  iconCard: {
    padding: tokens.spacingVerticalM,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalS,
  },
  iconPreview: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalM,
    height: '48px',
  },
  iconRegular: {
    fontSize: '20px',
    color: tokens.colorNeutralForeground1,
  },
  iconFilled: {
    fontSize: '20px',
    color: tokens.colorBrandForeground1,
  },
  iconName: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    textAlign: 'center',
  },
  filePath: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    textAlign: 'center',
    wordBreak: 'break-all',
  },
  sectionTitle: {
    padding: `${tokens.spacingVerticalS} 0`,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: tokens.spacingVerticalXXXL,
    gap: tokens.spacingVerticalS,
    color: tokens.colorNeutralForeground3,
  },
  tableSection: {
    marginTop: tokens.spacingVerticalL,
  },
  monoCell: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
  },
  pathCell: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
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
  svgThumbnail: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '20px',
    height: '20px',
  },
});

type ViewMode = 'grid' | 'table';

export const InventoryTab: React.FC<InventoryTabProps> = ({ requirements: iconRequirements }) => {
  const styles = useStyles();
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [categoryFilter, setCategoryFilter] = useState<IconCategory | 'All'>('All');

  const assigned = useMemo(() => {
    return iconRequirements.filter(r => r.currentIcon);
  }, [iconRequirements]);

  const unassigned = useMemo(() => {
    return iconRequirements.filter(r => !r.currentIcon);
  }, [iconRequirements]);

  const filtered = useMemo(() => {
    if (categoryFilter === 'All') return assigned;
    return assigned.filter(r => r.category === categoryFilter);
  }, [assigned, categoryFilter]);

  const renderThumbnail = (req: IconRequirement): { regular?: React.ReactElement; filled?: React.ReactElement } | undefined => {
    // SVG content stored inline
    if (req.svgContent) {
      return {
        regular: (
          <span
            className={styles.svgThumbnail}
            dangerouslySetInnerHTML={{ __html: req.svgContent }}
          />
        ),
      };
    }
    // Fluent React component
    if (req.currentIcon && iconComponentMap[req.currentIcon]) {
      return iconComponentMap[req.currentIcon];
    }
    // Custom SVG (sprk_ prefix)
    if (req.currentIcon?.startsWith('sprk_')) {
      return {
        regular: (
          <Tooltip content={req.currentIcon} relationship="label">
            <span className={styles.thumbnailPlaceholder}>
              <Caption1>S</Caption1>
            </span>
          </Tooltip>
        ),
      };
    }
    return undefined;
  };

  return (
    <div className={styles.root}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <Subtitle2>Icon Inventory</Subtitle2>
        <Badge appearance="filled" color="success">
          {assigned.length} assigned
        </Badge>
        <Badge appearance="filled" color="danger">
          {unassigned.length} unassigned
        </Badge>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: tokens.spacingHorizontalS }}>
          <Dropdown
            placeholder="Category"
            value={categoryFilter}
            onOptionSelect={(_e, data) =>
              setCategoryFilter((data.optionValue as IconCategory | 'All') ?? 'All')
            }
          >
            <Option value="All">All Categories</Option>
            <Option value="Navigation">Navigation</Option>
            <Option value="Entity">Entity</Option>
            <Option value="Action">Action</Option>
            <Option value="Status">Status</Option>
          </Dropdown>
          <Dropdown
            placeholder="View"
            value={viewMode === 'grid' ? 'Grid' : 'Table'}
            onOptionSelect={(_e, data) =>
              setViewMode(data.optionValue === 'table' ? 'table' : 'grid')
            }
          >
            <Option value="grid">Grid</Option>
            <Option value="table">Table</Option>
          </Dropdown>
        </div>
      </div>

      <Divider />

      {/* Assigned Icons */}
      {viewMode === 'grid' ? (
        <div className={styles.grid}>
          {filtered.map(req => {
            const icons = renderThumbnail(req);
            return (
              <Card key={req.id} className={styles.iconCard}>
                <div className={styles.iconPreview}>
                  {icons?.regular && (
                    <span className={styles.iconRegular}>{icons.regular}</span>
                  )}
                  {icons?.filled && (
                    <span className={styles.iconFilled}>{icons.filled}</span>
                  )}
                  {!icons && (
                    <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                      (custom SVG)
                    </Caption1>
                  )}
                </div>
                <Text weight="semibold" size={200}>
                  {req.name}
                </Text>
                <Caption1 className={styles.iconName}>
                  {req.fluentName ?? req.currentIcon}
                </Caption1>
                {req.localPath && (
                  <Caption1 className={styles.filePath}>
                    {req.localPath}
                  </Caption1>
                )}
                <div style={{ display: 'flex', gap: tokens.spacingHorizontalXS }}>
                  <Badge appearance="outline" size="small">
                    {req.category}
                  </Badge>
                  <Badge appearance="outline" size="small">
                    20px
                  </Badge>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell style={{ width: '36px' }}>{/* icon */}</TableHeaderCell>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Fluent File</TableHeaderCell>
              <TableHeaderCell>Local Path</TableHeaderCell>
              <TableHeaderCell>Category</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(req => {
              const icons = renderThumbnail(req);
              return (
                <TableRow key={req.id}>
                  <TableCell>
                    <span className={styles.iconRegular}>
                      {icons?.regular ?? '—'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Text weight="semibold">{req.name}</Text>
                  </TableCell>
                  <TableCell>
                    <Text className={styles.monoCell}>
                      {req.fluentName ?? req.currentIcon ?? '—'}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <Text className={styles.pathCell}>
                      {req.localPath ?? '—'}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <Badge appearance="outline" size="small">
                      {req.category}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {/* Unassigned section */}
      {unassigned.length > 0 && (
        <div className={styles.tableSection}>
          <Subtitle2 className={styles.sectionTitle}>
            Unassigned Icons ({unassigned.length})
          </Subtitle2>
          <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
            These items need icons. Use the Browse tab and the FluentUI Icons MCP to find suitable icons.
          </Caption1>
          <Table style={{ marginTop: tokens.spacingVerticalS }}>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Category</TableHeaderCell>
                <TableHeaderCell>Target Path</TableHeaderCell>
                <TableHeaderCell>Description</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {unassigned.map(req => (
                <TableRow key={req.id}>
                  <TableCell>
                    <Text weight="semibold">{req.name}</Text>
                  </TableCell>
                  <TableCell>
                    <Badge appearance="outline" size="small">
                      {req.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Text className={styles.pathCell}>
                      {req.localPath ?? '—'}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <Caption1>{req.description}</Caption1>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
