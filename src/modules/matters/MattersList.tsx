import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Badge,
  Button,
  Input,
  DataGrid,
  DataGridHeader,
  DataGridRow,
  DataGridHeaderCell,
  DataGridBody,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  Link,
} from '@fluentui/react-components';
import {
  Add20Regular,
  ArrowSync20Regular,
  MoreHorizontal20Regular,
  ArrowLeft20Regular,
  ChevronDown20Regular,
  Dismiss20Regular,
  Search20Regular,
  Share20Regular,
  Filter20Regular,
  ArrowDownload20Regular,
  ChartMultiple20Regular,
} from '@fluentui/react-icons';
import { mockMatters } from '@/data/mock';
import type { Matter } from '@/types';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  viewHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  backButton: {
    minWidth: '32px',
  },
  viewTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  commandBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  commandBarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  commandBarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  searchInput: {
    flex: 1,
    maxWidth: '500px',
  },
  filterBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    padding: `${tokens.spacingVerticalXXS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  gridContainer: {
    flex: 1,
    overflow: 'auto',
    padding: tokens.spacingHorizontalL,
  },
  linkCell: {
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
    ':hover': {
      textDecoration: 'underline',
    },
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`,
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  visualizeButton: {
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
  },
});

const columns: TableColumnDefinition<Matter>[] = [
  createTableColumn<Matter>({
    columnId: 'matterNumber',
    compare: (a, b) => a.matterNumber.localeCompare(b.matterNumber),
    renderHeaderCell: () => 'Matter Number',
    renderCell: (item) => item.matterNumber,
  }),
  createTableColumn<Matter>({
    columnId: 'matterTitle',
    compare: (a, b) => a.matterTitle.localeCompare(b.matterTitle),
    renderHeaderCell: () => 'Matter Title',
    renderCell: (item) => item.matterTitle,
  }),
  createTableColumn<Matter>({
    columnId: 'createdOn',
    compare: (a, b) => a.createdOn.localeCompare(b.createdOn),
    renderHeaderCell: () => 'Created On',
    renderCell: (item) => item.createdOn,
  }),
  createTableColumn<Matter>({
    columnId: 'responsibleAttorney',
    compare: (a, b) => a.responsibleAttorney.localeCompare(b.responsibleAttorney),
    renderHeaderCell: () => 'Attorney 1',
    renderCell: (item) => item.responsibleAttorney,
  }),
  createTableColumn<Matter>({
    columnId: 'attorney2',
    compare: (a, b) => a.attorney2.localeCompare(b.attorney2),
    renderHeaderCell: () => 'Attorney 2',
    renderCell: (item) => item.attorney2,
  }),
  createTableColumn<Matter>({
    columnId: 'clientName',
    compare: (a, b) => a.clientName.localeCompare(b.clientName),
    renderHeaderCell: () => 'Client',
    renderCell: (item) => item.clientName,
  }),
];

export function MattersList() {
  const styles = useStyles();
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      {/* View Header */}
      <div className={styles.viewHeader}>
        <Button
          className={styles.backButton}
          appearance="subtle"
          icon={<ArrowLeft20Regular />}
          title="Back"
        />
        <div className={styles.viewTitle}>
          <Text weight="semibold" size={400}>Active Matters</Text>
          <Button appearance="subtle" icon={<ChevronDown20Regular />} size="small" />
        </div>
      </div>

      {/* Command Bar */}
      <div className={styles.commandBar}>
        <div className={styles.commandBarLeft}>
          <Toolbar>
            <ToolbarButton icon={<Add20Regular />}>New</ToolbarButton>
            <ToolbarButton icon={<ArrowSync20Regular />}>Refresh</ToolbarButton>
            <ToolbarDivider />
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <ToolbarButton icon={<MoreHorizontal20Regular />} />
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>Delete</MenuItem>
                  <MenuItem>Dark Mode</MenuItem>
                  <MenuItem>Email a Link</MenuItem>
                  <MenuItem>Flow</MenuItem>
                  <MenuItem>Run Report</MenuItem>
                  <MenuItem>Excel Templates</MenuItem>
                  <MenuItem>Export to Excel</MenuItem>
                  <MenuItem>Import from Excel</MenuItem>
                  <MenuItem>Show As</MenuItem>
                  <MenuItem>Show Chart</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
          </Toolbar>
        </div>
        <div className={styles.commandBarRight}>
          <Button
            className={styles.visualizeButton}
            appearance="subtle"
            icon={<ChartMultiple20Regular />}
          >
            Visualize
          </Button>
          <Button appearance="subtle" icon={<Share20Regular />} />
          <Button appearance="subtle" icon={<Filter20Regular />} />
          <Button appearance="subtle" icon={<ArrowDownload20Regular />} />
        </div>
      </div>

      {/* Search/Filter Bar */}
      <div className={styles.searchBar}>
        <Input
          className={styles.searchInput}
          contentBefore={<Search20Regular />}
          placeholder="Ask about data in this table."
        />
        <div className={styles.filterBadge}>
          <Text size={200}>Status: Active</Text>
          <Button appearance="subtle" icon={<Dismiss20Regular />} size="small" />
        </div>
      </div>

      {/* Data Grid */}
      <div className={styles.gridContainer}>
        <DataGrid
          items={mockMatters}
          columns={columns}
          sortable
          selectionMode="multiselect"
          getRowId={(item) => item.id}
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
                style={{ cursor: 'pointer' }}
              >
                {({ renderCell, columnId }) => (
                  <DataGridCell>
                    {columnId === 'matterNumber' ? (
                      <Link
                        className={styles.linkCell}
                        onClick={() => navigate(`/matters/${item.id}`)}
                      >
                        {item.matterNumber}
                      </Link>
                    ) : columnId === 'clientName' ? (
                      <Link className={styles.linkCell}>
                        {item.clientName}
                      </Link>
                    ) : columnId === 'responsibleAttorney' || columnId === 'attorney2' ? (
                      <Link className={styles.linkCell}>
                        {renderCell(item)}
                      </Link>
                    ) : (
                      renderCell(item)
                    )}
                  </DataGridCell>
                )}
              </DataGridRow>
            )}
          </DataGridBody>
        </DataGrid>
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <Text size={200}>Rows: {mockMatters.length}</Text>
      </div>
    </div>
  );
}
