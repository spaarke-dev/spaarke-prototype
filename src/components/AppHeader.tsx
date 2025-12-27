import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Button,
  Avatar,
} from '@fluentui/react-components';
import {
  Search24Regular,
  Settings24Regular,
  Question24Regular,
} from '@fluentui/react-icons';

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: tokens.spacingHorizontalM,
    paddingRight: tokens.spacingHorizontalM,
    backgroundColor: tokens.colorBrandBackground,
    height: '48px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  brandText: {
    color: tokens.colorNeutralForegroundOnBrand,
    fontWeight: tokens.fontWeightSemibold,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  headerButton: {
    color: tokens.colorNeutralForegroundOnBrand,
    ':hover': {
      color: tokens.colorNeutralForegroundOnBrand,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
  },
});

export function AppHeader() {
  const styles = useStyles();

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <Text size={500} className={styles.brandText}>
          Spaarke
        </Text>
      </div>
      <div className={styles.actions}>
        <Button
          className={styles.headerButton}
          appearance="subtle"
          icon={<Search24Regular />}
          title="Search"
        />
        <Button
          className={styles.headerButton}
          appearance="subtle"
          icon={<Question24Regular />}
          title="Help"
        />
        <Button
          className={styles.headerButton}
          appearance="subtle"
          icon={<Settings24Regular />}
          title="Settings"
        />
        <Avatar name="User" size={28} />
      </div>
    </header>
  );
}
