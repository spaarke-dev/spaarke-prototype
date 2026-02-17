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
import {
  Home20Regular,
  Home20Filled,
  Briefcase20Regular,
  Briefcase20Filled,
  ClipboardTask20Regular,
  ClipboardTask20Filled,
  Receipt20Regular,
  Receipt20Filled,
  CalendarLtr20Regular,
  CalendarLtr20Filled,
  DataTrending20Regular,
  DataTrending20Filled,
  Document20Regular,
  Document20Filled,
  Mail20Regular,
  Mail20Filled,
  Building20Regular,
  Building20Filled,
  People20Regular,
  People20Filled,
  PeopleTeam20Regular,
  PeopleTeam20Filled,
  Add20Regular,
  Edit20Regular,
  Dismiss20Regular,
  ArrowLeft20Regular,
  MoreHorizontal20Regular,
  Search20Regular,
  Settings20Regular,
  QuestionCircle20Regular,
  Call20Regular,
  Navigation20Regular,
  Warning20Regular,
  // Added icons for newly-assigned requirements
  PersonAccounts20Regular,
  PersonAccounts20Filled,
  Book20Regular,
  Book20Filled,
  Gauge20Regular,
  Gauge20Filled,
  Wrench20Regular,
  Wrench20Filled,
  Cube20Regular,
  Cube20Filled,
  TableEdit20Regular,
  TableEdit20Filled,
  Flow20Regular,
  Flow20Filled,
  TaskListSquareLtr20Regular,
  TaskListSquareLtr20Filled,
  CalendarPerson20Regular,
  CalendarPerson20Filled,
  Note20Regular,
  Note20Filled,
  Delete20Regular,
  Save20Regular,
  Filter20Regular,
  ArrowSort20Regular,
  ArrowExportLtr20Regular,
  Print20Regular,
  Share20Regular,
  Attach20Regular,
  PersonAdd20Regular,
  Link20Regular,
  Sparkle20Regular,
  Play20Regular,
  Circle20Regular,
  DismissCircle20Regular,
  Clock20Regular,
  ErrorCircle20Regular,
  CheckmarkCircle20Regular,
  ClockAlarm20Regular,
  Drafts20Regular,
  ArrowSync20Regular,
  BrainCircuit20Regular,
  SearchSparkle20Regular,
  DocumentSearch20Regular,
  BookAdd20Regular,
  Grid20Regular,
  // sprk_ replacements
  ArrowClockwise20Regular,
  DesktopArrowRight20Regular,
  Globe20Regular,
  PeopleSync20Regular,
  CircleHalfFill20Regular,
  WeatherMoon20Regular,
  WeatherSunny20Regular,
  PaintBrush20Regular,
  // New entity icons
  FlashPlay20Regular,
  Lightbulb20Regular,
  BookOpen20Regular,
  Toolbox20Regular,
  ClipboardDataBar20Regular,
  Tag20Regular,
  ShieldLock20Regular,
  BookTemplate20Regular,
  Database20Regular,
  ChartMultiple20Regular,
  CalendarStar20Regular,
  Collections20Regular,
  ArrowsBidirectional20Regular,
  BranchFork20Regular,
  DocumentBulletList20Regular,
  DataBarVertical20Regular,
  DataPie20Regular,
} from '@fluentui/react-icons';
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

