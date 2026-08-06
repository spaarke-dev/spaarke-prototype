import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Spinner,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Button,
} from "@fluentui/react-components";
import { AppsListRegular } from "@fluentui/react-icons";
// Real shared production primitives (shared-library mandate, ux-brief §3).
import { ActionCardRow } from "@spaarke/ui-components/ActionCardRow";
import type { ModuleCard } from "../mockData";

const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  heading: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  },
  subtle: { color: tokens.colorNeutralForeground3 },
  stateBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalM,
    minHeight: "220px",
    padding: tokens.spacingVerticalXXL,
    borderWidth: tokens.strokeWidthThin,
    borderStyle: "dashed",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: "center",
  },
  emptyIcon: {
    fontSize: "40px",
    color: tokens.colorNeutralForeground3,
  },
});

export interface CardLauncherProps {
  loading: boolean;
  error: string | null;
  modules: ModuleCard[];
  onRetry?: () => void;
  onLaunch?: (moduleId: string) => void;
}

/**
 * CardLauncher — the M365-waffle-style entitlement-gated home (spec FR-02).
 *
 * Renders ONLY entitled modules via the shared ActionCardRow + ActionCard.
 * Covers the ux-brief §4 states that apply to the launcher: loading, empty
 * (no entitled modules → graceful empty-state), error. Dark / Teams / narrow /
 * keyboard are exercised at the app shell + theme level.
 */
export const CardLauncher: React.FC<CardLauncherProps> = ({
  loading,
  error,
  modules,
  onRetry,
  onLaunch,
}) => {
  const s = useStyles();

  const cards = React.useMemo(
    () =>
      modules.map((m) => ({
        id: m.id,
        label: m.label,
        icon: m.icon,
        ariaLabel: m.ariaLabel,
      })),
    [modules],
  );

  const onCardClick = React.useMemo(() => {
    const map: Record<string, () => void> = {};
    for (const m of modules) map[m.id] = () => onLaunch?.(m.id);
    return map;
  }, [modules, onLaunch]);

  return (
    <div className={s.root}>
      <div className={s.heading}>
        <Title3>Your workspace</Title3>
        <Text size={300} className={s.subtle}>
          Modules you have access to. You only see what you're entitled to.
        </Text>
      </div>

      {loading && (
        <div className={s.stateBox} role="status" aria-live="polite">
          <Spinner label="Loading your modules…" />
        </div>
      )}

      {!loading && error && (
        <MessageBar intent="error">
          <MessageBarBody>
            <MessageBarTitle>Couldn't load your modules</MessageBarTitle>
            {error}
          </MessageBarBody>
          {onRetry && (
            <Button appearance="transparent" onClick={onRetry}>
              Retry
            </Button>
          )}
        </MessageBar>
      )}

      {!loading && !error && cards.length === 0 && (
        <div className={s.stateBox}>
          <AppsListRegular className={s.emptyIcon} aria-hidden="true" />
          <Title3>No modules yet</Title3>
          <Text className={s.subtle}>
            Your account doesn't have access to any modules. An administrator
            will grant access — check back soon.
          </Text>
        </div>
      )}

      {!loading && !error && cards.length > 0 && (
        <ActionCardRow cards={cards} onCardClick={onCardClick} />
      )}
    </div>
  );
};
