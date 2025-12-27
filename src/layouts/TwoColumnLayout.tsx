import React, { ReactNode } from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    gap: tokens.spacingHorizontalL,
    padding: tokens.spacingHorizontalL,
    height: '100%',
    overflow: 'hidden',
  },
  primary: {
    flex: 2,
    minWidth: 0,
    overflow: 'auto',
  },
  secondary: {
    flex: 1,
    minWidth: 0,
    overflow: 'auto',
  },
});

interface TwoColumnLayoutProps {
  primary: ReactNode;
  secondary: ReactNode;
}

export function TwoColumnLayout({ primary, secondary }: TwoColumnLayoutProps) {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      <div className={styles.primary}>{primary}</div>
      <div className={styles.secondary}>{secondary}</div>
    </div>
  );
}
