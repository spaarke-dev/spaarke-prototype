import {
  makeStyles,
  tokens,
  Text,
  Button,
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
  Badge,
} from '@fluentui/react-components';
import {
  Add20Regular,
  ArrowSync20Regular,
  MoreHorizontal20Regular,
  Link20Regular,
} from '@fluentui/react-icons';
import { mockContacts, mockAccounts } from '@/data/mock';
import type { Contact, Account } from '@/types';

interface ContactsTabProps {
  matterId?: string;
}

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
  },
  subgridSection: {
    marginBottom: tokens.spacingVerticalXL,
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
});

const contactColumns: TableColumnDefinition<Contact>[] = [
  createTableColumn<Contact>({
    columnId: 'name',
    compare: (a, b) => a.name.localeCompare(b.name),
    renderHeaderCell: () => 'Full Name',
    renderCell: (item) => item.name,
  }),
  createTableColumn<Contact>({
    columnId: 'email',
    compare: (a, b) => a.email.localeCompare(b.email),
    renderHeaderCell: () => 'Email',
    renderCell: (item) => item.email,
  }),
  createTableColumn<Contact>({
    columnId: 'company',
    compare: (a, b) => a.company.localeCompare(b.company),
    renderHeaderCell: () => 'Company Name',
    renderCell: (item) => item.company,
  }),
  createTableColumn<Contact>({
    columnId: 'phone',
    compare: (a, b) => a.phone.localeCompare(b.phone),
    renderHeaderCell: () => 'Business Phone',
    renderCell: (item) => item.phone,
  }),
  createTableColumn<Contact>({
    columnId: 'status',
    renderHeaderCell: () => 'Status',
    renderCell: () => 'Active',
  }),
];

const accountColumns: TableColumnDefinition<Account>[] = [
  createTableColumn<Account>({
    columnId: 'name',
    compare: (a, b) => a.name.localeCompare(b.name),
    renderHeaderCell: () => 'Account Name',
    renderCell: (item) => item.name,
  }),
  createTableColumn<Account>({
    columnId: 'mainPhone',
    compare: (a, b) => a.mainPhone.localeCompare(b.mainPhone),
    renderHeaderCell: () => 'Main Phone',
    renderCell: (item) => item.mainPhone,
  }),
  createTableColumn<Account>({
    columnId: 'city',
    compare: (a, b) => a.city.localeCompare(b.city),
    renderHeaderCell: () => 'Address 1: City',
    renderCell: (item) => item.city,
  }),
  createTableColumn<Account>({
    columnId: 'primaryContact',
    compare: (a, b) => a.primaryContact.localeCompare(b.primaryContact),
    renderHeaderCell: () => 'Primary Contact',
    renderCell: (item) => item.primaryContact,
  }),
  createTableColumn<Account>({
    columnId: 'primaryContactEmail',
    compare: (a, b) => a.primaryContactEmail.localeCompare(b.primaryContactEmail),
    renderHeaderCell: () => 'Email (Primary Contact)',
    renderCell: (item) => item.primaryContactEmail,
  }),
  createTableColumn<Account>({
    columnId: 'status',
    renderHeaderCell: () => 'Status',
    renderCell: () => 'Active',
  }),
];

export function ContactsTab({ matterId }: ContactsTabProps) {
  const styles = useStyles();

  // Filter contacts for this matter (in real app, would filter by matterId)
  const matterContacts = mockContacts.slice(0, 1);
  const matterAccounts = mockAccounts.slice(0, 1);

  return (
    <div className={styles.container}>
      {/* CONTACTS Subgrid */}
      <div className={styles.subgridSection}>
        <div className={styles.sectionHeader}>CONTACTS</div>
        <div className={styles.commandBar}>
          <Toolbar>
            <ToolbarButton icon={<Add20Regular />}>New Contact</ToolbarButton>
            <ToolbarButton icon={<Add20Regular />}>Add Existing Contact</ToolbarButton>
            <ToolbarButton icon={<Add20Regular />}>Add Existing Contact</ToolbarButton>
            <ToolbarButton icon={<ArrowSync20Regular />}>Refresh</ToolbarButton>
            <ToolbarButton icon={<Link20Regular />}>Flow</ToolbarButton>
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
          items={matterContacts}
          columns={contactColumns}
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
          <DataGridBody<Contact>>
            {({ item, rowId }) => (
              <DataGridRow<Contact> key={rowId}>
                {({ renderCell, columnId }) => (
                  <DataGridCell>
                    {columnId === 'name' ? (
                      <Link className={styles.linkCell}>{item.name}</Link>
                    ) : columnId === 'primaryContact' ? (
                      <Link className={styles.linkCell}>{renderCell(item)}</Link>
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
          <Text>Rows: {matterContacts.length}</Text>
        </div>
      </div>

      {/* ORGANIZATIONS Subgrid */}
      <div className={styles.subgridSection}>
        <div className={styles.sectionHeader}>ORGANIZATIONS</div>
        <div className={styles.commandBar}>
          <Toolbar>
            <ToolbarButton icon={<Add20Regular />}>New Account</ToolbarButton>
            <ToolbarButton icon={<Add20Regular />}>Add Existing Account</ToolbarButton>
            <ToolbarButton icon={<ArrowSync20Regular />}>Refresh</ToolbarButton>
            <ToolbarButton icon={<Link20Regular />}>Flow</ToolbarButton>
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
          items={matterAccounts}
          columns={accountColumns}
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
          <DataGridBody<Account>>
            {({ item, rowId }) => (
              <DataGridRow<Account> key={rowId}>
                {({ renderCell, columnId }) => (
                  <DataGridCell>
                    {columnId === 'name' ? (
                      <Link className={styles.linkCell}>{item.name}</Link>
                    ) : columnId === 'primaryContact' ? (
                      <Link className={styles.linkCell}>{renderCell(item)}</Link>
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
          <Text>Rows: {matterAccounts.length}</Text>
        </div>
      </div>
    </div>
  );
}
