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
import type { Matter } from '../types';
import { MatterStatusConfig, HealthScoreConfig } from '../types';

const useStyles = makeStyles({
  dataGrid: {
    backgroundColor: tokens.colorNeutralBackground1,
    '& [role="row"]': {
      minHeight: '64px',
    },
  },
  matterNameCell: {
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
  firmCell: {
    color: tokens.colorNeutralForeground2,
  },
  dateCell: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

interface MyMattersDataGridProps {
  matters: Matter[];
  onMatterClick?: (matter: Matter) => void;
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

const getBudgetColor = (budgetUsed: number): string => {
  if (budgetUsed >= 90) return tokens.colorPaletteRedForeground1;
  if (budgetUsed >= 80) return tokens.colorPaletteYellowForeground1;
  return tokens.colorPaletteGreenForeground1;
};

/**
 * MyMattersDataGrid - DataGrid view for matters
 * Following ADR-021 Fluent UI v9 patterns
 */
export const MyMattersDataGrid: React.FC<MyMattersDataGridProps> = ({
  matters,
  onMatterClick,
}) => {
  const styles = useStyles();

  const columns: TableColumnDefinition<Matter>[] = [
    createTableColumn<Matter>({
      columnId: 'name',
      compare: (a, b) => a.name.localeCompare(b.name),
      renderHeaderCell: () => 'Matter Name',
      renderCell: (matter) => (
        <TableCellLayout>
          <div>
            <Text
              className={styles.matterNameCell}
              onClick={() => onMatterClick?.(matter)}
            >
              {matter.name}
            </Text>
            <div>
              <Text className={styles.dateCell}>
                {matter.type}
              </Text>
            </div>
          </div>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Matter>({
      columnId: 'practiceArea',
      compare: (a, b) => a.practiceArea.localeCompare(b.practiceArea),
      renderHeaderCell: () => 'Practice Area',
      renderCell: (matter) => (
        <TableCellLayout>
          <Badge appearance="tint" size="small">
            {matter.practiceArea}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Matter>({
      columnId: 'firm',
      compare: (a, b) => a.firm.localeCompare(b.firm),
      renderHeaderCell: () => 'Law Firm',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text className={styles.firmCell}>{matter.firm}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Matter>({
      columnId: 'status',
      compare: (a, b) => a.status.localeCompare(b.status),
      renderHeaderCell: () => 'Status',
      renderCell: (matter) => (
        <TableCellLayout>
          <Badge
            appearance="filled"
            color={MatterStatusConfig[matter.status].color}
            size="small"
          >
            {MatterStatusConfig[matter.status].label}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Matter>({
      columnId: 'healthScore',
      compare: (a, b) => HealthScoreConfig[a.healthScore].score - HealthScoreConfig[b.healthScore].score,
      renderHeaderCell: () => 'Health',
      renderCell: (matter) => (
        <TableCellLayout>
          <Badge
            appearance="filled"
            color={HealthScoreConfig[matter.healthScore].color}
            size="small"
          >
            {HealthScoreConfig[matter.healthScore].label}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Matter>({
      columnId: 'budget',
      compare: (a, b) => a.budgetUsed - b.budgetUsed,
      renderHeaderCell: () => 'Budget Used',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text
            className={styles.budgetCell}
            style={{ color: getBudgetColor(matter.budgetUsed) }}
          >
            {matter.budgetUsed}%
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Matter>({
      columnId: 'lastActivity',
      compare: (a, b) => b.lastActivity.getTime() - a.lastActivity.getTime(),
      renderHeaderCell: () => 'Last Activity',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>
            {formatDate(matter.lastActivity)}
          </Text>
        </TableCellLayout>
      ),
    }),
  ];

  return (
    <DataGrid
      items={matters}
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
      <DataGridBody<Matter>>
        {({ item, rowId }) => (
          <DataGridRow<Matter> key={rowId}>
            {({ renderCell }) => (
              <DataGridCell>{renderCell(item)}</DataGridCell>
            )}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
};
