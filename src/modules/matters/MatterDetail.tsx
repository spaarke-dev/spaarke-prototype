import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Card,
  CardHeader,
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
} from '@fluentui/react-components';
import {
  ArrowLeft20Regular,
  Save20Regular,
  SaveArrowRight20Regular,
  Add20Regular,
  MoreHorizontal20Regular,
  ChevronDown20Regular,
  Search20Regular,
  Dismiss20Regular,
  WindowNew20Regular,
  ChevronLeft20Regular,
  ChevronRight20Regular,
} from '@fluentui/react-icons';
import { TwoColumnLayout } from '@/layouts/TwoColumnLayout';
import { mockMatters, mockContacts, mockAccounts } from '@/data/mock';
import { ContactsTab } from './ContactsTab';
import { DocumentsTab } from './DocumentsTab';
import { EmailTab } from './EmailTab';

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
  formSection: {
    padding: tokens.spacingHorizontalL,
  },
  sectionHeader: {
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground3,
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  formCard: {
    marginBottom: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalM,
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
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusSmall,
  },
  requiredLabel: {
    color: tokens.colorPaletteRedForeground1,
  },
  sidebarCard: {
    marginBottom: tokens.spacingVerticalM,
  },
  calendar: {
    padding: tokens.spacingHorizontalM,
  },
  calendarHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalS,
  },
  calendarGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: tokens.spacingVerticalXXS,
    textAlign: 'center',
    fontSize: tokens.fontSizeBase200,
  },
  calendarDay: {
    padding: tokens.spacingVerticalXS,
    cursor: 'pointer',
    borderRadius: tokens.borderRadiusSmall,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  calendarDayActive: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
  },
  contactCard: {
    marginBottom: tokens.spacingVerticalM,
  },
  contactField: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  contactLink: {
    color: tokens.colorBrandForeground1,
    cursor: 'pointer',
    flex: 1,
  },
});

