import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title2,
  Button,
  Card,
} from "@fluentui/react-components";
import {
  BuildingRegular,
  PeopleTeamRegular,
} from "@fluentui/react-icons";

const useStyles = makeStyles({
  root: {
    display: "flex",
    minHeight: "100%",
    alignItems: "center",
    justifyContent: "center",
    padding: tokens.spacingVerticalXXL,
  },
  panel: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
    width: "100%",
    maxWidth: "440px",
    padding: tokens.spacingVerticalXXL,
  },
  brandRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  logoMark: {
    display: "inline-flex",
    alignItems: "center",
    paddingLeft: tokens.spacingHorizontalS,
    paddingRight: tokens.spacingHorizontalS,
    paddingTop: tokens.spacingVerticalXXS,
    paddingBottom: tokens.spacingVerticalXXS,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    fontWeight: tokens.fontWeightBold,
  },
  intro: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  subtle: { color: tokens.colorNeutralForeground3 },
  choices: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  },
  choiceButton: {
    justifyContent: "flex-start",
    height: "auto",
    paddingTop: tokens.spacingVerticalM,
    paddingBottom: tokens.spacingVerticalM,
  },
  teamsNote: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalL,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
  },
});

export interface RealmChooserProps {
  /** Teams host → silent SSO; no chooser is shown. */
  teamsHost?: boolean;
  onChoose?: (realm: "organization" | "partner") => void;
}

/**
 * RealmChooser — the browser sign-in realm chooser (ux-brief §3; spec FR-03).
 *
 * Explicit "My organization / Partner" choice (email-domain sniffing deferred).
 * In a Teams host this surface is suppressed entirely — the Teams identity is
 * used for silent SSO (documented, no chooser).
 */
export const RealmChooser: React.FC<RealmChooserProps> = ({
  teamsHost = false,
  onChoose,
}) => {
  const s = useStyles();

  return (
    <div className={s.root}>
      <Card className={s.panel}>
        <div className={s.brandRow}>
          <span className={s.logoMark} aria-hidden="true">
            spaarke
          </span>
        </div>

        <div className={s.intro}>
          <Title2>Sign in</Title2>
          <Text className={s.subtle}>Secure External Workspace</Text>
        </div>

        {teamsHost ? (
          <div className={s.teamsNote} role="note">
            <Text weight="semibold">Signed in via Microsoft Teams</Text>
            <Text size={200}>
              In the Teams host, sign-in is silent (SSO from your Teams
              identity). The realm chooser is intentionally not shown.
            </Text>
          </div>
        ) : (
          <div className={s.choices} role="group" aria-label="Choose how to sign in">
            <Button
              appearance="primary"
              size="large"
              className={s.choiceButton}
              icon={<BuildingRegular />}
              onClick={() => onChoose?.("organization")}
            >
              My organization
            </Button>
            <Button
              appearance="outline"
              size="large"
              className={s.choiceButton}
              icon={<PeopleTeamRegular />}
              onClick={() => onChoose?.("partner")}
            >
              Partner / external
            </Button>
            <Text size={200} className={s.subtle}>
              Not sure? Choose "My organization" if you use a work account from
              your own company; choose "Partner" if you were invited by another
              organization.
            </Text>
          </div>
        )}
      </Card>
    </div>
  );
};
