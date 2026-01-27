import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Card,
} from '@fluentui/react-components';
import {
  Warning24Regular,
  Calendar24Regular,
  Money24Regular,
  Timer24Regular,
} from '@fluentui/react-icons';
import type { Matter, ActionItem, CriticalDate } from '../types';

const useStyles = makeStyles({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: tokens.spacingHorizontalXL,
    '@media (max-width: 1200px)': {
      gridTemplateColumns: 'repeat(2, 1fr)',
    },
    '@media (max-width: 768px)': {
      gridTemplateColumns: '1fr',
    },
  },
  metricCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
  },
  metricHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  iconContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: tokens.borderRadiusCircular,
    flexShrink: 0,
  },
  metricContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
  },
  metricLabel: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  metricValue: {
    fontSize: tokens.fontSizeHero900,
    fontWeight: tokens.fontWeightBold,
    lineHeight: tokens.lineHeightHero900,
  },
  metricSubtext: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
    marginTop: tokens.spacingVerticalXS,
  },
  metricTrend: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
});

interface ActionableMetricsProps {
  matters: Matter[];
  actionItems: ActionItem[];
  criticalDates: CriticalDate[];
}

/**
 * ActionableMetrics - Displays key operational metrics that drive decisions
 * Following ADR-021 Fluent UI v9 patterns
 * Focus on actionable data, not decorative visuals
 */
export const ActionableMetrics: React.FC<ActionableMetricsProps> = ({
  matters,
  actionItems,
  criticalDates,
}) => {
  const styles = useStyles();

  // Calculate Budget at Risk (matters over 80%)
  const mattersAtRisk = matters.filter(m => m.budgetUsed >= 80);
  const totalBudgetAtRisk = mattersAtRisk.length;

  // Calculate Critical Action Items (high priority)
  const criticalActionItems = actionItems.filter(item => item.priority === 'high');
  const criticalCount = criticalActionItems.length;

  // Calculate Upcoming Deadlines (within 7 days)
  const upcomingDeadlines = criticalDates.filter(date => date.daysUntil <= 7);
  const deadlineCount = upcomingDeadlines.length;

  // Calculate Average Response Time (based on action item age)
  const totalAge = actionItems.reduce((sum, item) => sum + item.ageInDays, 0);
  const averageResponseTime = actionItems.length > 0
    ? Math.round(totalAge / actionItems.length)
    : 0;

  return (
    <div className={styles.section}>
      <Title3>Key Metrics</Title3>

      <div className={styles.metricsGrid}>
        {/* Budget at Risk */}
        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <div
              className={styles.iconContainer}
              style={{
                backgroundColor: totalBudgetAtRisk > 0
                  ? tokens.colorPaletteRedBackground2
                  : tokens.colorPaletteGreenBackground2,
                color: totalBudgetAtRisk > 0
                  ? tokens.colorPaletteRedForeground1
                  : tokens.colorPaletteGreenForeground1,
              }}
            >
              <Money24Regular />
            </div>
            <div className={styles.metricContent}>
              <Text className={styles.metricLabel}>
                Budget at Risk
              </Text>
              <Text
                className={styles.metricValue}
                style={{
                  color: totalBudgetAtRisk > 0
                    ? tokens.colorPaletteRedForeground1
                    : tokens.colorPaletteGreenForeground1,
                }}
              >
                {totalBudgetAtRisk}
              </Text>
            </div>
          </div>
          <Text className={styles.metricSubtext}>
            Matters over 80% budget utilization
          </Text>
        </Card>

        {/* Critical Action Items */}
        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <div
              className={styles.iconContainer}
              style={{
                backgroundColor: criticalCount > 0
                  ? tokens.colorPaletteRedBackground2
                  : tokens.colorPaletteGreenBackground2,
                color: criticalCount > 0
                  ? tokens.colorPaletteRedForeground1
                  : tokens.colorPaletteGreenForeground1,
              }}
            >
              <Warning24Regular />
            </div>
            <div className={styles.metricContent}>
              <Text className={styles.metricLabel}>
                Critical Actions
              </Text>
              <Text
                className={styles.metricValue}
                style={{
                  color: criticalCount > 0
                    ? tokens.colorPaletteRedForeground1
                    : tokens.colorPaletteGreenForeground1,
                }}
              >
                {criticalCount}
              </Text>
            </div>
          </div>
          <Text className={styles.metricSubtext}>
            High priority items requiring immediate attention
          </Text>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <div
              className={styles.iconContainer}
              style={{
                backgroundColor: deadlineCount > 0
                  ? tokens.colorPaletteYellowBackground2
                  : tokens.colorPaletteGreenBackground2,
                color: deadlineCount > 0
                  ? tokens.colorPaletteYellowForeground1
                  : tokens.colorPaletteGreenForeground1,
              }}
            >
              <Calendar24Regular />
            </div>
            <div className={styles.metricContent}>
              <Text className={styles.metricLabel}>
                Upcoming Deadlines
              </Text>
              <Text
                className={styles.metricValue}
                style={{
                  color: deadlineCount > 0
                    ? tokens.colorPaletteYellowForeground1
                    : tokens.colorPaletteGreenForeground1,
                }}
              >
                {deadlineCount}
              </Text>
            </div>
          </div>
          <Text className={styles.metricSubtext}>
            Critical dates within the next 7 days
          </Text>
        </Card>

        {/* Average Response Time */}
        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <div
              className={styles.iconContainer}
              style={{
                backgroundColor: averageResponseTime > 3
                  ? tokens.colorPaletteYellowBackground2
                  : tokens.colorPaletteGreenBackground2,
                color: averageResponseTime > 3
                  ? tokens.colorPaletteYellowForeground1
                  : tokens.colorPaletteGreenForeground1,
              }}
            >
              <Timer24Regular />
            </div>
            <div className={styles.metricContent}>
              <Text className={styles.metricLabel}>
                Avg. Response Time
              </Text>
              <Text
                className={styles.metricValue}
                style={{
                  color: averageResponseTime > 3
                    ? tokens.colorPaletteYellowForeground1
                    : tokens.colorPaletteGreenForeground1,
                }}
              >
                {averageResponseTime}d
              </Text>
            </div>
          </div>
          <Text className={styles.metricSubtext}>
            Average days to address pending action items
          </Text>
        </Card>
      </div>
    </div>
  );
};
