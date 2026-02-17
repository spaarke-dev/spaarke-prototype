import { useCallback, useMemo, useState } from 'react';
import {
  makeStyles,
  tokens,
  Table,
  TableHeader,
  TableHeaderCell,
  TableBody,
  TableRow,
  TableCell,
  Badge,
  Button,
  Checkbox,
  Dropdown,
  Option,
  Text,
  Caption1,
  Subtitle2,
  Card,
  Tooltip,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  type BadgeProps,
} from '@fluentui/react-components';
import {
  CheckmarkCircleRegular,
  DismissCircleRegular,
  SelectAllOnRegular,
  Home20Regular,
  Briefcase20Regular,
  ClipboardTask20Regular,
  Receipt20Regular,
  CalendarLtr20Regular,
  DataTrending20Regular,
  Document20Regular,
  Mail20Regular,
  Building20Regular,
  People20Regular,
  PeopleTeam20Regular,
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
  PersonAccounts20Regular,
  Book20Regular,
  Gauge20Regular,
  Wrench20Regular,
  Cube20Regular,
  TableEdit20Regular,
  Flow20Regular,
  TaskListSquareLtr20Regular,
  CalendarPerson20Regular,
  Note20Regular,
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
import type { IconRequirement, IconCategory, RequirementStatus } from '../data/types';

interface RequirementsTabProps {
  requirements: IconRequirement[];
  onUpdateStatuses: (ids: string[], newStatus: RequirementStatus) => void;
}

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  toolbar: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  bulkBar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground4,
    borderRadius: tokens.borderRadiusMedium,
  },
  statsRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: '1 1 120px',
    padding: tokens.spacingVerticalS,
    textAlign: 'center',
  },
  statValue: {
    display: 'block',
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightSemibold,
    lineHeight: tokens.lineHeightHero700,
  },
  statLabel: {
    display: 'block',
    color: tokens.colorNeutralForeground3,
  },
  tableContainer: {
    overflow: 'auto',
  },
  iconCell: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
  },
  thumbnailCell: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '28px',
  },
  thumbnailIcon: {
    fontSize: '20px',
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
  pathCell: {
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
  },
  selectedRow: {
    backgroundColor: tokens.colorNeutralBackground1Selected,
  },
});

