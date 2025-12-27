import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  TabList,
  Tab,
  Button,
  Badge,
  Avatar,
  Link,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  Card,
  Input,
  DataGrid,
  DataGridHeader,
  DataGridRow,
  DataGridHeaderCell,
  DataGridBody,
  DataGridCell,
  TableColumnDefinition,
  createTableColumn,
} from '@fluentui/react-components';
import {
  ArrowLeft20Regular,
  Save20Regular,
  SaveArrowRight20Regular,
  MoreHorizontal20Regular,
  ChevronDown20Regular,
  WindowNew20Regular,
  ArrowSync20Regular,
  Add20Regular,
  Search20Regular,
  CloudArrowUp20Regular,
  LockClosed20Regular,
} from '@fluentui/react-icons';
import { mockDocuments } from '@/data/mock';
import { TwoColumnLayout } from '@/layouts/TwoColumnLayout';

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  recordHeader: {
    display: 'flex',
    alignItems: 'center',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
    gap: tokens.spacingHorizontalL,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  backButton: {
    minWidth: '32px',
  },
  recordTitle: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  subtitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  headerCenter: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
    marginLeft: 'auto',
  },
  headerInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  headerInfoLabel: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase100,
  },
  headerInfoValue: {
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
  },
  ownerSection: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    paddingRight: tokens.spacingHorizontalM,
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    marginRight: tokens.spacingHorizontalS,
  },
  commandSection: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  formAssistButton: {
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    marginLeft: tokens.spacingHorizontalM,
  },
  tabContainer: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    paddingLeft: tokens.spacingHorizontalL,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    display: 'flex',
  },
  mainContent: {
    flex: 1,
    overflow: 'auto',
  },
  overviewContent: {
    display: 'flex',
    height: '100%',
  },
  emailPreview: {
    flex: 1,
    padding: tokens.spacingHorizontalL,
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    overflow: 'auto',
  },
  emailToolbar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalM,
    paddingBottom: tokens.spacingVerticalS,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  emailHeader: {
    marginBottom: tokens.spacingVerticalL,
  },
  emailField: {
    display: 'flex',
    marginBottom: tokens.spacingVerticalS,
  },
  emailFieldLabel: {
    fontWeight: tokens.fontWeightSemibold,
    minWidth: '80px',
  },
  emailFieldValue: {
    color: tokens.colorNeutralForeground1,
  },
  emailBody: {
    marginTop: tokens.spacingVerticalL,
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap',
  },
  sidebar: {
    width: '350px',
    padding: tokens.spacingHorizontalL,
    overflow: 'auto',
  },
  sidebarSection: {
    marginBottom: tokens.spacingVerticalL,
  },
  sectionHeader: {
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground3,
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  fieldRow: {
    marginBottom: tokens.spacingVerticalM,
  },
  fieldLabel: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    marginBottom: tokens.spacingVerticalXXS,
    display: 'block',
  },
  fieldValue: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  fieldInput: {
    flex: 1,
  },
  linkText: {
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
  },
  tldrSection: {
    backgroundColor: tokens.colorNeutralBackground2,
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
    marginBottom: tokens.spacingVerticalM,
  },
  tldrHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  tldrContent: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: '1.5',
  },
  keywordBadge: {
    marginRight: tokens.spacingHorizontalXS,
    marginBottom: tokens.spacingVerticalXS,
  },
  analysisSection: {
    padding: tokens.spacingHorizontalL,
  },
  analysisHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalM,
  },
  historySection: {
    padding: tokens.spacingHorizontalL,
  },
  checkInOutSection: {
    marginBottom: tokens.spacingVerticalXL,
  },
  checkInOutGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: tokens.spacingHorizontalL,
  },
  versionsSection: {
    marginTop: tokens.spacingVerticalXL,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacingVerticalXXL,
    color: tokens.colorNeutralForeground2,
  },
  footer: {
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  commandBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: tokens.spacingVerticalS,
    gap: tokens.spacingHorizontalS,
  },
});

interface AnalysisProject {
  id: string;
  name: string;
  statusReason: string;
  createdOn: string;
  owner: string;
}

const analysisColumns: TableColumnDefinition<AnalysisProject>[] = [
  createTableColumn<AnalysisProject>({
    columnId: 'name',
    compare: (a, b) => a.name.localeCompare(b.name),
    renderHeaderCell: () => 'Name',
    renderCell: (item) => item.name,
  }),
  createTableColumn<AnalysisProject>({
    columnId: 'statusReason',
    compare: (a, b) => a.statusReason.localeCompare(b.statusReason),
    renderHeaderCell: () => 'Status Reason',
    renderCell: (item) => item.statusReason,
  }),
  createTableColumn<AnalysisProject>({
    columnId: 'createdOn',
    compare: (a, b) => a.createdOn.localeCompare(b.createdOn),
    renderHeaderCell: () => 'Created On',
    renderCell: (item) => item.createdOn,
  }),
  createTableColumn<AnalysisProject>({
    columnId: 'owner',
    compare: (a, b) => a.owner.localeCompare(b.owner),
    renderHeaderCell: () => 'Owner',
    renderCell: (item) => item.owner,
  }),
];

