import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Title2,
  Text,
  Button,
  Badge,
  TabList,
  Tab,
  SelectTabEventHandler,
  Dropdown,
  Option,
} from '@fluentui/react-components';
import {
  Alert24Regular,
  Home24Regular,
  Briefcase24Regular,
  People24Regular,
  ReceiptMoney24Regular,
  DataBarVertical24Regular,
  ChatMultiple24Regular,
  Document20Regular,
  Mail20Regular,
  Chat20Regular,
  Info20Regular,
  Attach16Regular,
  Open16Regular,
  ArrowReply16Regular,
  ChatMultiple16Regular,
} from '@fluentui/react-icons';
import { FirmMetrics } from './lawFirm/components/FirmMetrics';
import { ClientMattersDataGrid } from './lawFirm/components/ClientMattersDataGrid';
import { TimeEntriesDataGrid } from './lawFirm/components/TimeEntriesDataGrid';
import { InvoicesDataGrid } from './lawFirm/components/InvoicesDataGrid';
import { LawFirmQuickActions } from './lawFirm/components/LawFirmQuickActions';
import { RespondToAssignmentDialog } from './lawFirm/components/RespondToAssignmentDialog';
import { DashboardsTab } from './components/DashboardsTab';
import { NotificationPanel } from './components/NotificationPanel';
import { CalendarView } from './components/CalendarView';
import {
  mockFirmMatters,
  mockClients,
  mockAttorneys,
  mockInvoices,
  mockTimeEntries,
  mockClientCommunications,
  mockActivities,
} from './lawFirm/mockData';
import { mockCriticalDates } from './data/mockData';
import type { FirmMatter } from './lawFirm/types';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalXL}`,
    paddingBottom: `${tokens.spacingVerticalXXL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalXL,
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  pageTitle: {
    color: tokens.colorNeutralForeground1,
  },
  pageSubtitle: {
    color: tokens.colorNeutralForeground3,
  },
  firmName: {
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorBrandForeground1,
    fontWeight: tokens.fontWeightSemibold,
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
  },
  clientFilter: {
    minWidth: '200px',
  },
  tabBar: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
    backgroundColor: tokens.colorNeutralBackground1,
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    padding: `0 ${tokens.spacingHorizontalXL}`,
  },
  tabList: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: tokens.spacingVerticalXL,
    paddingTop: tokens.spacingVerticalXXL,
    overflow: 'auto',
  },
  overviewContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXL,
  },
  twoColumnLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: `${tokens.spacingHorizontalXXXL}`,
    '@media (max-width: 1024px)': {
      gridTemplateColumns: '1fr',
    },
  },
  sectionCard: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  sectionHeaderBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    backgroundColor: tokens.colorNeutralBackground3,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  sectionContent: {
    padding: tokens.spacingVerticalL,
  },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: tokens.spacingVerticalM,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  itemLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  itemTitle: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  itemSubtitle: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  viewAllLink: {
    cursor: 'pointer',
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    ':hover': {
      textDecoration: 'underline',
    },
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
  },
});

type TabValue = 'overview' | 'client-matters' | 'team' | 'billing' | 'client-portal' | 'calendar' | 'dashboards';

/**
 * LawFirmVariant - Outside counsel perspective on legal operations
 * Views the SAME data as Corporate variant, but with firm-specific context
 */
