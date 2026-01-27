import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Badge,
  DataGrid,
  DataGridBody,
  DataGridRow,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridCell,
  TableCellLayout,
  TableColumnDefinition,
  createTableColumn,
} from '@fluentui/react-components';
import type { Project } from '../types';
import { ProjectStatusConfig, HealthScoreConfig } from '../types';

const useStyles = makeStyles({
  dataGrid: {
    backgroundColor: tokens.colorNeutralBackground1,
    '& [role="row"]': {
      minHeight: '64px',
    },
  },
  projectNameCell: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
    ':hover': {
      textDecoration: 'underline',
    },
  },
  budgetCell: {
    fontWeight: tokens.fontWeightSemibold,
  },
  ownerCell: {
    color: tokens.colorNeutralForeground2,
  },
  dateCell: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

interface ProjectsDataGridProps {
  projects: Project[];
  onProjectClick?: (project: Project) => void;
}

const formatDate = (date: Date): string => {
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

const formatTargetDate = (date: Date): string => {
  const now = new Date();
  const diffTime = date.getTime() - now.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 30) return `${diffDays}d remaining`;
  return date.toLocaleDateString();
};

const getBudgetColor = (budgetUsed: number): string => {
  if (budgetUsed >= 90) return tokens.colorPaletteRedForeground1;
  if (budgetUsed >= 80) return tokens.colorPaletteYellowForeground1;
  return tokens.colorPaletteGreenForeground1;
};

/**
 * ProjectsDataGrid - DataGrid view for projects
 * Following ADR-021 Fluent UI v9 patterns
 */
export const ProjectsDataGrid: React.FC<ProjectsDataGridProps> = ({
  projects,
  onProjectClick,
}) => {
  const styles = useStyles();

  const columns: TableColumnDefinition<Project>[] = [
    createTableColumn<Project>({
      columnId: 'name',
      compare: (a, b) => a.name.localeCompare(b.name),
      renderHeaderCell: () => 'Project Name',
      renderCell: (project) => (
        <TableCellLayout>
          <div>
            <Text
              className={styles.projectNameCell}
              onClick={() => onProjectClick?.(project)}
            >
              {project.name}
            </Text>
            <div>
              <Text className={styles.dateCell}>
                {project.type}
              </Text>
            </div>
          </div>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'practiceArea',
      compare: (a, b) => a.practiceArea.localeCompare(b.practiceArea),
      renderHeaderCell: () => 'Practice Area',
      renderCell: (project) => (
        <TableCellLayout>
          <Badge appearance="tint" size="small">
            {project.practiceArea}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'owner',
      compare: (a, b) => a.owner.localeCompare(b.owner),
      renderHeaderCell: () => 'Owner',
      renderCell: (project) => (
        <TableCellLayout>
          <Text className={styles.ownerCell}>{project.owner}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'status',
      compare: (a, b) => a.status.localeCompare(b.status),
      renderHeaderCell: () => 'Status',
      renderCell: (project) => (
        <TableCellLayout>
          <Badge
            appearance="filled"
            color={ProjectStatusConfig[project.status].color}
            size="small"
          >
            {ProjectStatusConfig[project.status].label}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'healthScore',
      compare: (a, b) => HealthScoreConfig[a.healthScore].score - HealthScoreConfig[b.healthScore].score,
      renderHeaderCell: () => 'Health',
      renderCell: (project) => (
        <TableCellLayout>
          <Badge
            appearance="filled"
            color={HealthScoreConfig[project.healthScore].color}
            size="small"
          >
            {HealthScoreConfig[project.healthScore].label}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'budget',
      compare: (a, b) => a.budgetUsed - b.budgetUsed,
      renderHeaderCell: () => 'Budget Used',
      renderCell: (project) => (
        <TableCellLayout>
          <Text
            className={styles.budgetCell}
            style={{ color: getBudgetColor(project.budgetUsed) }}
          >
            {project.budgetUsed}%
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'targetDate',
      compare: (a, b) => a.targetDate.getTime() - b.targetDate.getTime(),
      renderHeaderCell: () => 'Target Date',
      renderCell: (project) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>
            {formatTargetDate(project.targetDate)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Project>({
      columnId: 'lastActivity',
      compare: (a, b) => b.lastActivity.getTime() - a.lastActivity.getTime(),
      renderHeaderCell: () => 'Last Activity',
      renderCell: (project) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>
            {formatDate(project.lastActivity)}
          </Text>
        </TableCellLayout>
      ),
    }),
  ];

  return (
    <DataGrid
      items={projects}
      columns={columns}
      sortable
      size="small"
      className={styles.dataGrid}
    >
      <DataGridHeader>
        <DataGridRow>
          {({ renderHeaderCell }) => (
            <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
          )}
        </DataGridRow>
      </DataGridHeader>
      <DataGridBody<Project>>
        {({ item, rowId }) => (
          <DataGridRow<Project> key={rowId}>
            {({ renderCell }) => (
              <DataGridCell>{renderCell(item)}</DataGridCell>
            )}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
};
