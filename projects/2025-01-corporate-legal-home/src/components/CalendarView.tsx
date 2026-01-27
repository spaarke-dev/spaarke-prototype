import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Button,
  Card,
  Badge,
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuList,
  MenuItem,
} from '@fluentui/react-components';
import {
  CalendarLtr20Regular,
  MoreVertical20Regular,
  Mail20Regular,
  PeopleTeam20Regular,
  Alert20Regular,
  Link20Regular,
  Add20Regular,
  Print20Regular,
  ChevronUp20Regular,
  ChevronDown20Regular,
} from '@fluentui/react-icons';
import type { CriticalDate } from '../types';

const useStyles = makeStyles({
  container: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    gap: tokens.spacingHorizontalXL,
    height: '100%',
    '@media (max-width: 1024px)': {
      gridTemplateColumns: '1fr',
    },
  },
  leftPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  carouselNav: {
    display: 'flex',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalM,
  },
  monthCarousel: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  miniMonth: {
    backgroundColor: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalM,
  },
  monthHeader: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: tokens.spacingVerticalS,
  },
  monthName: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase300,
  },
  calendar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: tokens.spacingVerticalXXS,
  },
  dayHeader: {
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground3,
    textAlign: 'center',
    padding: tokens.spacingVerticalXXS,
    fontWeight: tokens.fontWeightSemibold,
  },
  dayCell: {
    aspectRatio: '1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: tokens.fontSizeBase200,
    cursor: 'pointer',
    borderRadius: tokens.borderRadiusSmall,
    position: 'relative',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  dayCellSelected: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    fontWeight: tokens.fontWeightSemibold,
  },
  dayCellInRange: {
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
  },
  dayCellToday: {
    border: `2px solid ${tokens.colorBrandBackground}`,
    fontWeight: tokens.fontWeightSemibold,
  },
  dayCellHasEvents: {
    '::after': {
      content: '""',
      position: 'absolute',
      bottom: '2px',
      width: '4px',
      height: '4px',
      borderRadius: tokens.borderRadiusCircular,
      backgroundColor: tokens.colorBrandBackground,
    },
  },
  dayCellInactive: {
    color: tokens.colorNeutralForeground4,
  },
  rightPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    overflow: 'auto',
  },
  agendaHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: tokens.spacingVerticalM,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    position: 'sticky',
    top: 0,
    zIndex: 1,
  },
  selectedDate: {
    fontSize: tokens.fontSizeHero800,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
  },
  headerActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
  },
  eventCard: {
    padding: tokens.spacingVerticalM,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  eventHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalM,
    justifyContent: 'space-between',
  },
  eventInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
  },
  eventType: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  eventMatter: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorBrandForeground1,
  },
  eventDescription: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
  },
  eventActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    paddingTop: tokens.spacingVerticalS,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  emptyState: {
    padding: `${tokens.spacingVerticalXXXL} ${tokens.spacingHorizontalXL}`,
    textAlign: 'center',
    color: tokens.colorNeutralForeground3,
  },
});

interface CalendarViewProps {
  dates: CriticalDate[];
  initialView?: 'week' | 'month';
  onDateClick?: (date: CriticalDate) => void;
}

/**
 * CalendarView - Outlook-style calendar with 3-month carousel navigation
 * - 3 mini-months displayed vertically with up/down navigation
 * - Date range selection support
 * - Selected dates show agenda on right with event details
 * - Print functionality for agenda
 */
