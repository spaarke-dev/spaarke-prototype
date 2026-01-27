import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Badge,
  Avatar,
  ToggleButton,
  Drawer,
  DrawerHeader,
  DrawerHeaderTitle,
  DrawerBody,
  Button,
} from '@fluentui/react-components';
import {
  Dismiss24Regular,
  Document20Regular,
  ReceiptMoney20Regular,
  Info20Regular,
  Sparkle20Regular,
} from '@fluentui/react-icons';
import type { Activity, ActivityType } from '../types';

const useStyles = makeStyles({
  drawerBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  filters: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
    paddingBottom: tokens.spacingVerticalM,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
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
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    cursor: 'pointer',
    transition: 'background-color 0.1s ease',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  activityIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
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
    fontSize: tokens.fontSizeBase300,
  },
  activityMatter: {
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  activityMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  emptyState: {
    padding: `${tokens.spacingVerticalXXXL} ${tokens.spacingHorizontalXL}`,
    textAlign: 'center',
    color: tokens.colorNeutralForeground3,
  },
});

interface NotificationPanelProps {
  activities: Activity[];
  isOpen: boolean;
  onClose: () => void;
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
        backgroundColor: tokens.colorNeutralBackground3,
        color: tokens.colorNeutralForeground1,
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

  if (diffMins < 1) {
    return 'Just now';
  } else if (diffMins < 60) {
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
 * NotificationPanel - Side drawer showing activity feed and notifications
 * Following ADR-021 Fluent UI v9 patterns
 */
export const NotificationPanel: React.FC<NotificationPanelProps> = ({
  activities,
  isOpen,
  onClose,
}) => {
  const styles = useStyles();
  const [selectedFilter, setSelectedFilter] = useState<ActivityType | 'all'>('all');

  const filteredActivities = selectedFilter === 'all'
    ? activities
    : activities.filter(activity => activity.type === selectedFilter);

  return (
    <Drawer
      type="overlay"
      separator
      open={isOpen}
      onOpenChange={(_, { open }) => !open && onClose()}
      position="end"
      size="medium"
    >
      <DrawerHeader>
        <DrawerHeaderTitle
          action={
            <Button
              appearance="subtle"
              aria-label="Close"
              icon={<Dismiss24Regular />}
              onClick={onClose}
            />
          }
        >
          <Title3>Activity & Notifications</Title3>
        </DrawerHeaderTitle>
      </DrawerHeader>

      <DrawerBody className={styles.drawerBody}>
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

        <div className={styles.activitiesList}>
          {filteredActivities.length === 0 ? (
            <div className={styles.emptyState}>
              <Text size={400}>No activities found</Text>
            </div>
          ) : (
            filteredActivities.map((activity) => {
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
                    <Text className={styles.activityMatter}>
                      {activity.matterName}
                    </Text>
                    <div className={styles.activityMeta}>
                      <Avatar
                        name={activity.actor}
                        size={20}
                        aria-label={activity.actor}
                      />
                      <Text>{activity.actor}</Text>
                      <Text>•</Text>
                      <Text>{formatTimestamp(activity.timestamp)}</Text>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DrawerBody>
    </Drawer>
  );
};
