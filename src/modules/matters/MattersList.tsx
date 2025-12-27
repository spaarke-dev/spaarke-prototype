import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Card,
  CardHeader,
  Badge,
  Button,
  DataGrid,
  DataGridHeader,
  DataGridRow,
  DataGridHeaderCell,
  DataGridBody,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
} from '@fluentui/react-components';
import { Add24Regular } from '@fluentui/react-icons';
import { mockMatters } from '@/data/mock';
import type { Matter } from '@/types';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalL,
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
});

const statusColors: Record<string, 'brand' | 'warning' | 'success'> = {
  active: 'brand',
  pending: 'warning',
  closed: 'success',
};

const columns: TableColumnDefinition<Matter>[] = [
  createTableColumn<Matter>({
    columnId: 'name',
    compare: (a, b) => a.name.localeCompare(b.name),
    renderHeaderCell: () => 'Matter Name',
    renderCell: (item) => item.name,
  }),
  createTableColumn<Matter>({
    columnId: 'clientName',
    compare: (a, b) => a.clientName.localeCompare(b.clientName),
    renderHeaderCell: () => 'Client',
    renderCell: (item) => item.clientName,
  }),
  createTableColumn<Matter>({
    columnId: 'practiceArea',
    compare: (a, b) => a.practiceArea.localeCompare(b.practiceArea),
    renderHeaderCell: () => 'Practice Area',
    renderCell: (item) => item.practiceArea,
  }),
  createTableColumn<Matter>({
    columnId: 'status',
    compare: (a, b) => a.status.localeCompare(b.status),
    renderHeaderCell: () => 'Status',
    renderCell: (item) => (
      <Badge appearance="filled" color={statusColors[item.status]}>
        {item.status}
      </Badge>
    ),
  }),
  createTableColumn<Matter>({
    columnId: 'responsibleAttorney',
    compare: (a, b) => a.responsibleAttorney.localeCompare(b.responsibleAttorney),
    renderHeaderCell: () => 'Responsible Attorney',
    renderCell: (item) => item.responsibleAttorney,
  }),
];

export function MattersList() {
  const styles = useStyles();
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text size={600} className={styles.title}>
          Matters
        </Text>
        <Button appearance="primary" icon={<Add24Regular />}>
          New Matter
        </Button>
      </div>
      <Card>
        <DataGrid
          items={mockMatters}
          columns={columns}
          sortable
          selectionMode="multiselect"
          getRowId={(item) => item.id}
          onSelectionChange={(_e, data) => {
            const selectedId = Array.from(data.selectedItems)[0];
            if (selectedId) {
              navigate(`/matters/${selectedId}`);
            }
          }}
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
              <DataGridRow<Matter>
                key={rowId}
                onClick={() => navigate(`/matters/${item.id}`)}
                style={{ cursor: 'pointer' }}
              >
                {({ renderCell }) => (
                  <DataGridCell>{renderCell(item)}</DataGridCell>
                )}
              </DataGridRow>
            )}
          </DataGridBody>
        </DataGrid>
      </Card>
    </div>
  );
}
