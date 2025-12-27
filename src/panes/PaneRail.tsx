
import {
  makeStyles,
  tokens,
  Button,
  Tooltip,
} from '@fluentui/react-components';
import { Dismiss16Regular } from '@fluentui/react-icons';
import { usePaneManager } from '@/app/PaneContext';

const useStyles = makeStyles({
  rail: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: tokens.spacingVerticalS,
    gap: tokens.spacingVerticalXS,
    backgroundColor: tokens.colorNeutralBackground3,
    borderLeft: `1px solid ${tokens.colorNeutralStroke1}`,
    width: '40px',
  },
  paneButton: {
    minWidth: '32px',
    width: '32px',
    height: '32px',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    left: '-4px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '3px',
    height: '16px',
    backgroundColor: tokens.colorBrandBackground,
    borderRadius: tokens.borderRadiusSmall,
  },
  closeButton: {
    marginTop: 'auto',
    marginBottom: tokens.spacingVerticalS,
  },
});

export function PaneRail() {
  const styles = useStyles();
  const { panes, activePane, setActivePane, closeAllPanes } = usePaneManager();

  if (panes.length === 0) {
    return null;
  }

  return (
    <div className={styles.rail}>
      {panes.map((pane) => (
        <Tooltip key={pane.id} content={pane.title} relationship="label" positioning="before">
          <Button
            className={styles.paneButton}
            appearance={activePane === pane.id ? 'primary' : 'subtle'}
            icon={pane.icon}
            onClick={() => setActivePane(pane.id)}
          />
        </Tooltip>
      ))}
      <Tooltip content="Close all panes" relationship="label" positioning="before">
        <Button
          className={`${styles.paneButton} ${styles.closeButton}`}
          appearance="subtle"
          icon={<Dismiss16Regular />}
          onClick={closeAllPanes}
        />
      </Tooltip>
    </div>
  );
}
