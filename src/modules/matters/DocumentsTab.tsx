import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  DataGrid,
  DataGridHeader,
  DataGridRow,
  DataGridHeaderCell,
  DataGridBody,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
  Link,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  Card,
} from '@fluentui/react-components';
import {
  Add20Regular,
  ArrowSync20Regular,
  MoreHorizontal20Regular,
  DocumentBulletList20Regular,
  ChevronRight20Regular,
  ArrowExportLtr20Regular,
} from '@fluentui/react-icons';
import { mockDocuments } from '@/data/mock';
import type { Document } from '@/types';
import { FileUploadPanel } from '@/modules/documents/FileUploadPanel';

interface DocumentsTabProps {
  matterId?: string;
}

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
  },
  sectionHeader: {
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground3,
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  commandBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: tokens.spacingVerticalS,
    gap: tokens.spacingHorizontalS,
  },
  linkCell: {
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
    ':hover': {
      textDecoration: 'underline',
    },
  },
  footer: {
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase200,
  },
  fileStorageSection: {
    marginTop: tokens.spacingVerticalXL,
  },
  fileStorageCard: {
    padding: tokens.spacingHorizontalM,
  },
  fileStorageRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  fileStorageLabel: {
    color: tokens.colorNeutralForeground2,
    minWidth: '100px',
  },
  fileStorageValue: {
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusSmall,
    fontSize: tokens.fontSizeBase200,
  },
  menuItemWithArrow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
});

const documentColumns: TableColumnDefinition<Document>[] = [
  createTableColumn<Document>({
    columnId: 'status',
    compare: (a, b) => a.status.localeCompare(b.status),
    renderHeaderCell: () => 'Status',
    renderCell: (item) => item.status,
  }),
  createTableColumn<Document>({
    columnId: 'name',
    compare: (a, b) => a.name.localeCompare(b.name),
    renderHeaderCell: () => 'Document Name',
    renderCell: (item) => item.name,
  }),
  createTableColumn<Document>({
    columnId: 'versionTag',
    renderHeaderCell: () => 'Version Tag',
    renderCell: (item) => item.versionTag || '',
  }),
  createTableColumn<Document>({
    columnId: 'createdOn',
    compare: (a, b) => a.createdOn.localeCompare(b.createdOn),
    renderHeaderCell: () => 'Created On',
    renderCell: (item) => item.createdOn,
  }),
];

export function DocumentsTab({ matterId }: DocumentsTabProps) {
  const styles = useStyles();
  const navigate = useNavigate();
  const [isUploadPanelOpen, setIsUploadPanelOpen] = useState(false);

  // Filter documents for this matter (in real app, would filter by matterId)
  const matterDocuments = mockDocuments;

  const handleDocumentClick = (documentId: string) => {
    navigate(`/documents/${documentId}`);
  };

  return (
    <>
    <div className={styles.container}>
      {/* DOCUMENTS Section */}
      <div className={styles.sectionHeader}>DOCUMENTS</div>
      <div className={styles.commandBar}>
        <Toolbar>
          <ToolbarButton
            icon={<Add20Regular />}
            onClick={() => setIsUploadPanelOpen(true)}
          >
            Quick Create: Document...
          </ToolbarButton>
          <ToolbarButton icon={<ArrowSync20Regular />}>Refresh</ToolbarButton>
          <Menu>
            <MenuTrigger disableButtonEnhancement>
              <ToolbarButton icon={<ArrowExportLtr20Regular />}>
                Flow
              </ToolbarButton>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem>Create a flow</MenuItem>
                <MenuItem>See your flows</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
          <Menu>
            <MenuTrigger disableButtonEnhancement>
              <ToolbarButton icon={<DocumentBulletList20Regular />}>
                Run Report
              </ToolbarButton>
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem>
                  <div className={styles.menuItemWithArrow}>
                    <span>Excel Templates</span>
                    <ChevronRight20Regular />
                  </div>
                </MenuItem>
                <MenuItem>
                  <div className={styles.menuItemWithArrow}>
                    <span>Export Documents</span>
                    <ChevronRight20Regular />
                  </div>
                </MenuItem>
                <MenuItem>See associated records</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
          <ToolbarDivider />
          <Menu>
            <MenuTrigger disableButtonEnhancement>
              <ToolbarButton icon={<MoreHorizontal20Regular />} />
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem>Delete</MenuItem>
                <MenuItem>Export to Excel</MenuItem>
                <MenuItem>Open in Power BI</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </Toolbar>
      </div>
      <DataGrid
        items={matterDocuments}
        columns={documentColumns}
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
        <DataGridBody<Document>>
          {({ item, rowId }) => (
            <DataGridRow<Document> key={rowId}>
              {({ renderCell, columnId }) => (
                <DataGridCell>
                  {columnId === 'name' ? (
                    <Link
                      className={styles.linkCell}
                      onClick={() => handleDocumentClick(item.id)}
                    >
                      {item.name}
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
      <div className={styles.footer}>
        <Text>Rows: {matterDocuments.length}</Text>
      </div>

      {/* FILE STORAGE Section */}
      <div className={styles.fileStorageSection}>
        <div className={styles.sectionHeader}>FILE STORAGE</div>
        <Card className={styles.fileStorageCard}>
          <div className={styles.fileStorageRow}>
            <Text className={styles.fileStorageLabel}>Container Id</Text>
            <Link className={styles.linkCell}>
              <span className={styles.fileStorageValue}>
                b!yLRdWEOAdkaWXskuRfByIRIz1S9...
              </span>
            </Link>
          </div>
        </Card>
      </div>
    </div>
    <FileUploadPanel
      isOpen={isUploadPanelOpen}
      onClose={() => setIsUploadPanelOpen(false)}
    />
    </>
  );
}
