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
  Input,
  Avatar,
} from '@fluentui/react-components';
import {
  Add20Regular,
  ArrowSync20Regular,
  MoreHorizontal20Regular,
  ArrowExportLtr20Regular,
  Search20Regular,
} from '@fluentui/react-icons';
import { mockEmails } from '@/data/mock';
import type { Email } from '@/types';

interface EmailTabProps {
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
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalS,
    gap: tokens.spacingHorizontalS,
  },
  commandBarLeft: {
    display: 'flex',
    alignItems: 'center',
  },
  commandBarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  quickFindInput: {
    width: '200px',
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
  personCell: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  personLink: {
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
    ':hover': {
      textDecoration: 'underline',
    },
  },
});

const emailColumns: TableColumnDefinition<Email>[] = [
  createTableColumn<Email>({
    columnId: 'subject',
    compare: (a, b) => a.subject.localeCompare(b.subject),
    renderHeaderCell: () => 'Subject',
    renderCell: (item) => item.subject,
  }),
  createTableColumn<Email>({
    columnId: 'from',
    compare: (a, b) => a.from.localeCompare(b.from),
    renderHeaderCell: () => 'From',
    renderCell: (item) => item.from,
  }),
  createTableColumn<Email>({
    columnId: 'to',
    compare: (a, b) => a.to.localeCompare(b.to),
    renderHeaderCell: () => 'To',
    renderCell: (item) => item.to,
  }),
  createTableColumn<Email>({
    columnId: 'regarding',
    compare: (a, b) => a.regarding.localeCompare(b.regarding),
    renderHeaderCell: () => 'Regarding',
    renderCell: (item) => item.regarding,
  }),
  createTableColumn<Email>({
    columnId: 'priority',
    compare: (a, b) => a.priority.localeCompare(b.priority),
    renderHeaderCell: () => 'Priority',
    renderCell: (item) => item.priority,
  }),
  createTableColumn<Email>({
    columnId: 'statusReason',
    compare: (a, b) => a.statusReason.localeCompare(b.statusReason),
    renderHeaderCell: () => 'Status Reason',
    renderCell: (item) => item.statusReason,
  }),
  createTableColumn<Email>({
    columnId: 'modifiedOn',
    compare: (a, b) => a.modifiedOn.localeCompare(b.modifiedOn),
    renderHeaderCell: () => 'Modified On',
    renderCell: (item) => item.modifiedOn,
  }),
];

export function EmailTab({ matterId }: EmailTabProps) {
  const styles = useStyles();

  // Filter emails for this matter (in real app, would filter by matterId)
  const matterEmails = mockEmails.filter((e) => e.matterId === 'matter-1').slice(0, 1);

  return (
    <div className={styles.container}>
      {/* EMAIL MESSAGES Section */}
      <div className={styles.sectionHeader}>EMAIL MESSAGES</div>
      <div className={styles.commandBar}>
        <div className={styles.commandBarLeft}>
          <Toolbar>
            <ToolbarButton icon={<Add20Regular />}>New Email</ToolbarButton>
            <ToolbarButton icon={<Add20Regular />}>Add Existing Email</ToolbarButton>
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
        <div className={styles.commandBarRight}>
          <Input
            className={styles.quickFindInput}
            contentBefore={<Search20Regular />}
            placeholder="Quick find"
          />
        </div>
      </div>
      <DataGrid
        items={matterEmails}
        columns={emailColumns}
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
        <DataGridBody<Email>>
          {({ item, rowId }) => (
            <DataGridRow<Email> key={rowId}>
              {({ renderCell, columnId }) => (
                <DataGridCell>
                  {columnId === 'subject' ? (
                    <Link className={styles.linkCell}>{item.subject}</Link>
                  ) : columnId === 'from' || columnId === 'to' ? (
                    <div className={styles.personCell}>
                      <Avatar
                        size={20}
                        name={columnId === 'from' ? item.from : item.to}
                        color="colorful"
                      />
                      <Link className={styles.personLink}>
                        {columnId === 'from' ? item.from : item.to}
                      </Link>
                    </div>
                  ) : columnId === 'regarding' ? (
                    <Link className={styles.linkCell}>{item.regarding}</Link>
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
        <Text>Rows: {matterEmails.length}</Text>
      </div>
    </div>
  );
}