/** Map currentIcon names to their 20px React components for live thumbnail */
const iconThumbnailMap: Record<string, React.ReactElement> = {
  'Home20Regular': <Home20Regular />,
  'Briefcase20Regular': <Briefcase20Regular />,
  'ClipboardTask20Regular': <ClipboardTask20Regular />,
  'Receipt20Regular': <Receipt20Regular />,
  'CalendarLtr20Regular': <CalendarLtr20Regular />,
  'DataTrending20Regular': <DataTrending20Regular />,
  'Document20Regular': <Document20Regular />,
  'Mail20Regular': <Mail20Regular />,
  'Building20Regular': <Building20Regular />,
  'People20Regular': <People20Regular />,
  'PeopleTeam20Regular': <PeopleTeam20Regular />,
  'Add20Regular': <Add20Regular />,
  'Edit20Regular': <Edit20Regular />,
  'Dismiss20Regular': <Dismiss20Regular />,
  'ArrowLeft20Regular': <ArrowLeft20Regular />,
  'MoreHorizontal20Regular': <MoreHorizontal20Regular />,
  'Search20Regular': <Search20Regular />,
  'Settings20Regular': <Settings20Regular />,
  'QuestionCircle20Regular': <QuestionCircle20Regular />,
  'Call20Regular': <Call20Regular />,
  'Navigation20Regular': <Navigation20Regular />,
  'Warning20Regular': <Warning20Regular />,
  'PersonAccounts20Regular': <PersonAccounts20Regular />,
  'Book20Regular': <Book20Regular />,
  'Gauge20Regular': <Gauge20Regular />,
  'Wrench20Regular': <Wrench20Regular />,
  'Cube20Regular': <Cube20Regular />,
  'TableEdit20Regular': <TableEdit20Regular />,
  'Flow20Regular': <Flow20Regular />,
  'TaskListSquareLtr20Regular': <TaskListSquareLtr20Regular />,
  'CalendarPerson20Regular': <CalendarPerson20Regular />,
  'Note20Regular': <Note20Regular />,
  'Delete20Regular': <Delete20Regular />,
  'Save20Regular': <Save20Regular />,
  'Filter20Regular': <Filter20Regular />,
  'ArrowSort20Regular': <ArrowSort20Regular />,
  'ArrowExportLtr20Regular': <ArrowExportLtr20Regular />,
  'Print20Regular': <Print20Regular />,
  'Share20Regular': <Share20Regular />,
  'Attach20Regular': <Attach20Regular />,
  'PersonAdd20Regular': <PersonAdd20Regular />,
  'Link20Regular': <Link20Regular />,
  'Sparkle20Regular': <Sparkle20Regular />,
  'Play20Regular': <Play20Regular />,
  'Circle20Regular': <Circle20Regular />,
  'DismissCircle20Regular': <DismissCircle20Regular />,
  'Clock20Regular': <Clock20Regular />,
  'ErrorCircle20Regular': <ErrorCircle20Regular />,
  'CheckmarkCircle20Regular': <CheckmarkCircle20Regular />,
  'ClockAlarm20Regular': <ClockAlarm20Regular />,
  'Drafts20Regular': <Drafts20Regular />,
  'ArrowSync20Regular': <ArrowSync20Regular />,
  'BrainCircuit20Regular': <BrainCircuit20Regular />,
  'SearchSparkle20Regular': <SearchSparkle20Regular />,
  'DocumentSearch20Regular': <DocumentSearch20Regular />,
  'BookAdd20Regular': <BookAdd20Regular />,
  'Grid20Regular': <Grid20Regular />,
  // sprk_ replacements
  'ArrowClockwise20Regular': <ArrowClockwise20Regular />,
  'DesktopArrowRight20Regular': <DesktopArrowRight20Regular />,
  'Globe20Regular': <Globe20Regular />,
  'PeopleSync20Regular': <PeopleSync20Regular />,
  'CircleHalfFill20Regular': <CircleHalfFill20Regular />,
  'WeatherMoon20Regular': <WeatherMoon20Regular />,
  'WeatherSunny20Regular': <WeatherSunny20Regular />,
  'PaintBrush20Regular': <PaintBrush20Regular />,
  // New entity icons
  'FlashPlay20Regular': <FlashPlay20Regular />,
  'Lightbulb20Regular': <Lightbulb20Regular />,
  'BookOpen20Regular': <BookOpen20Regular />,
  'Toolbox20Regular': <Toolbox20Regular />,
  'ClipboardDataBar20Regular': <ClipboardDataBar20Regular />,
  'Tag20Regular': <Tag20Regular />,
  'ShieldLock20Regular': <ShieldLock20Regular />,
  'BookTemplate20Regular': <BookTemplate20Regular />,
  'Database20Regular': <Database20Regular />,
  'ChartMultiple20Regular': <ChartMultiple20Regular />,
  'CalendarStar20Regular': <CalendarStar20Regular />,
  'Collections20Regular': <Collections20Regular />,
  'ArrowsBidirectional20Regular': <ArrowsBidirectional20Regular />,
  'BranchFork20Regular': <BranchFork20Regular />,
  'DocumentBulletList20Regular': <DocumentBulletList20Regular />,
  'DataBarVertical20Regular': <DataBarVertical20Regular />,
  'DataPie20Regular': <DataPie20Regular />,
};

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

const categoryOptions: Array<IconCategory | 'All'> = [
  'All',
  'Navigation',
  'Entity',
  'Action',
  'Status',
];

const statusOptions: Array<RequirementStatus | 'All'> = [
  'All',
  'Draft',
  'Approved',
  'Deployed',
  'Rejected',
];

