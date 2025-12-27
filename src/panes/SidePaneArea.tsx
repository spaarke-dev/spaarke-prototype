import React from 'react';
import { makeStyles } from '@fluentui/react-components';
import { usePaneManager } from '@/app/PaneContext';
import { PaneRail } from './PaneRail';
import { PaneContainer } from './PaneContainer';

const useStyles = makeStyles({
  area: {
    display: 'flex',
    height: '100%',
  },
});

export function SidePaneArea() {
  const styles = useStyles();
  const { panes, activePane } = usePaneManager();

  if (panes.length === 0) {
    return null;
  }

  return (
    <div className={styles.area}>
      {activePane && <PaneContainer />}
      <PaneRail />
    </div>
  );
}
