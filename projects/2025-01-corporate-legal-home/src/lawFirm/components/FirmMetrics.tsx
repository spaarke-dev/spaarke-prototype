import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Card,
} from '@fluentui/react-components';
import {
  ClockRegular,
  MoneyRegular,
  PeopleRegular,
  DocumentBriefcaseRegular,
} from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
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
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      boxShadow: tokens.shadow8,
    },
  },
  metricHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  icon: {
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
  metricContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  metricValue: {
    fontSize: tokens.fontSizeHero800,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorNeutralForeground1,
  },
  metricLabel: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  metricChange: {
    fontSize: tokens.fontSizeBase200,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  positive: {
    color: tokens.colorPaletteGreenForeground1,
  },
  negative: {
    color: tokens.colorPaletteRedForeground1,
  },
});

interface FirmMetricsProps {
  totalBillableHours?: number;
  wipAmount?: number;
  utilizationRate?: number;
  activeMatters?: number;
}

/**
 * FirmMetrics - Key operational metrics for law firm
 * Following ADR-021 Fluent UI v9 patterns
 */
export const FirmMetrics: React.FC<FirmMetricsProps> = ({
  totalBillableHours = 9039,
  wipAmount = 205000,
  utilizationRate = 86,
  activeMatters = 47,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      {/* Billable Hours */}
      <Card className={styles.metricCard}>
        <div className={styles.metricHeader}>
          <div className={styles.icon}>
            <ClockRegular style={{ fontSize: '24px' }} />
          </div>
          <div className={styles.metricContent}>
            <Title3 className={styles.metricValue}>
              {totalBillableHours.toLocaleString()}
            </Title3>
            <Text className={styles.metricLabel}>Billable Hours (YTD)</Text>
          </div>
        </div>
        <Text className={`${styles.metricChange} ${styles.positive}`}>
          ↑ 12% vs. last quarter
        </Text>
      </Card>

      {/* Work in Progress */}
      <Card className={styles.metricCard}>
        <div className={styles.metricHeader}>
          <div className={styles.icon}>
            <MoneyRegular style={{ fontSize: '24px' }} />
          </div>
          <div className={styles.metricContent}>
            <Title3 className={styles.metricValue}>
              ${(wipAmount / 1000).toFixed(0)}K
            </Title3>
            <Text className={styles.metricLabel}>Work in Progress</Text>
          </div>
        </div>
        <Text className={`${styles.metricChange} ${styles.negative}`}>
          ↓ 8% vs. last month
        </Text>
      </Card>

      {/* Utilization Rate */}
      <Card className={styles.metricCard}>
        <div className={styles.metricHeader}>
          <div className={styles.icon}>
            <PeopleRegular style={{ fontSize: '24px' }} />
          </div>
          <div className={styles.metricContent}>
            <Title3 className={styles.metricValue}>
              {utilizationRate}%
            </Title3>
            <Text className={styles.metricLabel}>Team Utilization</Text>
          </div>
        </div>
        <Text className={`${styles.metricChange} ${styles.positive}`}>
          ↑ 3% vs. target
        </Text>
      </Card>

      {/* Active Matters */}
      <Card className={styles.metricCard}>
        <div className={styles.metricHeader}>
          <div className={styles.icon}>
            <DocumentBriefcaseRegular style={{ fontSize: '24px' }} />
          </div>
          <div className={styles.metricContent}>
            <Title3 className={styles.metricValue}>
              {activeMatters}
            </Title3>
            <Text className={styles.metricLabel}>Active Client Matters</Text>
          </div>
        </div>
        <Text className={`${styles.metricChange} ${styles.positive}`}>
          ↑ 5 new this month
        </Text>
      </Card>
    </div>
  );
};
