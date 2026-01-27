import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Card,
  Badge,
  ProgressBar,
} from '@fluentui/react-components';
import {
  Briefcase24Regular,
} from '@fluentui/react-icons';
import type { Matter, MatterStatus } from '../types';
import { HealthScoreConfig } from '../types';

const useStyles = makeStyles({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  mattersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  matterCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalM,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  matterHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
  },
  matterInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
    minWidth: 0,
  },
  matterName: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  matterMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  matterMetaText: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  budgetSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  budgetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetLabel: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
  },
  budgetPercentage: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  statusBadge: {
    flexShrink: 0,
  },
  healthScore: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    fontSize: tokens.fontSizeBase200,
  },
  healthScoreIcon: {
    fontSize: tokens.fontSizeBase300,
  },
});

interface MyMattersSectionProps {
  matters: Matter[];
  onMatterClick?: (matter: Matter) => void;
}

const getStatusColor = (status: MatterStatus) => {
  switch (status) {
    case 'onTrack':
      return 'success' as const;
    case 'warning':
      return 'warning' as const;
    case 'critical':
      return 'danger' as const;
  }
};

const getStatusLabel = (status: MatterStatus) => {
  switch (status) {
    case 'onTrack':
      return 'On Track';
    case 'warning':
      return 'Warning';
    case 'critical':
      return 'Critical';
  }
};

const getBudgetColor = (budgetUsed: number): 'success' | 'warning' | 'error' => {
  if (budgetUsed < 70) return 'success';
  if (budgetUsed < 90) return 'warning';
  return 'error';
};

/**
 * MyMattersSection - Shows active matters with budget and status
 * Following ADR-021 Fluent UI v9 patterns
 */
export const MyMattersSection: React.FC<MyMattersSectionProps> = ({
  matters,
  onMatterClick,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.section}>
      <Title3>My Matters</Title3>

      <div className={styles.mattersList}>
        {matters.map((matter) => (
          <Card
            key={matter.id}
            className={styles.matterCard}
            onClick={() => onMatterClick?.(matter)}
          >
            <div className={styles.matterHeader}>
              <div className={styles.matterInfo}>
                <Text className={styles.matterName}>
                  {matter.name}
                </Text>
                <div className={styles.matterMeta}>
                  <Text className={styles.matterMetaText}>
                    {matter.type}
                  </Text>
                  <Text className={styles.matterMetaText}>•</Text>
                  <Text className={styles.matterMetaText}>
                    {matter.firm}
                  </Text>
                  <Text className={styles.matterMetaText}>•</Text>
                  <div className={styles.healthScore}>
                    <span
                      className={styles.healthScoreIcon}
                      style={{
                        color: HealthScoreConfig[matter.healthScore].color === 'success'
                          ? tokens.colorPaletteGreenForeground1
                          : HealthScoreConfig[matter.healthScore].color === 'warning'
                          ? tokens.colorPaletteYellowForeground1
                          : tokens.colorPaletteRedForeground1,
                      }}
                    >
                      {HealthScoreConfig[matter.healthScore].icon}
                    </span>
                    <Text className={styles.matterMetaText}>
                      {HealthScoreConfig[matter.healthScore].label} Health
                    </Text>
                  </div>
                </div>
              </div>

              <Badge
                appearance="filled"
                color={getStatusColor(matter.status)}
                size="small"
                className={styles.statusBadge}
              >
                {getStatusLabel(matter.status)}
              </Badge>
            </div>

            <div className={styles.budgetSection}>
              <div className={styles.budgetHeader}>
                <Text className={styles.budgetLabel}>
                  Budget Used
                </Text>
                <Text
                  className={styles.budgetPercentage}
                  style={{
                    color: matter.budgetUsed >= 90
                      ? tokens.colorPaletteRedForeground1
                      : matter.budgetUsed >= 70
                      ? tokens.colorPaletteYellowForeground1
                      : tokens.colorPaletteGreenForeground1,
                  }}
                >
                  {matter.budgetUsed}%
                </Text>
              </div>
              <ProgressBar
                value={matter.budgetUsed / 100}
                color={getBudgetColor(matter.budgetUsed)}
                thickness="large"
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
