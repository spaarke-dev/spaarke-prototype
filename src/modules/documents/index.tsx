import React from 'react';
import { makeStyles, tokens, Text, Card, Button } from '@fluentui/react-components';
import { Add24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalL,
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
  placeholder: {
    padding: tokens.spacingHorizontalXXL,
    textAlign: 'center',
    color: tokens.colorNeutralForeground2,
  },
});

export function DocumentsModule() {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Text size={600} className={styles.title}>
          Documents
        </Text>
        <Button appearance="primary" icon={<Add24Regular />}>
          Upload Document
        </Button>
      </div>
      <Card>
        <div className={styles.placeholder}>
          <Text size={400}>Documents list placeholder</Text>
          <br />
          <Text size={200}>This module is ready for UX pattern implementation.</Text>
        </div>
      </Card>
    </div>
  );
}
