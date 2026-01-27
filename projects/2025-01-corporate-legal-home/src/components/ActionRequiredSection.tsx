import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Button,
  Card,
  Badge,
  ToggleButton,
} from '@fluentui/react-components';
import {
  ReceiptMoney24Regular,
  Money24Regular,
  Document24Regular,
  Warning24Regular,
  ChevronRight20Regular,
  Briefcase24Regular,
} from '@fluentui/react-icons';
import type { ActionItem, ActionItemType } from '../types';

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
  itemsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
    gap: tokens.spacingVerticalM,
    '@media (max-width: 768px)': {
      gridTemplateColumns: '1fr',
    },
  },
  itemCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    height: '100%',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      boxShadow: tokens.shadow8,
    },
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalM,
  },
  iconContainer: {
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
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    flex: 1,
  },
  typeLabel: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorBrandForeground1,
  },
  itemDescription: {
    color: tokens.colorNeutralForeground1,
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase300,
  },
  itemMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
    marginTop: tokens.spacingVerticalS,
  },
  itemMetaText: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: tokens.spacingVerticalS,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  priorityBadge: {
    flexShrink: 0,
  },
});

interface ActionRequiredSectionProps {
  items: ActionItem[];
  onItemClick?: (item: ActionItem) => void;
}

const getIconForType = (type: ActionItemType) => {
  switch (type) {
    case 'invoice':
      return <ReceiptMoney24Regular />;
    case 'budget':
      return <Money24Regular />;
    case 'proposal':
      return <Document24Regular />;
    case 'exception':
      return <Warning24Regular />;
    case 'assignment':
      return <Briefcase24Regular />;
    default:
      return <Document24Regular />;
  }
};

const getPriorityColor = (priority: ActionItem['priority']) => {
  switch (priority) {
    case 'high':
      return 'danger' as const;
    case 'medium':
      return 'warning' as const;
    case 'low':
      return 'informative' as const;
  }
};

const getTypeLabel = (type: ActionItemType) => {
  switch (type) {
    case 'invoice':
      return 'Invoice Review';
    case 'budget':
      return 'Budget Approval';
    case 'proposal':
      return 'Matter Proposal';
    case 'exception':
      return 'Exception Request';
    case 'assignment':
      return 'Counsel Assignment';
  }
};

const filterOptions: { type: ActionItemType | 'all'; label: string }[] = [
  { type: 'all', label: 'All' },
  { type: 'assignment', label: 'Assignments' },
  { type: 'invoice', label: 'Invoices' },
  { type: 'budget', label: 'Budgets' },
  { type: 'proposal', label: 'Proposals' },
  { type: 'exception', label: 'Exceptions' },
];

/**
 * ActionRequiredSection - Shows pending items in grid layout with filters
 * Following ADR-021 Fluent UI v9 patterns
 */
export const ActionRequiredSection: React.FC<ActionRequiredSectionProps> = ({
  items,
  onItemClick,
}) => {
  const styles = useStyles();
  const [selectedFilter, setSelectedFilter] = useState<ActionItemType | 'all'>('all');

  const filteredItems = selectedFilter === 'all'
    ? items
    : items.filter(item => item.type === selectedFilter);

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM }}>
          <Title3>Action Required</Title3>
          <Badge appearance="filled" color="important" size="large">
            {filteredItems.length}
          </Badge>
        </div>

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

      <div className={styles.itemsGrid}>
        {filteredItems.map((item) => (
          <Card
            key={item.id}
            className={styles.itemCard}
            onClick={() => onItemClick?.(item)}
          >
            <div className={styles.cardHeader}>
              <div className={styles.iconContainer}>
                {getIconForType(item.type)}
              </div>

              <div className={styles.cardContent}>
                <Text className={styles.typeLabel}>
                  {getTypeLabel(item.type)}
                </Text>
                <Text className={styles.itemDescription}>
                  {item.description}
                </Text>
              </div>
            </div>

            <div className={styles.itemMeta}>
              <Text className={styles.itemMetaText}>
                From: {item.source}
              </Text>
              <Text className={styles.itemMetaText}>•</Text>
              <Text className={styles.itemMetaText}>
                {item.ageInDays} {item.ageInDays === 1 ? 'day' : 'days'} ago
              </Text>
            </div>

            <div className={styles.cardFooter}>
              <Badge
                appearance="outline"
                color={getPriorityColor(item.priority)}
                size="medium"
                className={styles.priorityBadge}
              >
                {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)} Priority
              </Badge>
              <Button
                appearance="subtle"
                icon={<ChevronRight20Regular />}
                aria-label="Open"
              >
                Open
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