export function MatterDetail() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('overview');

  const matter = mockMatters.find((m) => m.id === id);

  if (!matter) {
    return <Text>Matter not found</Text>;
  }

  const renderOverviewTab = () => (
    <TwoColumnLayout
      primary={
        <div className={styles.formSection}>
          {/* INFORMATION Section */}
          <div className={styles.sectionHeader}>INFORMATION</div>
          <Card className={styles.formCard}>
            <div className={styles.fieldRow}>
              <Text className={styles.fieldLabel}>
                Matter Number <span className={styles.requiredLabel}>*</span>
              </Text>
              <div className={styles.fieldValue}>
                <Text>{matter.matterNumber}</Text>
              </div>
            </div>
            <div className={styles.fieldRow}>
              <Text className={styles.fieldLabel}>Matter Title</Text>
              <div className={styles.fieldValue}>
                <Text>{matter.matterTitle}</Text>
              </div>
            </div>
            <div className={styles.fieldRow}>
              <Text className={styles.fieldLabel}>Matter Description</Text>
              <div className={styles.fieldValue}>
                <Text>{matter.description}</Text>
              </div>
            </div>
          </Card>
        </div>
      }
      secondary={
        <div className={styles.formSection}>
          {/* TASKS Section */}
          <Card className={styles.sidebarCard}>
            <CardHeader header={<Text weight="semibold">TASKS</Text>} />
            <div className={styles.calendar}>
              <div className={styles.calendarHeader}>
                <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS }}>
                  <Text weight="semibold">December 2025</Text>
                  <Button appearance="subtle" icon={<ChevronLeft20Regular />} size="small" />
                  <Button appearance="subtle" icon={<ChevronRight20Regular />} size="small" />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS }}>
                  <Text>2025</Text>
                  <Button appearance="subtle" icon={<ChevronLeft20Regular />} size="small" />
                  <Button appearance="subtle" icon={<ChevronRight20Regular />} size="small" />
                </div>
              </div>
              <div className={styles.calendarGrid}>
                <Text size={100}>S</Text>
                <Text size={100}>M</Text>
                <Text size={100}>T</Text>
                <Text size={100}>W</Text>
                <Text size={100}>T</Text>
                <Text size={100}>F</Text>
                <Text size={100}>S</Text>
                <Text size={100}>30</Text>
                <Text size={100}>1</Text>
                <Text size={100}>2</Text>
                <Text size={100}>3</Text>
                <Text size={100}>4</Text>
                <Text size={100}>5</Text>
                <Text size={100}>6</Text>
                <Text size={100}>7</Text>
                <Text size={100}>8</Text>
                <span className={`${styles.calendarDay} ${styles.calendarDayActive}`}>9</span>
                <Text size={100}>10</Text>
                <Text size={100}>11</Text>
                <Text size={100}>12</Text>
                <Text size={100}>13</Text>
              </div>
              <div style={{ marginTop: tokens.spacingVerticalM }}>
                <div className={styles.calendarGrid}>
                  <Text size={100}>Jan</Text>
                  <Text size={100}>Feb</Text>
                  <Text size={100}>Mar</Text>
                  <Text size={100}>Apr</Text>
                  <Text size={100}>May</Text>
                  <Text size={100}>Jun</Text>
                  <Text size={100}>Jul</Text>
                  <Text size={100}>Aug</Text>
                  <Text size={100}>Sep</Text>
                  <Text size={100}>Oct</Text>
                  <Text size={100}>Nov</Text>
                  <Text size={100}>Dec</Text>
                </div>
              </div>
              <Link style={{ display: 'block', marginTop: tokens.spacingVerticalS, fontSize: tokens.fontSizeBase200 }}>
                Go to today
              </Link>
            </div>
          </Card>

          {/* INTERNAL CONTACTS Section */}
          <Card className={styles.contactCard}>
            <CardHeader header={<Text weight="semibold">INTERNAL CONTACTS</Text>} />
            <div style={{ padding: tokens.spacingHorizontalM }}>
              <div className={styles.fieldRow}>
                <Text className={styles.fieldLabel}>Attorney 1</Text>
                <div className={styles.contactField}>
                  <Avatar size={20} name={matter.responsibleAttorney} />
                  <Link className={styles.contactLink}>{matter.responsibleAttorney}</Link>
                  <Button appearance="subtle" icon={<Dismiss20Regular />} size="small" />
                  <Button appearance="subtle" icon={<Search20Regular />} size="small" />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <Text className={styles.fieldLabel}>Attorney 2</Text>
                <div className={styles.contactField}>
                  <Avatar size={20} name={matter.attorney2} />
                  <Link className={styles.contactLink}>{matter.attorney2}</Link>
                  <Button appearance="subtle" icon={<Dismiss20Regular />} size="small" />
                  <Button appearance="subtle" icon={<Search20Regular />} size="small" />
                </div>
              </div>
            </div>
          </Card>

          {/* EXTERNAL CONTACTS Section */}
          <Card className={styles.contactCard}>
            <CardHeader header={<Text weight="semibold">EXTERNAL CONTACTS</Text>} />
            <div style={{ padding: tokens.spacingHorizontalM }}>
              <div className={styles.fieldRow}>
                <Text className={styles.fieldLabel}>Client</Text>
                <div className={styles.contactField}>
                  <Avatar size={20} name={matter.clientName} icon={<WindowNew20Regular />} />
                  <Link className={styles.contactLink}>{matter.clientName}</Link>
                  <Button appearance="subtle" icon={<Dismiss20Regular />} size="small" />
                  <Button appearance="subtle" icon={<Search20Regular />} size="small" />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <Text className={styles.fieldLabel}>Client Contact 1</Text>
                <div className={styles.contactField}>
                  <Avatar size={20} name={mockContacts[0]?.name} />
                  <Link className={styles.contactLink}>{mockContacts[0]?.name}</Link>
                  <Button appearance="subtle" icon={<Dismiss20Regular />} size="small" />
                  <Button appearance="subtle" icon={<Search20Regular />} size="small" />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <Text className={styles.fieldLabel}>Client Contact 2</Text>
                <div className={styles.contactField}>
                  <Avatar size={20} name={mockContacts[0]?.name} />
                  <Link className={styles.contactLink}>{mockContacts[0]?.name}</Link>
                  <Button appearance="subtle" icon={<Dismiss20Regular />} size="small" />
                  <Button appearance="subtle" icon={<Search20Regular />} size="small" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      }
    />
  );

  const renderTabContent = () => {
    switch (selectedTab) {
      case 'overview':
        return renderOverviewTab();
      case 'contacts':
        return <ContactsTab matterId={id} />;
      case 'documents':
        return <DocumentsTab matterId={id} />;
      case 'email':
        return <EmailTab matterId={id} />;
      case 'related':
        return (
          <div className={styles.formSection}>
            <Text>Related tab content - placeholder</Text>
          </div>
        );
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
            onClick={() => navigate('/matters')}
          />
          <div className={styles.recordTitle}>
            <div className={styles.titleRow}>
              <Text size={500} weight="semibold">{matter.matterNumber}</Text>
              <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>- Saved</Text>
            </div>
            <div className={styles.subtitleRow}>
              <Text>Matter</Text>
              <Text>·</Text>
              <Menu>
                <MenuTrigger disableButtonEnhancement>
                  <Button appearance="subtle" size="small" style={{ minHeight: 'auto', padding: 0 }}>
                    <Text>Matter</Text>
                    <ChevronDown20Regular />
                  </Button>
                </MenuTrigger>
                <MenuPopover>
                  <MenuList>
                    <MenuItem>Matter</MenuItem>
                    <MenuItem>Litigation</MenuItem>
                    <MenuItem>Corporate</MenuItem>
                  </MenuList>
                </MenuPopover>
              </Menu>
            </div>
          </div>
        </div>
        <div className={styles.headerCenter}>
          <div className={styles.headerInfo}>
            <Badge color="success" appearance="filled">Active</Badge>
            <Text className={styles.headerInfoLabel}>Status Reason</Text>
          </div>
          <div className={styles.headerInfo}>
            <Link className={styles.headerInfoValue}>{matter.modifiedBy}</Link>
            <Text className={styles.headerInfoLabel}>Modified By</Text>
          </div>
          <div className={styles.headerInfo}>
            <Text>{matter.modifiedOn}</Text>
            <Text className={styles.headerInfoLabel}>Modified On</Text>
          </div>
          <div className={styles.ownerSection}>
            <Avatar name={matter.owner} size={32} />
            <div>
              <Link className={styles.headerInfoValue}>{matter.owner}</Link>
              <br />
              <Text className={styles.headerInfoLabel}>Owner</Text>
            </div>
            <Button appearance="subtle" icon={<ChevronDown20Regular />} size="small" />
          </div>
          <div className={styles.commandSection}>
            <Button appearance="subtle" icon={<Save20Regular />}>Save</Button>
            <Button appearance="subtle" icon={<SaveArrowRight20Regular />}>Save & Close</Button>
            <Button appearance="subtle" icon={<Add20Regular />}>New</Button>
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
                  <MenuItem>Add to Queue</MenuItem>
                  <MenuItem>Queue Item Details</MenuItem>
                  <MenuItem>Assign</MenuItem>
                  <MenuItem>Flow</MenuItem>
                  <MenuItem>Word Templates</MenuItem>
                  <MenuItem>Run Report</MenuItem>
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
          <Tab value="contacts">Contacts</Tab>
          <Tab value="documents">Documents</Tab>
          <Tab value="email">Email</Tab>
          <Tab value="related">
            Related
            <ChevronDown20Regular style={{ marginLeft: tokens.spacingHorizontalXS }} />
          </Tab>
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
