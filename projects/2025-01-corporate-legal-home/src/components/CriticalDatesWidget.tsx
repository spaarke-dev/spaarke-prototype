import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Card,
  Badge,
} from '@fluentui/react-components';
import {
  Calendar24Regular,
  ChevronRight20Regular,
} from '@fluentui/react-icons';
import type { CriticalDate } from '../types';

const useStyles = makeStyles({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  datesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  dateCard: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingVerticalM,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  iconContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
  },
  dateContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
    minWidth: 0,
  },
  dateHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  dateType: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase300,
  },
  matterName: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  dateDescription: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  daysUntil: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusMedium,
    minWidth: '60px',
    flexShrink: 0,
  },
  daysNumber: {
    fontSize: tokens.fontSizeHero700,
    fontWeight: tokens.fontWeightBold,
    lineHeight: tokens.lineHeightHero700,
  },
  daysLabel: {
    fontSize: tokens.fontSizeBase100,
    textTransform: 'uppercase',
    fontWeight: tokens.fontWeightSemibold,
  },
});

interface CriticalDatesWidgetProps {
  dates: CriticalDate[];
  maxItems?: number;
  onDateClick?: (date: CriticalDate) => void;
}

const getPriorityColor = (priority: CriticalDate['priority']) => {
  switch (priority) {
    case 'high':
      return {
        bg: tokens.colorPaletteRedBackground2,
        fg: tokens.colorPaletteRedForeground1,
        badge: 'danger' as const,
      };
    case 'medium':
      return {
        bg: tokens.colorPaletteYellowBackground2,
        fg: tokens.colorPaletteYellowForeground1,
        badge: 'warning' as const,
      };
    case 'low':
      return {
        bg: tokens.colorPaletteGreenBackground2,
        fg: tokens.colorPaletteGreenForeground1,
        badge: 'success' as const,
      };
  }
};

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * CriticalDatesWidget - Displays upcoming critical deadlines
 * Following ADR-021 Fluent UI v9 patterns
 * Provides actionable view of time-sensitive matters
 */
export const CriticalDatesWidget: React.FC<CriticalDatesWidgetProps> = ({
  dates,
  maxItems = 5,
  onDateClick,
}) => {
  const styles = useStyles();

  // Show only the first maxItems dates
  const displayDates = dates.slice(0, maxItems);

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <Calendar24Regular />
        <Title3>Critical Dates</Title3>
        <Badge appearance="filled" color="important" size="large">
          {dates.length}
        </Badge>
      </div>

      <div className={styles.datesList}>
        {displayDates.map((dateItem) => {
          const colorScheme = getPriorityColor(dateItem.priority);

          return (
            <Card
              key={dateItem.id}
              className={styles.dateCard}
              onClick={() => onDateClick?.(dateItem)}
            >
              <div className={styles.iconContainer}>
                <Calendar24Regular />
              </div>

              <div className={styles.dateContent}>
                <div className={styles.dateHeader}>
                  <Text className={styles.dateType}>
                    {dateItem.type}
                  </Text>
                  <Badge
                    appearance="outline"
                    color={colorScheme.badge}
                    size="small"
                  >
                    {dateItem.priority}
                  </Badge>
                </div>
                <Text className={styles.matterName}>
                  {dateItem.matterName} • {formatDate(dateItem.date)}
                </Text>
                <Text className={styles.dateDescription}>
                  {dateItem.description}
                </Text>
              </div>

              <div
                className={styles.daysUntil}
                style={{
                  backgroundColor: colorScheme.bg,
                  color: colorScheme.fg,
                }}
              >
                <span className={styles.daysNumber}>
                  {dateItem.daysUntil}
                </span>
                <span className={styles.daysLabel}>
                  {dateItem.daysUntil === 1 ? 'day' : 'days'}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