// Map icon names to their 20px React components for live preview
const iconComponentMap: Record<string, { regular?: React.ReactElement; filled?: React.ReactElement }> = {
  'Home20Regular': { regular: <Home20Regular />, filled: <Home20Filled /> },
  'Briefcase20Regular': { regular: <Briefcase20Regular />, filled: <Briefcase20Filled /> },
  'ClipboardTask20Regular': { regular: <ClipboardTask20Regular />, filled: <ClipboardTask20Filled /> },
  'Receipt20Regular': { regular: <Receipt20Regular />, filled: <Receipt20Filled /> },
  'CalendarLtr20Regular': { regular: <CalendarLtr20Regular />, filled: <CalendarLtr20Filled /> },
  'DataTrending20Regular': { regular: <DataTrending20Regular />, filled: <DataTrending20Filled /> },
  'Document20Regular': { regular: <Document20Regular />, filled: <Document20Filled /> },
  'Mail20Regular': { regular: <Mail20Regular />, filled: <Mail20Filled /> },
  'Building20Regular': { regular: <Building20Regular />, filled: <Building20Filled /> },
  'People20Regular': { regular: <People20Regular />, filled: <People20Filled /> },
  'PeopleTeam20Regular': { regular: <PeopleTeam20Regular />, filled: <PeopleTeam20Filled /> },
  'Add20Regular': { regular: <Add20Regular /> },
  'Edit20Regular': { regular: <Edit20Regular /> },
  'Dismiss20Regular': { regular: <Dismiss20Regular /> },
  'ArrowLeft20Regular': { regular: <ArrowLeft20Regular /> },
  'MoreHorizontal20Regular': { regular: <MoreHorizontal20Regular /> },
  'Search20Regular': { regular: <Search20Regular /> },
  'Settings20Regular': { regular: <Settings20Regular /> },
  'QuestionCircle20Regular': { regular: <QuestionCircle20Regular /> },
  'Call20Regular': { regular: <Call20Regular /> },
  'Navigation20Regular': { regular: <Navigation20Regular /> },
  'Warning20Regular': { regular: <Warning20Regular /> },
  // Nav additions (with filled variants)
  'PersonAccounts20Regular': { regular: <PersonAccounts20Regular />, filled: <PersonAccounts20Filled /> },
  'Book20Regular': { regular: <Book20Regular />, filled: <Book20Filled /> },
  'Gauge20Regular': { regular: <Gauge20Regular />, filled: <Gauge20Filled /> },
  'Wrench20Regular': { regular: <Wrench20Regular />, filled: <Wrench20Filled /> },
  // Entity additions (with filled variants)
  'Cube20Regular': { regular: <Cube20Regular />, filled: <Cube20Filled /> },
  'TableEdit20Regular': { regular: <TableEdit20Regular />, filled: <TableEdit20Filled /> },
  'Flow20Regular': { regular: <Flow20Regular />, filled: <Flow20Filled /> },
  'TaskListSquareLtr20Regular': { regular: <TaskListSquareLtr20Regular />, filled: <TaskListSquareLtr20Filled /> },
  'CalendarPerson20Regular': { regular: <CalendarPerson20Regular />, filled: <CalendarPerson20Filled /> },
  'Note20Regular': { regular: <Note20Regular />, filled: <Note20Filled /> },
  // Action additions
  'Delete20Regular': { regular: <Delete20Regular /> },
  'Save20Regular': { regular: <Save20Regular /> },
  'Filter20Regular': { regular: <Filter20Regular /> },
  'ArrowSort20Regular': { regular: <ArrowSort20Regular /> },
  'ArrowExportLtr20Regular': { regular: <ArrowExportLtr20Regular /> },
  'Print20Regular': { regular: <Print20Regular /> },
  'Share20Regular': { regular: <Share20Regular /> },
  'Attach20Regular': { regular: <Attach20Regular /> },
  'PersonAdd20Regular': { regular: <PersonAdd20Regular /> },
  'Link20Regular': { regular: <Link20Regular /> },
  'Sparkle20Regular': { regular: <Sparkle20Regular /> },
  'Play20Regular': { regular: <Play20Regular /> },
  // Status additions
  'Circle20Regular': { regular: <Circle20Regular /> },
  'DismissCircle20Regular': { regular: <DismissCircle20Regular /> },
  'Clock20Regular': { regular: <Clock20Regular /> },
  'ErrorCircle20Regular': { regular: <ErrorCircle20Regular /> },
  'CheckmarkCircle20Regular': { regular: <CheckmarkCircle20Regular /> },
  'ClockAlarm20Regular': { regular: <ClockAlarm20Regular /> },
  'Drafts20Regular': { regular: <Drafts20Regular /> },
  'ArrowSync20Regular': { regular: <ArrowSync20Regular /> },
  // PCF additions
  'BrainCircuit20Regular': { regular: <BrainCircuit20Regular /> },
  'SearchSparkle20Regular': { regular: <SearchSparkle20Regular /> },
  'DocumentSearch20Regular': { regular: <DocumentSearch20Regular /> },
  'BookAdd20Regular': { regular: <BookAdd20Regular /> },
  'Grid20Regular': { regular: <Grid20Regular /> },
  // sprk_ replacements
  'ArrowClockwise20Regular': { regular: <ArrowClockwise20Regular /> },
  'DesktopArrowRight20Regular': { regular: <DesktopArrowRight20Regular /> },
  'Globe20Regular': { regular: <Globe20Regular /> },
  'PeopleSync20Regular': { regular: <PeopleSync20Regular /> },
  'CircleHalfFill20Regular': { regular: <CircleHalfFill20Regular /> },
  'WeatherMoon20Regular': { regular: <WeatherMoon20Regular /> },
  'WeatherSunny20Regular': { regular: <WeatherSunny20Regular /> },
  'PaintBrush20Regular': { regular: <PaintBrush20Regular /> },
  // New entity icons
  'FlashPlay20Regular': { regular: <FlashPlay20Regular /> },
  'Lightbulb20Regular': { regular: <Lightbulb20Regular /> },
  'BookOpen20Regular': { regular: <BookOpen20Regular /> },
  'Toolbox20Regular': { regular: <Toolbox20Regular /> },
  'ClipboardDataBar20Regular': { regular: <ClipboardDataBar20Regular /> },
  'Tag20Regular': { regular: <Tag20Regular /> },
  'ShieldLock20Regular': { regular: <ShieldLock20Regular /> },
  'BookTemplate20Regular': { regular: <BookTemplate20Regular /> },
  'Database20Regular': { regular: <Database20Regular /> },
  'ChartMultiple20Regular': { regular: <ChartMultiple20Regular /> },
  'CalendarStar20Regular': { regular: <CalendarStar20Regular /> },
  'Collections20Regular': { regular: <Collections20Regular /> },
  'ArrowsBidirectional20Regular': { regular: <ArrowsBidirectional20Regular /> },
  'BranchFork20Regular': { regular: <BranchFork20Regular /> },
  'DocumentBulletList20Regular': { regular: <DocumentBulletList20Regular /> },
  'DataBarVertical20Regular': { regular: <DataBarVertical20Regular /> },
  'DataPie20Regular': { regular: <DataPie20Regular /> },
};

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
