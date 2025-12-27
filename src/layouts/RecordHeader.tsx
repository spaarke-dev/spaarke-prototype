import React, { ReactNode } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Badge,
  Button,
} from '@fluentui/react-components';
import { ArrowLeft24Regular, MoreHorizontal24Regular } from '@fluentui/react-icons';
import { useNavigate } from 'react-router-dom';

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalL,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  backButton: {
    marginRight: tokens.spacingHorizontalS,
  },
  titleSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
  subtitle: {
    color: tokens.colorNeutralForeground2,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
  },
});

interface RecordHeaderProps {
  title: string;
  subtitle?: string;
  status?: string;
  statusColor?: 'brand' | 'danger' | 'success' | 'warning' | 'informative';
  backPath?: string;
  actions?: ReactNode;
}

export function RecordHeader({
  title,
  subtitle,
  status,
  statusColor = 'informative',
  backPath,
  actions,
}: RecordHeaderProps) {
  const styles = useStyles();
  const navigate = useNavigate();

  return (
    <div className={styles.header}>
      {backPath && (
        <Button
          className={styles.backButton}
          appearance="subtle"
          icon={<ArrowLeft24Regular />}
          onClick={() => navigate(backPath)}
        />
      )}
      <div className={styles.titleSection}>
        <div className={styles.titleRow}>
          <Text size={600} className={styles.title}>
            {title}
          </Text>
          {status && (
            <Badge appearance="filled" color={statusColor}>
              {status}
            </Badge>
          )}
        </div>
        {subtitle && (
          <Text size={300} className={styles.subtitle}>
            {subtitle}
          </Text>
        )}
      </div>
      <div className={styles.actions}>
        {actions}
        <Button appearance="subtle" icon={<MoreHorizontal24Regular />} />
      </div>
    </div>
  );
}