export const RequirementsTab: React.FC<RequirementsTabProps> = ({
  requirements,
  onUpdateStatuses,
}) => {
  const styles = useStyles();
  const [categoryFilter, setCategoryFilter] = useState<IconCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<RequirementStatus | 'All'>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    return requirements.filter(r => {
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      return true;
    });
  }, [requirements, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const draft = requirements.filter(r => r.status === 'Draft').length;
    const approved = requirements.filter(r => r.status === 'Approved').length;
    const deployed = requirements.filter(r => r.status === 'Deployed').length;
    const rejected = requirements.filter(r => r.status === 'Rejected').length;
    return { draft, approved, deployed, rejected, total: requirements.length };
  }, [requirements]);

  const toggleRow = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    const filteredIds = filtered.map(r => r.id);
    const allSelected = filteredIds.every(id => selectedIds.has(id));
    if (allSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredIds.forEach(id => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredIds.forEach(id => next.add(id));
        return next;
      });
    }
  }, [filtered, selectedIds]);

  const handleApprove = useCallback(() => {
    const ids = Array.from(selectedIds);
    onUpdateStatuses(ids, 'Approved');
    setSelectedIds(new Set());
  }, [selectedIds, onUpdateStatuses]);

  const handleReject = useCallback(() => {
    const ids = Array.from(selectedIds);
    onUpdateStatuses(ids, 'Rejected');
    setSelectedIds(new Set());
  }, [selectedIds, onUpdateStatuses]);

  const handleDeploy = useCallback(() => {
    const ids = Array.from(selectedIds);
    onUpdateStatuses(ids, 'Deployed');
    setSelectedIds(new Set());
  }, [selectedIds, onUpdateStatuses]);

  const handleDraft = useCallback(() => {
    const ids = Array.from(selectedIds);
    onUpdateStatuses(ids, 'Draft');
    setSelectedIds(new Set());
  }, [selectedIds, onUpdateStatuses]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every(r => selectedIds.has(r.id));
  const someFilteredSelected =
    filtered.some(r => selectedIds.has(r.id)) && !allFilteredSelected;

  // Count how many selected items can be approved (status = 'Draft' or 'Rejected')
  const approvableCount = useMemo(
    () =>
      Array.from(selectedIds).filter(id => {
        const req = requirements.find(r => r.id === id);
        return req && (req.status === 'Draft' || req.status === 'Rejected');
      }).length,
    [selectedIds, requirements],
  );
  // Count how many selected items can be rejected (status = 'Draft' or 'Approved')
  const rejectableCount = useMemo(
    () =>
      Array.from(selectedIds).filter(id => {
        const req = requirements.find(r => r.id === id);
        return req && (req.status === 'Draft' || req.status === 'Approved');
      }).length,
    [selectedIds, requirements],
  );
  // Count how many selected items can be marked deployed (status = 'Approved')
  const deployableCount = useMemo(
    () =>
      Array.from(selectedIds).filter(id => {
        const req = requirements.find(r => r.id === id);
        return req && req.status === 'Approved';
      }).length,
    [selectedIds, requirements],
  );
  // Count how many selected items can be reset to draft
  const draftableCount = useMemo(
    () =>
      Array.from(selectedIds).filter(id => {
        const req = requirements.find(r => r.id === id);
        return req && req.status !== 'Draft';
      }).length,
    [selectedIds, requirements],
  );

  const renderThumbnail = (req: IconRequirement) => {
    if (req.svgContent) {
      return (
        <span
          className={styles.thumbnailCell}
          dangerouslySetInnerHTML={{ __html: req.svgContent }}
        />
      );
    }
    if (req.currentIcon && iconThumbnailMap[req.currentIcon]) {
      return (
        <span className={styles.thumbnailIcon}>
          {iconThumbnailMap[req.currentIcon]}
        </span>
      );
    }
    if (req.currentIcon?.startsWith('sprk_')) {
      return (
        <Tooltip content={req.currentIcon} relationship="label">
          <span className={styles.thumbnailPlaceholder}>
            <Caption1>S</Caption1>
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

  return (
    <div className={styles.root}>
      {/* Stats */}
      <div className={styles.statsRow}>
        <Card className={styles.statCard}>
          <Text className={styles.statValue}>{stats.total}</Text>
          <Caption1 className={styles.statLabel}>Total</Caption1>
        </Card>
        <Card className={styles.statCard}>
          <Text className={styles.statValue}>{stats.draft}</Text>
          <Caption1 className={styles.statLabel}>Draft</Caption1>
        </Card>
        <Card className={styles.statCard}>
          <Text className={styles.statValue}>{stats.approved}</Text>
          <Caption1 className={styles.statLabel}>Approved</Caption1>
        </Card>
        <Card className={styles.statCard}>
          <Text className={styles.statValue}>{stats.deployed}</Text>
          <Caption1 className={styles.statLabel}>Deployed</Caption1>
        </Card>
        <Card className={styles.statCard}>
          <Text className={styles.statValue}>{stats.rejected}</Text>
          <Caption1 className={styles.statLabel}>Rejected</Caption1>
        </Card>
      </div>

      {/* Filters + Bulk Actions */}
      <div className={styles.toolbar}>
        <Subtitle2>Filter:</Subtitle2>
        <Dropdown
          placeholder="Category"
          value={categoryFilter}
          onOptionSelect={(_e, data) =>
            setCategoryFilter((data.optionValue as IconCategory | 'All') ?? 'All')
          }
        >
          {categoryOptions.map(opt => (
            <Option key={opt} value={opt}>
              {opt}
            </Option>
          ))}
        </Dropdown>
        <Dropdown
          placeholder="Status"
          value={statusFilter === 'All' ? 'All' : statusLabelMap[statusFilter]}
          onOptionSelect={(_e, data) =>
            setStatusFilter((data.optionValue as RequirementStatus | 'All') ?? 'All')
          }
        >
          {statusOptions.map(opt => (
            <Option key={opt} value={opt}>
              {opt === 'All' ? 'All' : statusLabelMap[opt]}
            </Option>
          ))}
        </Dropdown>
        <Caption1>
          Showing {filtered.length} of {requirements.length}
        </Caption1>
      </div>

      {/* Bulk action bar — visible when items are checked */}
      {selectedIds.size > 0 && (
        <div className={styles.bulkBar}>
          <Badge appearance="filled" color="informative">
            {selectedIds.size} selected
          </Badge>
          <Toolbar>
            <ToolbarButton
              icon={<CheckmarkCircleRegular />}
              onClick={handleApprove}
              disabled={approvableCount === 0}
            >
              Approve{approvableCount > 0 ? ` (${approvableCount})` : ''}
            </ToolbarButton>
            <ToolbarDivider />
            <ToolbarButton
              icon={<ArrowExportLtr20Regular />}
              onClick={handleDeploy}
              disabled={deployableCount === 0}
            >
              Mark Deployed{deployableCount > 0 ? ` (${deployableCount})` : ''}
            </ToolbarButton>
            <ToolbarDivider />
            <ToolbarButton
              icon={<DismissCircleRegular />}
              onClick={handleReject}
              disabled={rejectableCount === 0}
            >
              Reject{rejectableCount > 0 ? ` (${rejectableCount})` : ''}
            </ToolbarButton>
            <ToolbarDivider />
            <ToolbarButton
              icon={<Drafts20Regular />}
              onClick={handleDraft}
              disabled={draftableCount === 0}
            >
              Reset to Draft{draftableCount > 0 ? ` (${draftableCount})` : ''}
            </ToolbarButton>
          </Toolbar>
          <Button
            appearance="subtle"
            size="small"
            onClick={() => setSelectedIds(new Set())}
          >
            Clear
          </Button>
        </div>
      )}

      {/* Table */}
      <div className={styles.tableContainer}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHeaderCell style={{ width: '32px' }}>
                <Checkbox
                  checked={allFilteredSelected ? true : someFilteredSelected ? 'mixed' : false}
                  onChange={toggleAll}
                  aria-label="Select all"
                />
              </TableHeaderCell>
              <TableHeaderCell style={{ width: '36px' }}>{/* thumbnail */}</TableHeaderCell>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Category</TableHeaderCell>
              <TableHeaderCell>Fluent Icon</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(req => {
              const isSelected = selectedIds.has(req.id);
              return (
                <TableRow
                  key={req.id}
                  className={isSelected ? styles.selectedRow : undefined}
                  onClick={() => toggleRow(req.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <Checkbox
                      checked={isSelected}
                      onChange={() => toggleRow(req.id)}
                      onClick={e => e.stopPropagation()}
                      aria-label={`Select ${req.name}`}
                    />
                  </TableCell>
                  <TableCell>
                    {renderThumbnail(req)}
                  </TableCell>
                  <TableCell>
                    <Text weight="semibold">{req.name}</Text>
                    <br />
                    <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                      {req.description}
                    </Caption1>
                  </TableCell>
                  <TableCell>
                    <Badge appearance="outline" color="informative">
                      {req.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Text className={styles.iconCell}>
                      {req.fluentName ?? req.currentIcon ?? '—'}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <Badge
                      appearance="filled"
                      color={statusColorMap[req.status]}
                    >
                      {statusLabelMap[req.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
