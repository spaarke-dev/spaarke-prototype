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
  SelectTabData,
} from '@fluentui/react-components';
import {
  Alert24Regular,
  Home24Regular,
  TaskListSquareLtr24Regular,
  Briefcase24Regular,
  ClipboardTaskListLtr24Regular,
  Calendar24Regular,
  DataBarVertical24Regular,
  Sparkle24Regular,
  ArrowUpload24Regular,
} from '@fluentui/react-icons';
import { usePaneManager } from '../../../src/app/PaneContext';
import { QuickActionsSection } from './components/QuickActionsSection';
import { ActionableMetrics } from './components/ActionableMetrics';
import { ActionRequiredSection } from './components/ActionRequiredSection';
import { MyMattersSection } from './components/MyMattersSection';
import { CriticalDatesWidget } from './components/CriticalDatesWidget';
import { AgendaView } from './components/AgendaView';
import { AssignCounselDialog } from './components/AssignCounselDialog';
import { CalendarView } from './components/CalendarView';
import { NotificationPanel } from './components/NotificationPanel';
import { MyMattersDataGrid } from './components/MyMattersDataGrid';
import { ProjectsDataGrid } from './components/ProjectsDataGrid';
import { DashboardsTab } from './components/DashboardsTab';
import { UploadDocumentPane } from './components/UploadDocumentPane';
import { mockMatters, mockProjects, mockActionItems, mockActivities, mockCriticalDates } from './data/mockData';
import type { Matter, Project, ActionItem, CriticalDate } from './types';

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
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
  },
  aiButton: {
    fontWeight: tokens.fontWeightSemibold,
  },
  assignButton: {
    fontWeight: tokens.fontWeightSemibold,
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
  overviewSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  aiToolsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: tokens.spacingHorizontalM,
  },
  aiToolCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      boxShadow: tokens.shadow8,
    },
  },
  aiToolHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  aiToolIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
  },
  aiToolContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
  },
  aiToolTitle: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase300,
  },
  aiToolDescription: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
});

type TabValue = 'overview' | 'matters' | 'projects' | 'actions' | 'calendar' | 'dashboards' | 'ai-tools';

/**
 * TabNavigationVariant - Tab-based navigation for corporate legal operations
 * Optimized for both Model-Driven App and Teams integration
 *
 * Key Features:
 * - Clean tab-based navigation reduces clutter
 * - Overview tab provides 5-second scan
 * - Prominent counsel assignment workflow
 * - Integrated AI analysis tools
 * - Consistent navigation for MDA and Teams
 */
