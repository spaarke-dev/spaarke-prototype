import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Badge,
} from '@fluentui/react-components';
import {
  CalendarLtr20Regular,
} from '@fluentui/react-icons';
import type { CriticalDate } from '../types';

const useStyles = makeStyles({
  agenda: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  agendaItem: {
    display: 'grid',
    gridTemplateColumns: '80px 1fr auto',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    cursor: 'pointer',
    transition: 'background-color 0.1s ease',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
    ':last-child': {
      borderBottom: 'none',
    },
  },
  dateColumn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: tokens.spacingVerticalXXS,
  },
  dayNumber: {
    fontSize: tokens.fontSizeHero800,
    fontWeight: tokens.fontWeightBold,
    lineHeight: tokens.lineHeightHero800,
    color: tokens.colorNeutralForeground1,
  },
  dayName: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    fontWeight: tokens.fontWeightSemibold,
  },
  contentColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    minWidth: 0,
  },
  eventHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  eventIcon: {
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
  },
  eventType: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  eventMatter: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  eventDescription: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
  },
  metaColumn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: tokens.spacingVerticalXS,
  },
  daysUntilBadge: {
    flexShrink: 0,
  },
});

interface AgendaViewProps {
  dates: CriticalDate[];
  maxItems?: number;
  onDateClick?: (date: CriticalDate) => void;
}

const formatDayOfWeek = (date: Date): string => {
  return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
};

const formatDayNumber = (date: Date): string => {
  return date.getDate().toString();
};

const getPriorityColor = (priority: CriticalDate['priority']) => {
  switch (priority) {
    case 'high':
      return 'danger' as const;
    case 'medium':
      return 'warning' as const;
    case 'low':
      return 'informative' as const;
  }
};

/**
 * AgendaView - Outlook-style agenda view for critical dates
 * Following Microsoft 365 design patterns
 */
export const AgendaView: React.FC<AgendaViewProps> = ({
  dates,
  maxItems = 10,
  onDateClick,
}) => {
  const styles = useStyles();

  const displayDates = dates.slice(0, maxItems);

  return (
    <div className={styles.agenda}>
      {displayDates.map((dateItem) => (
        <div
          key={dateItem.id}
          className={styles.agendaItem}
          onClick={() => onDateClick?.(dateItem)}
        >
          {/* Date Column */}
          <div className={styles.dateColumn}>
            <div className={styles.dayNumber}>
              {formatDayNumber(dateItem.date)}
            </div>
            <div className={styles.dayName}>
              {formatDayOfWeek(dateItem.date)}
            </div>
          </div>

          {/* Content Column */}
          <div className={styles.contentColumn}>
            <div className={styles.eventHeader}>
              <CalendarLtr20Regular className={styles.eventIcon} />
              <Text className={styles.eventType}>
                {dateItem.type}
              </Text>
            </div>
            <Text className={styles.eventMatter}>
              {dateItem.matterName}
            </Text>
            <Text className={styles.eventDescription}>
              {dateItem.description}
            </Text>
          </div>

          {/* Meta Column */}
          <div className={styles.metaColumn}>
            <Badge
              appearance="filled"
              color={getPriorityColor(dateItem.priority)}
              size="small"
              className={styles.daysUntilBadge}
            >
              {dateItem.daysUntil}d
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
};
