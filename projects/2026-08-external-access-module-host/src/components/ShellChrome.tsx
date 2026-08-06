import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Menu,
  MenuTrigger,
  MenuPopover,
  MenuList,
  MenuItem,
  Button,
  Tooltip,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbButton,
  BreadcrumbDivider,
} from "@fluentui/react-components";
import {
  Person20Regular,
  SignOut20Regular,
  Settings20Regular,
} from "@fluentui/react-icons";
// Real shared production component (shared-library mandate, ux-brief §3).
import { ThemeToggle } from "@spaarke/ui-components/ThemeToggle";

const useStyles = makeStyles({
  shell: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100%",
    backgroundColor: tokens.colorNeutralBackground1,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
    paddingTop: tokens.spacingVerticalM,
    paddingBottom: tokens.spacingVerticalM,
    paddingLeft: tokens.spacingHorizontalXL,
    paddingRight: tokens.spacingHorizontalXL,
    backgroundColor: tokens.colorNeutralBackground2,
    borderBottomWidth: tokens.strokeWidthThin,
    borderBottomStyle: "solid",
    borderBottomColor: tokens.colorNeutralStroke2,
    flexShrink: 0,
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    minWidth: 0,
  },
  logoMark: {
    display: "inline-flex",
    alignItems: "center",
    height: "28px",
    paddingLeft: tokens.spacingHorizontalS,
    paddingRight: tokens.spacingHorizontalS,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    fontWeight: tokens.fontWeightBold,
    letterSpacing: "0.02em",
    flexShrink: 0,
  },
  divider: {
    width: tokens.strokeWidthThin,
    height: "20px",
    backgroundColor: tokens.colorNeutralStroke2,
    flexShrink: 0,
  },
  appName: {
    color: tokens.colorNeutralForeground1,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    flexShrink: 0,
  },
  nav: {
    paddingTop: tokens.spacingVerticalS,
    paddingBottom: tokens.spacingVerticalS,
    paddingLeft: tokens.spacingHorizontalXL,
    paddingRight: tokens.spacingHorizontalXL,
    flexShrink: 0,
  },
  body: {
    flexGrow: 1,
    minWidth: 0,
    paddingTop: tokens.spacingVerticalL,
    paddingBottom: tokens.spacingVerticalXXL,
    paddingLeft: tokens.spacingHorizontalXL,
    paddingRight: tokens.spacingHorizontalXL,
  },
  teamsHint: {
    paddingTop: tokens.spacingVerticalS,
    paddingBottom: tokens.spacingVerticalS,
    paddingLeft: tokens.spacingHorizontalXL,
    paddingRight: tokens.spacingHorizontalXL,
    color: tokens.colorNeutralForeground3,
    backgroundColor: tokens.colorNeutralBackground3,
    borderBottomWidth: tokens.strokeWidthThin,
    borderBottomStyle: "solid",
    borderBottomColor: tokens.colorNeutralStroke2,
  },
});

export interface ShellChromeProps {
  /** Signed-in user display name (null while loading). */
  userName?: string | null;
  /** Breadcrumb trail for the light nav row. */
  breadcrumb: { label: string; onClick?: () => void }[];
  /** Teams-embedded: hide redundant chrome (host provides header). */
  teamsHost?: boolean;
  children: React.ReactNode;
}

/**
 * ShellChrome — the one shell for every plane (ux-brief §1.4).
 *
 * Reproduces the R1 external-spa AppHeader + NavigationBar visual language
 * (logo mark, divider, app name, user menu, breadcrumb light-nav) WITHOUT
 * importing production code. Theme control is the real shared `ThemeToggle`.
 *
 * When `teamsHost` is set the full header + breadcrumb are suppressed (Teams
 * supplies its own chrome); only a thin context hint remains so the launcher
 * stays the focus in a personal tab.
 */
export const ShellChrome: React.FC<ShellChromeProps> = ({
  userName,
  breadcrumb,
  teamsHost = false,
  children,
}) => {
  const s = useStyles();

  return (
    <div className={s.shell}>
      {teamsHost ? (
        <div className={s.teamsHint}>
          <Text size={200}>
            Teams-embedded: redundant chrome hidden (host provides header + theme).
          </Text>
        </div>
      ) : (
        <>
          <header className={s.header} role="banner">
            <div className={s.left}>
              <span className={s.logoMark} aria-hidden="true">
                spaarke
              </span>
              <span className={s.divider} aria-hidden="true" />
              <Text size={400} weight="semibold" className={s.appName}>
                Secure External Workspace
              </Text>
            </div>

            <div className={s.right}>
              <ThemeToggle />
              <Menu>
                <MenuTrigger disableButtonEnhancement>
                  <Tooltip content="Account" relationship="label">
                    <Button
                      appearance="subtle"
                      icon={<Person20Regular />}
                      aria-label={
                        userName
                          ? `${userName} — account menu`
                          : "Account menu"
                      }
                    >
                      {userName ?? ""}
                    </Button>
                  </Tooltip>
                </MenuTrigger>
                <MenuPopover>
                  <MenuList>
                    <MenuItem icon={<Settings20Regular />}>Settings</MenuItem>
                    <MenuItem icon={<SignOut20Regular />}>Sign out</MenuItem>
                  </MenuList>
                </MenuPopover>
              </Menu>
            </div>
          </header>

          {breadcrumb.length > 0 && (
            <nav aria-label="Breadcrumb" className={s.nav}>
              <Breadcrumb aria-label="Breadcrumb navigation">
                {breadcrumb.map((item, i) => {
                  const isLast = i === breadcrumb.length - 1;
                  return (
                    <React.Fragment key={`${item.label}-${i}`}>
                      <BreadcrumbItem>
                        <BreadcrumbButton
                          current={isLast}
                          onClick={!isLast ? item.onClick : undefined}
                        >
                          {item.label}
                        </BreadcrumbButton>
                      </BreadcrumbItem>
                      {!isLast && <BreadcrumbDivider />}
                    </React.Fragment>
                  );
                })}
              </Breadcrumb>
            </nav>
          )}
        </>
      )}

      <main className={s.body}>{children}</main>
    </div>
  );
};