export const CalendarView: React.FC<CalendarViewProps> = ({
  dates,
  onDateClick,
}) => {
  const styles = useStyles();
  const [selectedDates, setSelectedDates] = useState<Date[]>([new Date()]);
  const [carouselStartMonth, setCarouselStartMonth] = useState(0); // Offset from current month

  const getMonthDate = (offset: number) => {
    const date = new Date();
    date.setMonth(date.getMonth() + offset);
    return date;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    return { firstDay, lastDay, daysCount: lastDay.getDate() };
  };

  const getMonthData = (date: Date) => {
    const { firstDay, lastDay, daysCount } = getDaysInMonth(date);
    const startingDayOfWeek = firstDay.getDay();
    const days: (number | null)[] = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of month
    for (let day = 1; day <= daysCount; day++) {
      days.push(day);
    }

    return days;
  };

  const isDayHighlighted = (day: number, month: Date) => {
    const dateToCheck = new Date(month.getFullYear(), month.getMonth(), day);
    return dates.some(date => {
      const eventDate = new Date(date.date);
      return eventDate.getDate() === dateToCheck.getDate() &&
        eventDate.getMonth() === dateToCheck.getMonth() &&
        eventDate.getFullYear() === dateToCheck.getFullYear();
    });
  };

  const isToday = (day: number, month: Date) => {
    const today = new Date();
    return day === today.getDate() &&
      month.getMonth() === today.getMonth() &&
      month.getFullYear() === today.getFullYear();
  };

  const isSelected = (day: number, month: Date) => {
    const dateToCheck = new Date(month.getFullYear(), month.getMonth(), day);
    return selectedDates.some(selDate =>
      selDate.getDate() === dateToCheck.getDate() &&
      selDate.getMonth() === dateToCheck.getMonth() &&
      selDate.getFullYear() === dateToCheck.getFullYear()
    );
  };

  const isInRange = (day: number, month: Date) => {
    if (selectedDates.length < 2) return false;
    const dateToCheck = new Date(month.getFullYear(), month.getMonth(), day);
    const sortedDates = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
    const minDate = sortedDates[0];
    const maxDate = sortedDates[sortedDates.length - 1];
    return dateToCheck >= minDate && dateToCheck <= maxDate;
  };

  const handleDayClick = (day: number, month: Date) => {
    const newDate = new Date(month.getFullYear(), month.getMonth(), day);

    // If shift key held (simulated by checking if we already have selections), do range
    if (selectedDates.length === 1) {
      // Second click - create range
      const sortedDates = [selectedDates[0], newDate].sort((a, b) => a.getTime() - b.getTime());
      const allDatesInRange: Date[] = [];
      const currentDate = new Date(sortedDates[0]);
      while (currentDate <= sortedDates[1]) {
        allDatesInRange.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }
      setSelectedDates(allDatesInRange);
    } else {
      // First click or reset
      setSelectedDates([newDate]);
    }
  };

  const getEventsForSelectedDates = () => {
    return dates.filter(date => {
      const eventDate = new Date(date.date);
      return selectedDates.some(selDate =>
        eventDate.getDate() === selDate.getDate() &&
        eventDate.getMonth() === selDate.getMonth() &&
        eventDate.getFullYear() === selDate.getFullYear()
      );
    });
  };

  const formatSelectedDates = () => {
    if (selectedDates.length === 0) return '';
    if (selectedDates.length === 1) {
      return selectedDates[0].toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    const sortedDates = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
    const firstDate = sortedDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const lastDate = sortedDates[sortedDates.length - 1].toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${firstDate} - ${lastDate}`;
  };

  const eventsForDates = getEventsForSelectedDates();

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

  const handlePrint = () => {
    window.print();
  };

  const renderMonth = (monthOffset: number) => {
    const monthDate = getMonthDate(carouselStartMonth + monthOffset);
    const monthData = getMonthData(monthDate);

    return (
      <div key={monthOffset} className={styles.miniMonth}>
        <div className={styles.monthHeader}>
          <Text className={styles.monthName}>
            {monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
        </div>

        <div className={styles.calendar}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
            <div key={i} className={styles.dayHeader}>
              {day}
            </div>
          ))}

          {monthData.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} className={`${styles.dayCell} ${styles.dayCellInactive}`} />;
            }

            const hasEvents = isDayHighlighted(day, monthDate);
            const isTodayDate = isToday(day, monthDate);
            const isSelectedDate = isSelected(day, monthDate);
            const isInDateRange = isInRange(day, monthDate);

            return (
              <div
                key={`day-${day}`}
                className={`${styles.dayCell} ${hasEvents ? styles.dayCellHasEvents : ''} ${isTodayDate ? styles.dayCellToday : ''} ${isSelectedDate ? styles.dayCellSelected : ''} ${isInDateRange && !isSelectedDate ? styles.dayCellInRange : ''}`}
                onClick={() => handleDayClick(day, monthDate)}
              >
                {day}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {/* Left Panel: 3-Month Carousel */}
      <div className={styles.leftPanel}>
        <div className={styles.carouselNav}>
          <Button
            appearance="subtle"
            icon={<ChevronUp20Regular />}
            onClick={() => setCarouselStartMonth(carouselStartMonth - 1)}
            aria-label="Previous month"
          />
          <Button
            appearance="subtle"
            icon={<ChevronDown20Regular />}
            onClick={() => setCarouselStartMonth(carouselStartMonth + 1)}
            aria-label="Next month"
          />
        </div>

        <div className={styles.monthCarousel}>
          {renderMonth(0)}
          {renderMonth(1)}
          {renderMonth(2)}
        </div>
      </div>

      {/* Right Panel: Agenda */}
      <div className={styles.rightPanel}>
        <div className={styles.agendaHeader}>
          <div>
            <Text className={styles.selectedDate}>
              {formatSelectedDates()}
            </Text>
          </div>
          <div className={styles.headerActions}>
            <Button appearance="subtle" icon={<Print20Regular />} onClick={handlePrint}>
              Print
            </Button>
            <Button appearance="primary" icon={<Add20Regular />}>
              New Event
            </Button>
          </div>
        </div>

        {eventsForDates.length === 0 ? (
          <div className={styles.emptyState}>
            <CalendarLtr20Regular style={{ fontSize: '48px', marginBottom: tokens.spacingVerticalL }} />
            <Text size={400}>No events scheduled for selected date{selectedDates.length > 1 ? 's' : ''}</Text>
          </div>
        ) : (
          eventsForDates.map((event) => (
            <Card key={event.id} className={styles.eventCard}>
              <div className={styles.eventHeader}>
                <div className={styles.eventInfo}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS }}>
                    <Text className={styles.eventType}>{event.type}</Text>
                    <Badge appearance="filled" color={getPriorityColor(event.priority)} size="small">
                      {event.priority}
                    </Badge>
                  </div>
                  <Text className={styles.eventMatter}>{event.matterName}</Text>
                  <Text className={styles.eventDescription}>{event.description}</Text>
                  <Text style={{ fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground3 }}>
                    {new Date(event.date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </Text>
                </div>

                <Menu>
                  <MenuTrigger disableButtonEnhancement>
                    <Button appearance="subtle" icon={<MoreVertical20Regular />} />
                  </MenuTrigger>
                  <MenuPopover>
                    <MenuList>
                      <MenuItem icon={<Link20Regular />}>View Matter</MenuItem>
                      <MenuItem icon={<Add20Regular />}>New Activity</MenuItem>
                      <MenuItem icon={<Mail20Regular />}>Share via Email</MenuItem>
                      <MenuItem icon={<PeopleTeam20Regular />}>Share via Teams</MenuItem>
                      <MenuItem icon={<Alert20Regular />}>Create Reminder</MenuItem>
                    </MenuList>
                  </MenuPopover>
                </Menu>
              </div>

              <div className={styles.eventActions}>
                <Button size="small" appearance="subtle" icon={<Link20Regular />}>
                  View Matter
                </Button>
                <Button size="small" appearance="subtle" icon={<Add20Regular />}>
                  New Activity
                </Button>
                <Button size="small" appearance="subtle" icon={<Mail20Regular />}>
                  Share
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