const mockAnalysisProjects: AnalysisProject[] = [
  {
    id: 'analysis-1',
    name: 'Analysis Project',
    statusReason: 'Draft',
    createdOn: '12/12/2025 11:24 AM',
    owner: 'Ralph Schroeder (Available)',
  },
];

export function DocumentDetail() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('overview');

  const document = mockDocuments.find((d) => d.id === id) || mockDocuments[0];

  const renderOverviewTab = () => (
    <div className={styles.overviewContent}>
      {/* Email Preview */}
      <div className={styles.emailPreview}>
        <div className={styles.emailToolbar}>
          <Button appearance="subtle" icon={<ArrowSync20Regular />}>Refresh</Button>
          <Text size={200}>Checked in</Text>
        </div>
        <div className={styles.emailHeader}>
          <div className={styles.emailField}>
            <Text className={styles.emailFieldLabel}>From:</Text>
            <Text className={styles.emailFieldValue}>KTS ReportOut &lt;KTSDocketing@kilpatricktownsendup.com&gt;</Text>
          </div>
          <div className={styles.emailField}>
            <Text className={styles.emailFieldLabel}>Sent on:</Text>
            <Text className={styles.emailFieldValue}>Wednesday, November 8, 2023 3:31:12 AM</Text>
          </div>
          <div className={styles.emailField}>
            <Text className={styles.emailFieldLabel}>To:</Text>
            <Text className={styles.emailFieldValue}>bobox@boatechnology.com; carly.george@boatechnology.com; Legal@boatechnology.com; boa@thelioservices.com; 1353777@ktlaw.com;</Text>
          </div>
          <div className={styles.emailField}>
            <Text className={styles.emailFieldLabel}>CC:</Text>
            <Text className={styles.emailFieldValue}>tbello@kilpatricktownsend.com</Text>
          </div>
          <div className={styles.emailField}>
            <Text className={styles.emailFieldLabel}>Subject:</Text>
            <Text className={styles.emailFieldValue}>Notice of Allowance / Client Ref. BOA.P0053US02 // KTS Ref. 093277-1353777-BOA.P0053US02</Text>
          </div>
          <div className={styles.emailField}>
            <Text className={styles.emailFieldLabel}>Attachments:</Text>
            <Link className={styles.linkText}>IP-17965564-11-03-2023.pdf (622.39 KB)</Link>
          </div>
        </div>
        <div className={styles.emailBody}>
          <Text>U.S. Application No.: 17/965,564</Text>
          <br />
          <Text>Filing Date: 10/13/2023</Text>
          <br />
          <Text>Title: REEL BASED CLOSURE SYSTEM</Text>
          <br />
          <Text>Assignee: Boa Technology Inc.</Text>
          <br />
          <Text>First Inventor: Randon Kruse</Text>
          <br />
          <Text>Client Ref.: BOA.P0053US02</Text>
          <br />
          <Text>KTS Ref.: 093277-1353777-BOA.P0053US02</Text>
          <br /><br />
          <Text>Attached is a Notice of Allowance dated 11/03/2023 that we received for the above-referenced patent application from the U.S. Patent and Trademark Office (USPTO). Congratulations!</Text>
          <br /><br />
          <Text>The deadline to pay the issue fee is:</Text>
          <br /><br />
          <Text style={{ fontWeight: tokens.fontWeightSemibold }}>3 MONTHS FROM 11/03/2023</Text>
          <br /><br />
          <Text>This deadline is NOT EXTENDABLE. If the issue fee is not paid by this date, the application will become abandoned. Unless otherwise instructed, we will pay the issue fee before the deadline.</Text>
        </div>
      </div>

      {/* Sidebar */}
      <div className={styles.sidebar}>
        <div className={styles.sidebarSection}>
          <div className={styles.sectionHeader}>CHECK IN / CHECK OUT</div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked In Date</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked In By</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" />
              <Button appearance="subtle" icon={<Search20Regular />} size="small" />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked Out By</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" />
              <Button appearance="subtle" icon={<Search20Regular />} size="small" />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked Out Date</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" />
            </div>
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <div className={styles.sectionHeader}>PROFILE</div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>File Name</Text>
            <Text size={200}>Notice of Allowance  Client Ref BOAP0053US02  KTS Ref 093277-1353777-BOAP0053US02...</Text>
          </div>
          <div className={styles.fieldRow}>
            <Link className={styles.linkText} style={{ fontSize: tokens.fontSizeBase200 }}>
              https://spaarke.sharepoint.com/contentstorage/CSP_585b84c8-8043-4676-965e-d92e...
            </Link>
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <div className={styles.sectionHeader}>SUMMARY</div>
          <div className={styles.tldrSection}>
            <Text className={styles.tldrHeader}>TL;DR</Text>
            <Text className={styles.tldrContent}>
              Notice of Allowance received for U.S. Patent Application No. 17/965,564.
              Deadline to pay the issue fee is three months from 11/03/2023.
              Failure to pay the fee will result in application abandonment.
              Continuation or divisional applications must be filed before the patent issues.
              Instructions are needed before the fee payment to ensure filing of any continuation or divisional.
            </Text>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>File Summary</Text>
            <Text size={200}>
              The email serves as a Notice of Allowance for U.S. Patent Application No. 17/965,564 related
              to a reel-based closure system, informing Boa Technology Inc. of the next steps required to
              secure the patent. It emphasizes the importance of paying the issue fee within three months
              to avoid abandonment of the application.
            </Text>
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <Text className={styles.fieldLabel}>Keywords</Text>
          <div style={{ marginTop: tokens.spacingVerticalS }}>
            <Badge className={styles.keywordBadge} appearance="outline">reel-based closure device</Badge>
            <Badge className={styles.keywordBadge} appearance="outline">spool</Badge>
            <Badge className={styles.keywordBadge} appearance="outline">tension member</Badge>
            <Badge className={styles.keywordBadge} appearance="outline">biasing component</Badge>
            <Badge className={styles.keywordBadge} appearance="outline">coil spring</Badge>
            <Badge className={styles.keywordBadge} appearance="outline">knob</Badge>
            <Badge className={styles.keywordBadge} appearance="outline">Kilpatrick Townsend</Badge>
          </div>
        </div>

        <Button appearance="subtle" style={{ marginTop: tokens.spacingVerticalM }}>
          Show hidden icons
        </Button>
      </div>
    </div>
  );

  const renderAnalysisTab = () => (
    <div className={styles.analysisSection}>
      <div className={styles.sectionHeader}>ANALYSIS PROJECTS</div>
      <div className={styles.analysisHeader}>
        <Menu>
          <MenuTrigger disableButtonEnhancement>
            <Button appearance="subtle">
              All Analyses
              <ChevronDown20Regular />
            </Button>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem>All Analyses</MenuItem>
              <MenuItem>My Analyses</MenuItem>
              <MenuItem>Draft</MenuItem>
              <MenuItem>Complete</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
        <div className={styles.commandBar}>
          <Button appearance="subtle" icon={<Add20Regular />}>New Analysis</Button>
          <Button appearance="subtle" icon={<ArrowSync20Regular />}>Refresh</Button>
          <Button appearance="subtle">See associated records</Button>
        </div>
      </div>
      <DataGrid
        items={mockAnalysisProjects}
        columns={analysisColumns}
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
        <DataGridBody<AnalysisProject>>
          {({ item, rowId }) => (
            <DataGridRow<AnalysisProject> key={rowId}>
              {({ renderCell, columnId }) => (
                <DataGridCell>
                  {columnId === 'name' ? (
                    <Link className={styles.linkText}>{item.name}</Link>
                  ) : columnId === 'owner' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS }}>
                      <Avatar size={20} name={item.owner} />
                      <Link className={styles.linkText}>{item.owner}</Link>
                    </div>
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
        <Text>Rows: {mockAnalysisProjects.length}</Text>
      </div>
    </div>
  );

  const renderHistoryTab = () => (
    <div className={styles.historySection}>
      <div className={styles.checkInOutSection}>
        <div className={styles.sectionHeader}>CHECK IN / CHECK OUT</div>
        <div className={styles.checkInOutGrid}>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked Out By</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" />
              <Button appearance="subtle" icon={<Search20Regular />} size="small" />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked In By</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" />
              <Button appearance="subtle" icon={<Search20Regular />} size="small" />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked Out Date</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" type="date" />
            </div>
          </div>
          <div className={styles.fieldRow}>
            <Text className={styles.fieldLabel}>Checked In Date</Text>
            <div className={styles.fieldValue}>
              <Input className={styles.fieldInput} placeholder="---" type="date" />
            </div>
          </div>
        </div>
      </div>

      <div className={styles.versionsSection}>
        <div className={styles.sectionHeader}>VERSIONS</div>
        <div className={styles.commandBar}>
          <Button appearance="subtle" icon={<Add20Regular />}>New File Version</Button>
          <Button appearance="subtle" icon={<Add20Regular />}>Add Existing File Versi...</Button>
          <Button appearance="subtle" icon={<ArrowSync20Regular />}>Refresh</Button>
          <Button appearance="subtle">Flow</Button>
          <Menu>
            <MenuTrigger disableButtonEnhancement>
              <Button appearance="subtle" icon={<MoreHorizontal20Regular />} />
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem>Delete</MenuItem>
                <MenuItem>Export to Excel</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </div>
        <DataGrid
          items={[]}
          columns={[
            createTableColumn({ columnId: 'versionNumber', renderHeaderCell: () => 'Version Number', renderCell: () => '' }),
            createTableColumn({ columnId: 'statusReason', renderHeaderCell: () => 'Status Reason', renderCell: () => '' }),
            createTableColumn({ columnId: 'createdOn', renderHeaderCell: () => 'Created On', renderCell: () => '' }),
          ]}
          sortable
          selectionMode="multiselect"
        >
          <DataGridHeader>
            <DataGridRow>
              {({ renderHeaderCell }) => (
                <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
              )}
            </DataGridRow>
          </DataGridHeader>
          <DataGridBody>
            {() => null}
          </DataGridBody>
        </DataGrid>
        <div className={styles.emptyState}>
          <Text>We didn't find anything to show here</Text>
        </div>
        <div className={styles.footer}>
          <Text>Rows: 0</Text>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (selectedTab) {
      case 'overview':
        return renderOverviewTab();
      case 'analysis':
        return renderAnalysisTab();
      case 'history':
        return renderHistoryTab();
      default:
        return renderOverviewTab();
    }
  };

  return (
    <div className={styles.page}>
      {/* Record Header with Command Bar */}
      <div className={styles.recordHeader}>
        <div className={styles.headerLeft}>
          <Button
            className={styles.backButton}
            appearance="subtle"
            icon={<ArrowLeft20Regular />}
            onClick={() => navigate(-1)}
          />
          <div className={styles.recordTitle}>
            <div className={styles.titleRow}>
              <Text size={400} weight="semibold">{document.name.substring(0, 70)}...</Text>
              <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>- Saved</Text>
            </div>
            <div className={styles.subtitleRow}>
              <Text>Document</Text>
            </div>
          </div>
        </div>
        <div className={styles.headerCenter}>
          <div className={styles.headerInfo}>
            <Badge color="success" appearance="filled">Active</Badge>
            <Text className={styles.headerInfoLabel}>Status</Text>
          </div>
          <div className={styles.headerInfo}>
            <Badge appearance="outline">Draft</Badge>
            <Text className={styles.headerInfoLabel}>Status Reason</Text>
          </div>
          <div className={styles.ownerSection}>
            <Avatar name="Ralph Schroeder" size={32} />
            <div>
              <Link className={styles.headerInfoValue}>Ralph Schroeder</Link>
              <br />
              <Text className={styles.headerInfoLabel}>Owner</Text>
            </div>
            <Button appearance="subtle" icon={<ChevronDown20Regular />} size="small" />
          </div>
          <div className={styles.commandSection}>
            <Button appearance="subtle" icon={<Save20Regular />}>Save</Button>
            <Button appearance="subtle" icon={<LockClosed20Regular />}>Check Out</Button>
            <Button appearance="subtle" icon={<SaveArrowRight20Regular />}>Save & Close</Button>
            <Menu>
              <MenuTrigger disableButtonEnhancement>
                <Button appearance="subtle" icon={<MoreHorizontal20Regular />} />
              </MenuTrigger>
              <MenuPopover>
                <MenuList>
                  <MenuItem>Deactivate</MenuItem>
                  <MenuItem>Delete</MenuItem>
                  <MenuItem>Refresh</MenuItem>
                  <MenuItem>Check Access</MenuItem>
                  <MenuItem>Flow</MenuItem>
                  <MenuItem>Word Templates</MenuItem>
                </MenuList>
              </MenuPopover>
            </Menu>
            <Button appearance="subtle" icon={<WindowNew20Regular />} />
          </div>
          <Button className={styles.formAssistButton} appearance="subtle" icon={<WindowNew20Regular />}>
            Form assist
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabContainer}>
        <TabList
          selectedValue={selectedTab}
          onTabSelect={(_e, data) => setSelectedTab(data.value as string)}
        >
          <Tab value="overview">Overview</Tab>
          <Tab value="analysis">Analysis</Tab>
          <Tab value="history">History</Tab>
        </TabList>
      </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.mainContent}>
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
}
