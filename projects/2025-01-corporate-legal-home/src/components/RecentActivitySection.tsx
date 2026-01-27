import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Card,
  Badge,
  Avatar,
  ToggleButton,
} from '@fluentui/react-components';
import {
  Document20Regular,
  ReceiptMoney20Regular,
  Info20Regular,
  Sparkle20Regular,
} from '@fluentui/react-icons';
import type { Activity, ActivityType } from '../types';

const useStyles = makeStyles({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
  },
  filters: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  activitiesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  activityItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingVerticalS,
    borderRadius: tokens.borderRadiusMedium,
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  activityIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: tokens.borderRadiusCircular,
    flexShrink: 0,
  },
  activityContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
    minWidth: 0,
  },
  activityDescription: {
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase200,
  },
  activityMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  activityMetaText: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  timestamp: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
    flexShrink: 0,
  },
});

interface RecentActivitySectionProps {
  activities: Activity[];
}

const getIconForType = (type: ActivityType) => {
  switch (type) {
    case 'document':
      return <Document20Regular />;
    case 'invoice':
      return <ReceiptMoney20Regular />;
    case 'status':
      return <Info20Regular />;
    case 'analysis':
      return <Sparkle20Regular />;
    default:
      return <Document20Regular />;
  }
};

const getIconColor = (type: ActivityType) => {
  switch (type) {
    case 'document':
      return {
        backgroundColor: tokens.colorBrandBackground2,
        color: tokens.colorBrandForeground1,
      };
    case 'invoice':
      return {
        backgroundColor: tokens.colorPaletteGreenBackground2,
        color: tokens.colorPaletteGreenForeground1,
      };
    case 'status':
      return {
        backgroundColor: tokens.colorNeutralBackground5,
        color: tokens.colorNeutralForeground2,
      };
    case 'analysis':
      return {
        backgroundColor: tokens.colorPalettePurpleBackground2,
        color: tokens.colorPalettePurpleForeground1,
      };
  }
};

const formatTimestamp = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else if (diffDays < 7) {
    return `${diffDays}d ago`;
  } else {
    return date.toLocaleDateString();
  }
};

const filterOptions: { type: ActivityType | 'all'; label: string }[] = [
  { type: 'all', label: 'All' },
  { type: 'document', label: 'Documents' },
  { type: 'invoice', label: 'Invoices' },
  { type: 'status', label: 'Status' },
  { type: 'analysis', label: 'Analysis' },
];

/**
 * RecentActivitySection - Shows collaboration feed
 * Following ADR-021 Fluent UI v9 patterns
 */
export const RecentActivitySection: React.FC<RecentActivitySectionProps> = ({
  activities,
}) => {
  const styles = useStyles();
  const [selectedFilter, setSelectedFilter] = useState<ActivityType | 'all'>('all');

  const filteredActivities = selectedFilter === 'all'
    ? activities
    : activities.filter(activity => activity.type === selectedFilter);

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <Title3>Recent Activity</Title3>

        <div className={styles.filters}>
          {filterOptions.map((option) => (
            <ToggleButton
              key={option.type}
              checked={selectedFilter === option.type}
              onClick={() => setSelectedFilter(option.type)}
              appearance={selectedFilter === option.type ? 'primary' : 'subtle'}
              size="small"
            >
              {option.label}
            </ToggleButton>
          ))}
        </div>
      </div>

      <div className={styles.activitiesList}>
        {filteredActivities.map((activity) => {
          const iconStyle = getIconColor(activity.type);
          return (
            <div key={activity.id} className={styles.activityItem}>
              <div
                className={styles.activityIcon}
                style={iconStyle}
              >
                {getIconForType(activity.type)}
              </div>

              <div className={styles.activityContent}>
                <Text className={styles.activityDescription}>
                  {activity.description}
                </Text>
                <div className={styles.activityMeta}>
                  <Text className={styles.activityMetaText}>
                    {activity.matterName}
                  </Text>
                  <Text className={styles.activityMetaText}>•</Text>
                  <Text className={styles.activityMetaText}>
                    {activity.actor}
                  </Text>
                </div>
              </div>

              <Text className={styles.timestamp}>
                {formatTimestamp(activity.timestamp)}
              </Text>
            </div>
          );
        })}
      </div>
    </div>
  );
};
