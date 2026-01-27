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
import type { TimeEntry } from '../types';

const useStyles = makeStyles({
  dataGrid: {
    backgroundColor: tokens.colorNeutralBackground1,
    '& [role="row"]': {
      minHeight: '64px',
    },
  },
  matterCell: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
  },
  attorneyCell: {
    color: tokens.colorNeutralForeground2,
  },
  amountCell: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  dateCell: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

interface TimeEntriesDataGridProps {
  entries: TimeEntry[];
  onEntryClick?: (entry: TimeEntry) => void;
}

const formatCurrency = (amount: number): string => {
  return `$${amount.toLocaleString()}`;
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString();
};

/**
 * TimeEntriesDataGrid - DataGrid for accrued billable time
 * Following ADR-021 Fluent UI v9 patterns
 */
export const TimeEntriesDataGrid: React.FC<TimeEntriesDataGridProps> = ({
  entries,
  onEntryClick,
}) => {
  const styles = useStyles();

  const columns: TableColumnDefinition<TimeEntry>[] = [
    createTableColumn<TimeEntry>({
      columnId: 'date',
      compare: (a, b) => b.date.getTime() - a.date.getTime(),
      renderHeaderCell: () => 'Date',
      renderCell: (entry) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>
            {formatDate(entry.date)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'matter',
      compare: (a, b) => a.matterName.localeCompare(b.matterName),
      renderHeaderCell: () => 'Matter',
      renderCell: (entry) => (
        <TableCellLayout>
          <div>
            <Text className={styles.matterCell}>
              {entry.matterName}
            </Text>
            <div>
              <Text className={styles.dateCell}>
                {entry.clientName}
              </Text>
            </div>
          </div>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'attorney',
      compare: (a, b) => a.attorney.localeCompare(b.attorney),
      renderHeaderCell: () => 'Attorney',
      renderCell: (entry) => (
        <TableCellLayout>
          <Text className={styles.attorneyCell}>{entry.attorney}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'description',
      compare: (a, b) => a.description.localeCompare(b.description),
      renderHeaderCell: () => 'Description',
      renderCell: (entry) => (
        <TableCellLayout>
          <Text>{entry.description}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'hours',
      compare: (a, b) => a.hours - b.hours,
      renderHeaderCell: () => 'Hours',
      renderCell: (entry) => (
        <TableCellLayout>
          <Text className={styles.amountCell}>{entry.hours.toFixed(1)}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'rate',
      compare: (a, b) => a.rate - b.rate,
      renderHeaderCell: () => 'Rate',
      renderCell: (entry) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>{formatCurrency(entry.rate)}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'amount',
      compare: (a, b) => a.amount - b.amount,
      renderHeaderCell: () => 'Amount',
      renderCell: (entry) => (
        <TableCellLayout>
          <Text className={styles.amountCell}>{formatCurrency(entry.amount)}</Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<TimeEntry>({
      columnId: 'status',
      compare: (a, b) => a.status.localeCompare(b.status),
      renderHeaderCell: () => 'Status',
      renderCell: (entry) => (
        <TableCellLayout>
          <Badge
            appearance="filled"
            color={
              entry.status === 'billed' ? 'success' :
              entry.status === 'approved' ? 'informative' :
              entry.status === 'submitted' ? 'warning' : 'subtle'
            }
            size="small"
          >
            {entry.status}
          </Badge>
        </TableCellLayout>
      ),
    }),
  ];

  return (
    <DataGrid
      items={entries}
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
      <DataGridBody<TimeEntry>>
        {({ item, rowId }) => (
          <DataGridRow<TimeEntry> key={rowId}>
            {({ renderCell }) => (
              <DataGridCell>{renderCell(item)}</DataGridCell>
            )}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
};
