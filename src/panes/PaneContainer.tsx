import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Button,
  Divider,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { usePaneManager } from '@/app/PaneContext';
import { useDialogManager } from '@/app/DialogContext';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    width: '360px',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackground1,
    borderLeft: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingHorizontalM,
    minHeight: '48px',
  },
  title: {
    fontWeight: tokens.fontWeightSemibold,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: tokens.spacingHorizontalM,
  },
});

export function PaneContainer() {
  const styles = useStyles();
  const { panes, activePane, closePane } = usePaneManager();
  const { openDialog } = useDialogManager();

  const activePaneData = panes.find((p) => p.id === activePane);

  if (!activePaneData) {
    return null;
  }

  const PaneComponent = activePaneData.component;

  return (
    <div className={styles.container}>
      {activePaneData.title && (
        <>
          <div className={styles.header}>
            <Text className={styles.title} size={400}>
              {activePaneData.title}
            </Text>
            <Button
              appearance="subtle"
              icon={<Dismiss24Regular />}
              onClick={() => closePane(activePaneData.id)}
            />
          </div>
          <Divider />
        </>
      )}
      <div className={styles.content}>
        <PaneComponent
          onClose={() => closePane(activePaneData.id)}
          onOpenDialog={openDialog}
        />
      </div>
    </div>
  );
}
