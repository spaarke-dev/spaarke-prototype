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
import type { FirmMatter } from '../types';
import { MatterStatusConfig, HealthScoreConfig } from '../../types';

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
  clientCell: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  budgetCell: {
    fontWeight: tokens.fontWeightSemibold,
  },
  wipCell: {
    color: tokens.colorPaletteOrangeForeground1,
    fontWeight: tokens.fontWeightSemibold,
  },
  dateCell: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

interface ClientMattersDataGridProps {
  matters: FirmMatter[];
  onMatterClick?: (matter: FirmMatter) => void;
}

const formatCurrency = (amount: number): string => {
  return `$${(amount / 1000).toFixed(0)}K`;
};

const getBudgetColor = (budgetUsed: number): string => {
  if (budgetUsed >= 90) return tokens.colorPaletteRedForeground1;
  if (budgetUsed >= 80) return tokens.colorPaletteYellowForeground1;
  return tokens.colorPaletteGreenForeground1;
};

/**
 * ClientMattersDataGrid - DataGrid for client matters from firm perspective
 * Following ADR-021 Fluent UI v9 patterns
 */
export const ClientMattersDataGrid: React.FC<ClientMattersDataGridProps> = ({
  matters,
  onMatterClick,
}) => {
  const styles = useStyles();

  const columns: TableColumnDefinition<FirmMatter>[] = [
    createTableColumn<FirmMatter>({
      columnId: 'name',
      compare: (a, b) => a.name.localeCompare(b.name),
      renderHeaderCell: () => 'Matter',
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
              <Text className={styles.clientCell}>
                {matter.clientName}
              </Text>
            </div>
          </div>
        </TableCellLayout>
      ),
    }),
    createTableColumn<FirmMatter>({
      columnId: 'leadAttorney',
      compare: (a, b) => a.leadAttorney.localeCompare(b.leadAttorney),
      renderHeaderCell: () => 'Lead Attorney',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text>{matter.leadAttorney}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<FirmMatter>({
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
    createTableColumn<FirmMatter>({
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
    createTableColumn<FirmMatter>({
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
    createTableColumn<FirmMatter>({
      columnId: 'billed',
      compare: (a, b) => a.billedAmount - b.billedAmount,
      renderHeaderCell: () => 'Billed',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text className={styles.budgetCell}>
            {formatCurrency(matter.billedAmount)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<FirmMatter>({
      columnId: 'wip',
      compare: (a, b) => a.wipAmount - b.wipAmount,
      renderHeaderCell: () => 'WIP',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text className={styles.wipCell}>
            {formatCurrency(matter.wipAmount)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<FirmMatter>({
      columnId: 'realization',
      compare: (a, b) => a.realization - b.realization,
      renderHeaderCell: () => 'Realization',
      renderCell: (matter) => (
        <TableCellLayout>
          <Text
            className={styles.budgetCell}
            style={{
              color: matter.realization >= 95
                ? tokens.colorPaletteGreenForeground1
                : matter.realization >= 90
                ? tokens.colorPaletteYellowForeground1
                : tokens.colorPaletteRedForeground1
            }}
          >
            {matter.realization}%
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
      <DataGridBody<FirmMatter>>
        {({ item, rowId }) => (
          <DataGridRow<FirmMatter> key={rowId}>
            {({ renderCell }) => (
              <DataGridCell>{renderCell(item)}</DataGridCell>
            )}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
};