export const LawFirmVariant: React.FC = () => {
  const styles = useStyles();
  const [selectedTab, setSelectedTab] = useState<TabValue>('overview');
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string>('all');

  const handleTabSelect: SelectTabEventHandler = (_event, data) => {
    setSelectedTab(data.value as TabValue);
  };

  const handleMatterClick = (matter: FirmMatter) => {
    console.log('Matter clicked:', matter);
  };

  const handleNotificationCenter = () => {
    setIsNotificationPanelOpen(true);
  };

  const handleNewMatter = () => console.log('New Matter');
  const handleNewProject = () => console.log('New Project');
  const handleUploadDocument = () => console.log('Upload Document');
  const handleUploadInvoice = () => console.log('Upload Invoice');
  const handleSearch = (query: string, scope: any) => console.log('Search:', query, scope);
  const handleAITools = () => console.log('AI Tools');

  // Filter data by selected client
  const filteredMatters = selectedClient === 'all'
    ? mockFirmMatters
    : mockFirmMatters.filter(m => m.clientName === selectedClient);

  const filteredInvoices = selectedClient === 'all'
    ? mockInvoices
    : mockInvoices.filter(i => i.clientName === selectedClient);

  const filteredTimeEntries = selectedClient === 'all'
    ? mockTimeEntries
    : mockTimeEntries.filter(t => t.clientName === selectedClient);

  // Calculate totals
  const totalWIP = filteredMatters.reduce((sum, m) => sum + m.wipAmount, 0);
  const totalBillable = filteredMatters.reduce((sum, m) => sum + m.hoursBilled, 0);
  const avgUtilization = Math.round(mockAttorneys.reduce((sum, a) => sum + a.utilizationRate, 0) / mockAttorneys.length);

  // New assignments requiring response
  const newAssignments = mockClientCommunications.filter(c => c.type === 'request' || c.type === 'approval');

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.header}>
        {/* <div className={styles.headerLeft}>
          <Text className={styles.firmName}>Smith & Co LLP</Text>
          <Title2 className={styles.pageTitle}>
            Legal Operations Intelligence
          </Title2>
          <Text className={styles.pageSubtitle}>
            Client collaboration and firm operations workspace
          </Text>
        </div> */}

        <div className={styles.headerRight}>
          {/* Client Filter */}
          <Dropdown
            className={styles.clientFilter}
            value={selectedClient === 'all' ? 'All Clients' : selectedClient}
            onOptionSelect={(_, data) => setSelectedClient(data.optionValue as string)}
            placeholder="Filter by client"
          >
            <Option value="all">All Clients</Option>
            {mockClients.map(client => (
              <Option key={client.id} value={client.name}>{client.name}</Option>
            ))}
          </Dropdown>

          {/* Toolbar */}
          <LawFirmQuickActions
            onNewMatter={handleNewMatter}
            onNewProject={handleNewProject}
            onUploadDocument={handleUploadDocument}
            onUploadInvoice={handleUploadInvoice}
            onSearch={handleSearch}
            onAITools={handleAITools}
          />
        </div>
      </div>

      {/* Tab Navigation */}
      <div className={styles.tabBar}>
        <TabList selectedValue={selectedTab} onTabSelect={handleTabSelect} size="large" className={styles.tabList}>
          <Tab icon={<Home24Regular />} value="overview">
            Overview
          </Tab>
          <Tab icon={<Briefcase24Regular />} value="client-matters">
            Client Matters
          </Tab>
          <Tab icon={<People24Regular />} value="team">
            Team
          </Tab>
          <Tab icon={<ReceiptMoney24Regular />} value="billing">
            Billing & Time
            <Badge appearance="filled" color="important" size="small" style={{ marginLeft: '8px' }}>
              {filteredInvoices.filter(i => i.status === 'pending' || i.status === 'draft').length}
            </Badge>
          </Tab>
          <Tab icon={<ChatMultiple24Regular />} value="client-portal">
            Client Portal
            <Badge appearance="filled" color="danger" size="small" style={{ marginLeft: '8px' }}>
              {mockClientCommunications.filter(c => c.requiresResponse).length}
            </Badge>
          </Tab>
          <Tab icon={<ChatMultiple24Regular />} value="calendar">
            Calendar
          </Tab>
          <Tab icon={<DataBarVertical24Regular />} value="dashboards">
            Dashboards
          </Tab>
        </TabList>

        {/* Notifications - Far Right */}
        <Button
          appearance="subtle"
          icon={<Alert24Regular />}
          onClick={handleNotificationCenter}
          className={styles.notificationButton}
          size="medium"
          aria-label={`Notifications: ${mockClientCommunications.length} pending`}
        >
          <Badge
            appearance="filled"
            color="danger"
            size="small"
            className={styles.notificationBadge}
          >
            {mockClientCommunications.length}
          </Badge>
        </Button>
      </div>

      {/* Tab Content */}
      <div className={styles.content}>
        {selectedTab === 'overview' && (
          <div className={styles.overviewContent}>
            {/* Firm Metrics */}
            <FirmMetrics
              totalBillableHours={totalBillable}
              wipAmount={totalWIP}
              utilizationRate={avgUtilization}
              activeMatters={filteredMatters.length}
            />

            {/* Two Column: New Assignments + Invoices Pending */}
            <div className={styles.twoColumnLayout}>
              {/* New Assignments */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeaderBar}>
                  <Title2>New Assignments</Title2>
                  <Text className={styles.viewAllLink}>
                    View All {newAssignments.length} →
                  </Text>
                </div>
                <div>
                  {newAssignments.slice(0, 3).map((assignment) => (
                    <div key={assignment.id} className={styles.listItem}>
                      <div className={styles.itemLeft}>
                        <Text className={styles.itemTitle}>{assignment.subject}</Text>
                        <Text className={styles.itemSubtitle}>
                          {assignment.clientName} • {assignment.from}
                        </Text>
                      </div>
                      <div>
                        <RespondToAssignmentDialog
                          trigger={
                            <Button appearance="primary" size="small">
                              Respond
                            </Button>
                          }
                          assignmentSubject={assignment.subject}
                          clientName={assignment.clientName}
                          onSubmit={(data) => console.log('Assignment response:', data)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invoices Pending */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeaderBar}>
                  <Title2>Invoices</Title2>
                  <Text className={styles.viewAllLink} onClick={() => setSelectedTab('billing')}>
                    View All {filteredInvoices.length} →
                  </Text>
                </div>
                <div>
                  {filteredInvoices.slice(0, 3).map((invoice) => (
                    <div key={invoice.id} className={styles.listItem}>
                      <div className={styles.itemLeft}>
                        <Text className={styles.itemTitle}>{invoice.invoiceNumber}</Text>
                        <Text className={styles.itemSubtitle}>
                          {invoice.matterName} • {invoice.clientName}
                        </Text>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: tokens.spacingVerticalXXS }}>
                        <Text style={{ fontWeight: tokens.fontWeightSemibold }}>
                          ${invoice.amount.toLocaleString()}
                        </Text>
                        <Badge
                          appearance="filled"
                          color={invoice.status === 'overdue' ? 'danger' : invoice.status === 'sent' ? 'warning' : invoice.status === 'paid' ? 'success' : 'informative'}
                          size="small"
                        >
                          {invoice.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'client-matters' && (
          <ClientMattersDataGrid
            matters={filteredMatters}
            onMatterClick={handleMatterClick}
          />
        )}

        {selectedTab === 'team' && (
          <div className={styles.overviewContent}>
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeaderBar}>
                <Title2>Team Utilization</Title2>
              </div>
              <div>
                {mockAttorneys.map((attorney) => (
                  <div key={attorney.id} className={styles.listItem}>
                    <div className={styles.itemLeft}>
                      <Text className={styles.itemTitle}>{attorney.name}</Text>
                      <Text className={styles.itemSubtitle}>
                        {attorney.role} • {attorney.practiceAreas.join(', ')}
                      </Text>
                    </div>
                    <div style={{ display: 'flex', gap: tokens.spacingHorizontalL, alignItems: 'center' }}>
                      <div style={{ textAlign: 'right' }}>
                        <Text style={{ fontWeight: tokens.fontWeightSemibold }}>
                          {attorney.billableHoursActual} hrs
                        </Text>
                        <Text className={styles.itemSubtitle}>
                          / {attorney.billableHoursTarget} target
                        </Text>
                      </div>
                      <Badge
                        appearance="filled"
                        color={attorney.utilizationRate >= 85 ? 'success' : attorney.utilizationRate >= 75 ? 'warning' : 'danger'}
                        size="medium"
                      >
                        {attorney.utilizationRate}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'billing' && (
          <div className={styles.overviewContent}>
            {/* Accrued Billable Time */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeaderBar}>
                <Title2>Accrued Billable Time</Title2>
              </div>
              <div>
                <TimeEntriesDataGrid entries={filteredTimeEntries} />
              </div>
            </div>

            {/* Invoices */}
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeaderBar}>
                <Title2>Invoices</Title2>
              </div>
              <div>
                <InvoicesDataGrid invoices={filteredInvoices} />
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'client-portal' && (
          <div className={styles.overviewContent}>
            <div className={styles.sectionCard}>
              <div className={styles.sectionHeaderBar}>
                <Title2>Client Communications</Title2>
              </div>
              <div>
                {mockClientCommunications.map((comm) => (
                  <div key={comm.id} className={styles.listItem}>
                    <div style={{ display: 'flex', alignItems: 'start', gap: tokens.spacingHorizontalM, flex: 1 }}>
                      {comm.type === 'document' && <Document20Regular />}
                      {comm.type === 'email' && <Mail20Regular />}
                      {comm.type === 'teams-chat' && <Chat20Regular />}
                      {comm.type === 'status-update' && <Info20Regular />}
                      <div className={styles.itemLeft}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS }}>
                          <Text className={styles.itemTitle}>{comm.subject}</Text>
                          {comm.isUnread && (
                            <Badge appearance="filled" color="brand" size="small">
                              New
                            </Badge>
                          )}
                        </div>
                        <Text className={styles.itemSubtitle}>
                          {comm.matterName} • {comm.clientName}
                        </Text>
                        <Text className={styles.itemSubtitle}>
                          From: {comm.from} • {comm.date.toLocaleDateString()} {comm.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                        {comm.preview && (
                          <Text style={{ fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground3, marginTop: tokens.spacingVerticalXS }}>
                            {comm.preview}
                          </Text>
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: tokens.spacingHorizontalM, alignItems: 'center' }}>
                      {comm.documentType && (
                        <Badge appearance="outline" color="brand" size="small">
                          {comm.documentType}
                        </Badge>
                      )}
                      {comm.hasAttachments && (
                        <Badge appearance="outline" size="small">
                          <Attach16Regular /> Attachment
                        </Badge>
                      )}
                      {comm.type === 'document' && (
                        <Button appearance="subtle" size="small" icon={<Open16Regular />}>
                          View
                        </Button>
                      )}
                      {comm.type === 'email' && (
                        <Button appearance="subtle" size="small" icon={<ArrowReply16Regular />}>
                          Reply
                        </Button>
                      )}
                      {comm.type === 'teams-chat' && (
                        <Button appearance="subtle" size="small" icon={<ChatMultiple16Regular />}>
                          View Thread
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'calendar' && (
          <CalendarView
            dates={mockCriticalDates}
            initialView="week"
            onDateClick={(date) => console.log('Date clicked:', date)}
          />
        )}

        {selectedTab === 'dashboards' && <DashboardsTab />}
      </div>

      {/* Notification Panel */}
      <NotificationPanel
        activities={mockActivities}
        isOpen={isNotificationPanelOpen}
        onClose={() => setIsNotificationPanelOpen(false)}
      />
    </div>
  );
};
