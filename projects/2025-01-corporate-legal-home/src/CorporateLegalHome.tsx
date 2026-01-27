import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Title2,
  Text,
  Dropdown,
  Option,
  Button,
  Badge,
} from '@fluentui/react-components';
import {
  Alert24Regular,
} from '@fluentui/react-icons';
import { ActionRequiredSection } from './components/ActionRequiredSection';
import { MyMattersSection } from './components/MyMattersSection';
import { RecentActivitySection } from './components/RecentActivitySection';
import { QuickActionsSection } from './components/QuickActionsSection';
import { CriticalDatesWidget } from './components/CriticalDatesWidget';
import { ActionableMetrics } from './components/ActionableMetrics';
import { mockMatters, mockActionItems, mockActivities, mockCriticalDates } from './data/mockData';
import type { Matter, ActionItem, CriticalDate, PracticeArea } from './types';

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
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalXL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    flexWrap: 'wrap',
    gap: tokens.spacingVerticalM,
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
  headerCenter: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  practiceAreaFilter: {
    minWidth: '200px',
  },
  notificationButton: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  content: {
    flex: 1,
    padding: tokens.spacingVerticalXL,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXL,
  },
  topSection: {
    width: '100%',
  },
  middleSection: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: tokens.spacingHorizontalXL,
    '@media (max-width: 1024px)': {
      gridTemplateColumns: '1fr',
    },
  },
  leftColumn: {
    display: 'flex',
    flexDirection: 'column',
  },
  rightColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXL,
  },
});

/**
 * CorporateLegalHome - Process-centric operational workspace for corporate counsel
 *
 * Design follows ADR-021 Fluent UI v9 standards:
 * - Semantic tokens for all colors
 * - Dark mode compatible
 * - Accessible keyboard navigation
 * - Responsive layout
 *
 * Layout Structure:
 * 1. Quick Actions (Header Right) - Common action buttons
 * 2. Action Required Section (Top, Full Width) - Pending items with filters in grid layout
 * 3. My Matters Section (Left Column) - Active matters with budget tracking
 * 4. Recent Activity Section (Right Column) - Collaboration feed
 */
export const CorporateLegalHome: React.FC = () => {
  const styles = useStyles();
  const [selectedPracticeArea, setSelectedPracticeArea] = useState<PracticeArea | 'all'>('all');

  // Practice area options
  const practiceAreas: PracticeArea[] = [
    'Litigation',
    'IP',
    'Corporate',
    'Employment',
    'Regulatory',
    'Real Estate',
    'Privacy',
    'Antitrust',
  ];

  // Filter matters by practice area
  const filteredMatters = selectedPracticeArea === 'all'
    ? mockMatters
    : mockMatters.filter(matter => matter.practiceArea === selectedPracticeArea);

  const handleActionItemClick = (item: ActionItem) => {
    console.log('Action item clicked:', item);
    // In real implementation, would navigate to item detail or open dialog
  };

  const handleMatterClick = (matter: Matter) => {
    console.log('Matter clicked:', matter);
    // In real implementation, would navigate to matter detail page
  };

  const handleNewMatter = () => {
    console.log('New Matter clicked');
    // In real implementation, would open new matter creation dialog
  };

  const handleNewProject = () => {
    console.log('New Project clicked');
    // In real implementation, would open new project creation dialog
  };

  const handleUploadDocument = () => {
    console.log('Upload Document clicked');
    // In real implementation, would open file upload dialog
  };

  const handleUploadInvoice = () => {
    console.log('Upload Invoice clicked');
    // In real implementation, would open invoice upload dialog
  };

  const handleFindDocuments = () => {
    console.log('Find in Documents clicked');
    // In real implementation, would navigate to document search page
  };

  const handleCriticalDateClick = (date: CriticalDate) => {
    console.log('Critical date clicked:', date);
    // In real implementation, would navigate to matter detail page
  };

  const handleNotificationCenter = () => {
    console.log('Notification Center clicked');
    // In real implementation, would open notification center panel
  };

  return (
    <div className={styles.container}>
      {/* Page Header with Quick Actions */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Title2 className={styles.pageTitle}>
            Corporate Legal Operations
          </Title2>
          <Text className={styles.pageSubtitle}>
            Process-centric operational workspace for corporate counsel
          </Text>
        </div>

        <div className={styles.headerCenter}>
          <Dropdown
            className={styles.practiceAreaFilter}
            placeholder="Filter by Practice Area"
            value={selectedPracticeArea === 'all' ? 'All Practice Areas' : selectedPracticeArea}
            onOptionSelect={(_, data) => {
              setSelectedPracticeArea((data.optionValue as PracticeArea | 'all') || 'all');
            }}
          >
            <Option key="all" value="all">All Practice Areas</Option>
            {practiceAreas.map((area) => (
              <Option key={area} value={area}>{area}</Option>
            ))}
          </Dropdown>
        </div>

        <div className={styles.headerActions}>
          <Button
            appearance="subtle"
            icon={<Alert24Regular />}
            onClick={handleNotificationCenter}
            className={styles.notificationButton}
            size="large"
            aria-label={`Notifications: ${mockActionItems.length} pending`}
          >
            <Badge
              appearance="filled"
              color="danger"
              size="small"
              className={styles.notificationBadge}
            >
              {mockActionItems.length}
            </Badge>
          </Button>

          <QuickActionsSection
            onNewMatter={handleNewMatter}
            onNewProject={handleNewProject}
            onUploadDocument={handleUploadDocument}
            onUploadInvoice={handleUploadInvoice}
            onFindDocuments={handleFindDocuments}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        {/* Key Metrics Dashboard */}
        <div className={styles.topSection}>
          <ActionableMetrics
            matters={mockMatters}
            actionItems={mockActionItems}
            criticalDates={mockCriticalDates}
          />
        </div>

        {/* Section 1: Action Required (Top, Full Width) */}
        <div className={styles.topSection}>
          <ActionRequiredSection
            items={mockActionItems}
            onItemClick={handleActionItemClick}
          />
        </div>

        {/* Sections 2 & 3: My Matters (Left) + Recent Activity (Right) */}
        <div className={styles.middleSection}>
          <div className={styles.leftColumn}>
            <MyMattersSection
              matters={filteredMatters}
              onMatterClick={handleMatterClick}
            />
          </div>

          <div className={styles.rightColumn}>
            <CriticalDatesWidget
              dates={mockCriticalDates}
              maxItems={5}
              onDateClick={handleCriticalDateClick}
            />

            <RecentActivitySection
              activities={mockActivities.slice(0, 10)} // Show first 10
            />
          </div>
        </div>
      </div>
    </div>
  );
};
