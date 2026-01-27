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
import type { Invoice } from '../types';

const useStyles = makeStyles({
  dataGrid: {
    backgroundColor: tokens.colorNeutralBackground1,
    '& [role="row"]': {
      minHeight: '64px',
    },
  },
  invoiceNumberCell: {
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
  amountCell: {
    fontWeight: tokens.fontWeightBold,
    fontSize: tokens.fontSizeBase400,
  },
  dateCell: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

interface InvoicesDataGridProps {
  invoices: Invoice[];
  onInvoiceClick?: (invoice: Invoice) => void;
}

const formatCurrency = (amount: number): string => {
  return `$${amount.toLocaleString()}`;
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString();
};

const getStatusColor = (status: Invoice['status']) => {
  switch (status) {
    case 'paid':
      return 'success' as const;
    case 'sent':
      return 'warning' as const;
    case 'overdue':
      return 'danger' as const;
    case 'pending':
      return 'informative' as const;
    default:
      return 'subtle' as const;
  }
};

/**
 * InvoicesDataGrid - DataGrid for invoices
 * Following ADR-021 Fluent UI v9 patterns
 */
export const InvoicesDataGrid: React.FC<InvoicesDataGridProps> = ({
  invoices,
  onInvoiceClick,
}) => {
  const styles = useStyles();

  const columns: TableColumnDefinition<Invoice>[] = [
    createTableColumn<Invoice>({
      columnId: 'invoiceNumber',
      compare: (a, b) => a.invoiceNumber.localeCompare(b.invoiceNumber),
      renderHeaderCell: () => 'Invoice #',
      renderCell: (invoice) => (
        <TableCellLayout>
          <Text
            className={styles.invoiceNumberCell}
            onClick={() => onInvoiceClick?.(invoice)}
          >
            {invoice.invoiceNumber}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Invoice>({
      columnId: 'matter',
      compare: (a, b) => a.matterName.localeCompare(b.matterName),
      renderHeaderCell: () => 'Matter',
      renderCell: (invoice) => (
        <TableCellLayout>
          <div>
            <Text>{invoice.matterName}</Text>
            <div>
              <Text className={styles.clientCell}>
                {invoice.clientName}
              </Text>
            </div>
          </div>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Invoice>({
      columnId: 'issueDate',
      compare: (a, b) => b.issueDate.getTime() - a.issueDate.getTime(),
      renderHeaderCell: () => 'Issue Date',
      renderCell: (invoice) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>
            {formatDate(invoice.issueDate)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Invoice>({
      columnId: 'dueDate',
      compare: (a, b) => a.dueDate.getTime() - b.dueDate.getTime(),
      renderHeaderCell: () => 'Due Date',
      renderCell: (invoice) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>
            {formatDate(invoice.dueDate)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Invoice>({
      columnId: 'amount',
      compare: (a, b) => a.amount - b.amount,
      renderHeaderCell: () => 'Amount',
      renderCell: (invoice) => (
        <TableCellLayout>
          <Text className={styles.amountCell}>
            {formatCurrency(invoice.amount)}
          </Text>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Invoice>({
      columnId: 'status',
      compare: (a, b) => a.status.localeCompare(b.status),
      renderHeaderCell: () => 'Status',
      renderCell: (invoice) => (
        <TableCellLayout>
          <Badge
            appearance="filled"
            color={getStatusColor(invoice.status)}
            size="small"
          >
            {invoice.status.toUpperCase()}
          </Badge>
        </TableCellLayout>
      ),
    }),
    createTableColumn<Invoice>({
      columnId: 'entries',
      compare: (a, b) => a.timeEntries - b.timeEntries,
      renderHeaderCell: () => 'Time Entries',
      renderCell: (invoice) => (
        <TableCellLayout>
          <Text className={styles.dateCell}>{invoice.timeEntries}</Text>
        </TableCellLayout>
      ),
    }),
  ];

  return (
    <DataGrid
      items={invoices}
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
      <DataGridBody<Invoice>>
        {({ item, rowId }) => (
          <DataGridRow<Invoice> key={rowId}>
            {({ renderCell }) => (
              <DataGridCell>{renderCell(item)}</DataGridCell>
            )}
          </DataGridRow>
        )}
      </DataGridBody>
    </DataGrid>
  );
};