export const TabNavigationVariant: React.FC = () => {
  const styles = useStyles();
  const { openPane } = usePaneManager();
  const [selectedTab, setSelectedTab] = useState<TabValue>('overview');
  const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);

  const handleTabSelect: SelectTabEventHandler = (_event, data) => {
    setSelectedTab(data.value as TabValue);
  };

  const handleActionItemClick = (item: ActionItem) => {
    console.log('Action item clicked:', item);
  };

  const handleMatterClick = (matter: Matter) => {
    console.log('Matter clicked:', matter);
  };

  const handleProjectClick = (project: Project) => {
    console.log('Project clicked:', project);
  };

  const handleCriticalDateClick = (date: CriticalDate) => {
    console.log('Critical date clicked:', date);
  };

  const handleNewMatter = () => {
    console.log('New Matter clicked');
  };

  const handleNewProject = () => {
    console.log('New Project clicked');
  };

  const handleUploadDocument = () => {
    openPane({
      id: 'upload-document',
      title: '',
      icon: <ArrowUpload24Regular />,
      component: UploadDocumentPane,
    });
  };

  const handleUploadInvoice = () => {
    console.log('Upload Invoice clicked');
  };

  const handleSearch = (query: string, scope: any) => {
    console.log('Search:', query, scope);
  };

  const handleNotificationCenter = () => {
    setIsNotificationPanelOpen(true);
  };

  const handleAssignToCounselAction = (data: any) => {
    console.log('Counsel assigned:', data);
    // In real implementation, would create matter record and trigger workflows
  };

  const handleAssignToCounsel = () => {
    console.log('Assign to Counsel clicked');
    // In real implementation, would open assignment dialog
  };

  const handleAITools = () => {
    console.log('AI Tools clicked');
    // In real implementation, would navigate to AI tools tab
    setSelectedTab('ai-tools');
  };

  const handleViewAllActions = () => {
    setSelectedTab('actions');
  };

  const handleViewAllMatters = () => {
    setSelectedTab('matters');
  };

  const handleViewCalendar = () => {
    setSelectedTab('calendar');
  };

  // Get high priority actions for overview
  const highPriorityActions = mockActionItems.filter(item => item.priority === 'high').slice(0, 3);

  // Get at-risk matters for overview
  const atRiskMatters = mockMatters
    .filter(m => m.budgetUsed >= 70 || m.status === 'warning' || m.status === 'critical')
    .slice(0, 3);

  // Get upcoming critical dates for overview
  const upcomingDates = mockCriticalDates.slice(0, 3);

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.header}>
        {/* <div className={styles.headerLeft}>
          <Title2 className={styles.pageTitle}>
            Corporate Legal Operations
          </Title2>
          <Text className={styles.pageSubtitle}>
            Process-centric operational workspace for corporate counsel
          </Text>
        </div> */}

        <div className={styles.headerActions}>
          {/* Quick Actions - All toolbar buttons */}
          <QuickActionsSection
            onNewMatter={handleNewMatter}
            onNewProject={handleNewProject}
            onAssignToCounsel={handleAssignToCounselAction}
            onUploadDocument={handleUploadDocument}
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
          <Tab icon={<Briefcase24Regular />} value="matters">
            Matters
          </Tab>
          <Tab icon={<ClipboardTaskListLtr24Regular />} value="projects">
            Projects
          </Tab>
          <Tab icon={<TaskListSquareLtr24Regular />} value="actions">
            Actions
            <Badge appearance="filled" color="important" size="small" style={{ marginLeft: '8px' }}>
              {mockActionItems.length}
            </Badge>
          </Tab>
          <Tab icon={<Calendar24Regular />} value="calendar">
            Calendar
          </Tab>
          <Tab icon={<DataBarVertical24Regular />} value="dashboards">
            Dashboards
          </Tab>
          <Tab icon={<Sparkle24Regular />} value="ai-tools">
            AI Tools
          </Tab>
        </TabList>

        {/* Notifications - Far Right */}
        <Button
          appearance="subtle"
          icon={<Alert24Regular />}
          onClick={handleNotificationCenter}
          className={styles.notificationButton}
          size="medium"
          aria-label={`Notifications: ${mockActivities.length} pending`}
        >
          <Badge
            appearance="filled"
            color="danger"
            size="small"
            className={styles.notificationBadge}
          >
            {mockActivities.length}
          </Badge>
        </Button>
      </div>

      {/* Tab Content */}
      <div className={styles.content}>
        {selectedTab === 'overview' && (
          <div className={styles.overviewContent}>
            {/* Key Metrics - Always Visible */}
            <ActionableMetrics
              matters={mockMatters}
              actionItems={mockActionItems}
              criticalDates={mockCriticalDates}
            />

            {/* Critical Section: Actions + Dates */}
            <div className={styles.twoColumnLayout}>
              {/* High Priority Actions */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeaderBar}>
                  <Title2>Critical Actions</Title2>
                  <Text className={styles.viewAllLink} onClick={handleViewAllActions}>
                    View All {mockActionItems.length} →
                  </Text>
                </div>
                <div className={styles.sectionContent}>
                  <ActionRequiredSection
                    items={highPriorityActions}
                    onItemClick={handleActionItemClick}
                  />
                </div>
              </div>

              {/* Upcoming Critical Dates */}
              <div className={styles.sectionCard}>
                <div className={styles.sectionHeaderBar}>
                  <Title2>Upcoming Deadlines</Title2>
                  <Text className={styles.viewAllLink} onClick={handleViewCalendar}>
                    View Calendar →
                  </Text>
                </div>
                <div>
                  <AgendaView
                    dates={upcomingDates}
                    maxItems={3}
                    onDateClick={handleCriticalDateClick}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedTab === 'actions' && (
          <ActionRequiredSection
            items={mockActionItems}
            onItemClick={handleActionItemClick}
          />
        )}

        {selectedTab === 'matters' && (
          <MyMattersDataGrid
            matters={mockMatters}
            onMatterClick={handleMatterClick}
          />
        )}

        {selectedTab === 'projects' && (
          <ProjectsDataGrid
            projects={mockProjects}
            onProjectClick={handleProjectClick}
          />
        )}

        {selectedTab === 'calendar' && (
          <CalendarView
            dates={mockCriticalDates}
            initialView="week"
            onDateClick={handleCriticalDateClick}
          />
        )}

        {selectedTab === 'dashboards' && <DashboardsTab />}

        {selectedTab === 'ai-tools' && (
          <div className={styles.overviewContent}>
            <div className={styles.overviewSection}>
              <Title2>AI Analysis Tools</Title2>
              <Text style={{ color: tokens.colorNeutralForeground3 }}>
                Leverage AI-powered tools to accelerate legal work and improve decision-making
              </Text>
            </div>

            <div className={styles.aiToolsGrid}>
              {/* Contract Review */}
              <div className={styles.aiToolCard}>
                <div className={styles.aiToolHeader}>
                  <div className={styles.aiToolIcon}>
                    <Sparkle24Regular />
                  </div>
                  <div className={styles.aiToolContent}>
                    <Text className={styles.aiToolTitle}>Contract Review</Text>
                    <Text className={styles.aiToolDescription}>
                      AI-powered contract analysis and key term extraction
                    </Text>
                  </div>
                </div>
              </div>

              {/* Document Classification */}
              <div className={styles.aiToolCard}>
                <div className={styles.aiToolHeader}>
                  <div className={styles.aiToolIcon}>
                    <Sparkle24Regular />
                  </div>
                  <div className={styles.aiToolContent}>
                    <Text className={styles.aiToolTitle}>Document Classification</Text>
                    <Text className={styles.aiToolDescription}>
                      Automatically categorize and organize legal documents
                    </Text>
                  </div>
                </div>
              </div>

              {/* Risk Assessment */}
              <div className={styles.aiToolCard}>
                <div className={styles.aiToolHeader}>
                  <div className={styles.aiToolIcon}>
                    <Sparkle24Regular />
                  </div>
                  <div className={styles.aiToolContent}>
                    <Text className={styles.aiToolTitle}>Risk Assessment</Text>
                    <Text className={styles.aiToolDescription}>
                      Identify potential risks and compliance issues
                    </Text>
                  </div>
                </div>
              </div>

              {/* Legal Research */}
              <div className={styles.aiToolCard}>
                <div className={styles.aiToolHeader}>
                  <div className={styles.aiToolIcon}>
                    <Sparkle24Regular />
                  </div>
                  <div className={styles.aiToolContent}>
                    <Text className={styles.aiToolTitle}>Legal Research</Text>
                    <Text className={styles.aiToolDescription}>
                      AI-assisted research with case law and statutes
                    </Text>
                  </div>
                </div>
              </div>

              {/* Matter Prediction */}
              <div className={styles.aiToolCard}>
                <div className={styles.aiToolHeader}>
                  <div className={styles.aiToolIcon}>
                    <Sparkle24Regular />
                  </div>
                  <div className={styles.aiToolContent}>
                    <Text className={styles.aiToolTitle}>Matter Prediction</Text>
                    <Text className={styles.aiToolDescription}>
                      Predict matter outcomes and costs using historical data
                    </Text>
                  </div>
                </div>
              </div>

              {/* Invoice Analysis */}
              <div className={styles.aiToolCard}>
                <div className={styles.aiToolHeader}>
                  <div className={styles.aiToolIcon}>
                    <Sparkle24Regular />
                  </div>
                  <div className={styles.aiToolContent}>
                    <Text className={styles.aiToolTitle}>Invoice Analysis</Text>
                    <Text className={styles.aiToolDescription}>
                      Detect billing anomalies and ensure rate compliance
                    </Text>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Notification Panel - Activity Feed */}
      <NotificationPanel
        activities={mockActivities}
        isOpen={isNotificationPanelOpen}
        onClose={() => setIsNotificationPanelOpen(false)}
      />
    </div>
  );
};
