import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title2,
  Title3,
  Card,
  Dropdown,
  Option,
} from '@fluentui/react-components';
import {
  ChartMultiple24Regular,
  Money24Regular,
  Briefcase24Regular,
} from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXL,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalM,
  },
  dashboardSelector: {
    minWidth: '300px',
  },
  dashboardContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: tokens.spacingHorizontalXL,
    '@media (max-width: 1200px)': {
      gridTemplateColumns: '1fr',
    },
  },
  chartCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
    minHeight: '300px',
  },
  chartHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    paddingBottom: tokens.spacingVerticalS,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  chartIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
  },
  chartPlaceholder: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalXXXL,
    border: `2px dashed ${tokens.colorNeutralStroke2}`,
  },
  placeholderText: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase400,
    textAlign: 'center',
  },
  fullWidthCard: {
    gridColumn: '1 / -1',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: tokens.spacingHorizontalL,
    '@media (max-width: 1200px)': {
      gridTemplateColumns: 'repeat(2, 1fr)',
    },
  },
  statCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalL,
    backgroundColor: tokens.colorNeutralBackground1,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  statValue: {
    fontSize: tokens.fontSizeHero900,
    fontWeight: tokens.fontWeightBold,
    color: tokens.colorBrandForeground1,
  },
  statLabel: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
});

type DashboardType = 'allocation' | 'budget' | 'metrics';

interface Dashboard {
  id: DashboardType;
  name: string;
  description: string;
}

const dashboards: Dashboard[] = [
  {
    id: 'allocation',
    name: 'Matter & Counsel Allocation',
    description: 'Track matter and project allocation to outside counsel and internal attorneys',
  },
  {
    id: 'budget',
    name: 'Budget & Spend Analytics',
    description: 'Monitor legal spend, budget utilization, and cost trends',
  },
  {
    id: 'metrics',
    name: 'Matter Performance Metrics',
    description: 'Analyze matters by area, status, business unit, and performance indicators',
  },
];

/**
 * DashboardsTab - Power BI embedded dashboard container
 * Following ADR-021 Fluent UI v9 patterns
 */
export const DashboardsTab: React.FC = () => {
  const styles = useStyles();
  const [selectedDashboard, setSelectedDashboard] = useState<DashboardType>('allocation');

  const currentDashboard = dashboards.find(d => d.id === selectedDashboard)!;

  const renderAllocationDashboard = () => (
    <>
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>47</Text>
          <Text className={styles.statLabel}>Active Matters</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>23</Text>
          <Text className={styles.statLabel}>Outside Counsel</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>12</Text>
          <Text className={styles.statLabel}>Internal Attorneys</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>89%</Text>
          <Text className={styles.statLabel}>Capacity Utilization</Text>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <Briefcase24Regular />
            </div>
            <Title3>Matters by Law Firm</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Bar chart showing matter count by law firm
            </Text>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <ChartMultiple24Regular />
            </div>
            <Title3>Attorney Workload Distribution</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Stacked bar chart showing hours by attorney and matter type
            </Text>
          </div>
        </Card>

        <Card className={`${styles.chartCard} ${styles.fullWidthCard}`}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <ChartMultiple24Regular />
            </div>
            <Title3>Matter Allocation Timeline</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Gantt chart showing matter assignments over time
            </Text>
          </div>
        </Card>
      </div>
    </>
  );

  const renderBudgetDashboard = () => (
    <>
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>$4.2M</Text>
          <Text className={styles.statLabel}>Total Budget</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>$3.1M</Text>
          <Text className={styles.statLabel}>YTD Spend</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>74%</Text>
          <Text className={styles.statLabel}>Budget Utilized</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>$1.1M</Text>
          <Text className={styles.statLabel}>Remaining</Text>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <Money24Regular />
            </div>
            <Title3>Spend by Practice Area</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Pie chart showing budget allocation by practice area
            </Text>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <ChartMultiple24Regular />
            </div>
            <Title3>Monthly Spend Trend</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Line chart showing monthly spend vs. budget
            </Text>
          </div>
        </Card>

        <Card className={`${styles.chartCard} ${styles.fullWidthCard}`}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <Money24Regular />
            </div>
            <Title3>Budget Utilization by Matter</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Horizontal bar chart showing budget % used per matter
            </Text>
          </div>
        </Card>
      </div>
    </>
  );

  const renderMetricsDashboard = () => (
    <>
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>142</Text>
          <Text className={styles.statLabel}>Total Matters (YTD)</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>47</Text>
          <Text className={styles.statLabel}>Active</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>87</Text>
          <Text className={styles.statLabel}>Closed</Text>
        </div>
        <div className={styles.statCard}>
          <Text className={styles.statValue}>8</Text>
          <Text className={styles.statLabel}>On Hold</Text>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <ChartMultiple24Regular />
            </div>
            <Title3>Matters by Practice Area</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Donut chart showing matter distribution by practice area
            </Text>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <ChartMultiple24Regular />
            </div>
            <Title3>Matters by Status</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Stacked column chart showing status breakdown over time
            </Text>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <Briefcase24Regular />
            </div>
            <Title3>Matters by Business Unit</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Treemap showing matter count by business unit
            </Text>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div className={styles.chartIcon}>
              <ChartMultiple24Regular />
            </div>
            <Title3>Average Matter Duration</Title3>
          </div>
          <div className={styles.chartPlaceholder}>
            <Text className={styles.placeholderText}>
              Power BI: Column chart showing average days by practice area
            </Text>
          </div>
        </Card>
      </div>
    </>
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Title2>{currentDashboard.name}</Title2>
          <Text>{currentDashboard.description}</Text>
        </div>
        <Dropdown
          className={styles.dashboardSelector}
          value={currentDashboard.name}
          onOptionSelect={(_, data) => setSelectedDashboard(data.optionValue as DashboardType)}
          placeholder="Select dashboard"
        >
          {dashboards.map((dashboard) => (
            <Option key={dashboard.id} value={dashboard.id}>
              {dashboard.name}
            </Option>
          ))}
        </Dropdown>
      </div>

      <div className={styles.dashboardContent}>
        {selectedDashboard === 'allocation' && renderAllocationDashboard()}
        {selectedDashboard === 'budget' && renderBudgetDashboard()}
        {selectedDashboard === 'metrics' && renderMetricsDashboard()}
      </div>
    </div>
  );
};
