import {
  makeStyles,
  tokens,
  Text,
  Button,
  Avatar,
  Input,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  MenuDivider,
  MenuItemCheckbox,
} from '@fluentui/react-components';
import {
  Search20Regular,
  Settings20Regular,
  Question20Regular,
  Add20Regular,
  Navigation20Regular,
  WeatherMoon20Regular,
  WeatherSunny20Regular,
  MoreHorizontal20Regular,
} from '@fluentui/react-icons';
import { useTheme } from '@/app/ThemeContext';

const useStyles = makeStyles({
  header: {
    display: 'flex',
    alignItems: 'center',
    paddingLeft: tokens.spacingHorizontalS,
    paddingRight: tokens.spacingHorizontalM,
    backgroundColor: tokens.colorNeutralBackground1,
    height: '48px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    gap: tokens.spacingHorizontalM,
  },
  waffleButton: {
    minWidth: '32px',
    height: '32px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  logo: {
    height: '24px',
    width: 'auto',
  },
  divider: {
    width: '1px',
    height: '24px',
    backgroundColor: tokens.colorNeutralStroke1,
    marginLeft: tokens.spacingHorizontalXS,
    marginRight: tokens.spacingHorizontalXS,
  },
  appName: {
    color: tokens.colorNeutralForeground1,
    whiteSpace: 'nowrap',
  },
  searchContainer: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    maxWidth: '400px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  searchInput: {
    width: '100%',
    maxWidth: '400px',
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    marginLeft: 'auto',
  },
  headerButton: {
    minWidth: '32px',
    height: '32px',
  },
  copilotButton: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
});

export function AppHeader() {
  const styles = useStyles();
  const { mode, toggleTheme } = useTheme();

  return (
    <header className={styles.header}>
      {/* Waffle menu */}
      <Menu>
        <MenuTrigger disableButtonEnhancement>
          <Button
            className={styles.waffleButton}
            appearance="subtle"
            icon={<Navigation20Regular />}
            title="App launcher"
          />
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            <MenuItem>Spaarke</MenuItem>
            <MenuItem>Dynamics 365</MenuItem>
            <MenuItem>Power Platform</MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>

      {/* Brand section with logo */}
      <div className={styles.brand}>
        <img
          src={mode === 'dark' ? '/docs/images/spaarke-logo-all-white.svg' : '/images/spaarke-logo.svg'}
          alt="Spaarke"
          className={styles.logo}
        />
        <div className={styles.divider} />
        <Text className={styles.appName}>Matter Management</Text>
      </div>

      {/* Search bar */}
      <div className={styles.searchContainer}>
        <Input
          className={styles.searchInput}
          contentBefore={<Search20Regular />}
          placeholder="Search Matters and more"
          appearance="filled-darker"
        />
      </div>

      {/* Right section */}
      <div className={styles.rightSection}>
        <Button
          className={styles.headerButton}
          appearance="subtle"
          icon={<Add20Regular />}
          title="Create new"
        />
        <Button
          className={styles.headerButton}
          appearance="subtle"
          icon={<Question20Regular />}
          title="Help"
        />
        <Button
          className={styles.headerButton}
          appearance="subtle"
          icon={<Settings20Regular />}
          title="Settings"
        />

        {/* Overflow menu with Dark Mode */}
        <Menu
          checkedValues={{ darkMode: mode === 'dark' ? ['on'] : [] }}
          onCheckedValueChange={toggleTheme}
        >
          <MenuTrigger disableButtonEnhancement>
            <Button
              className={styles.headerButton}
              appearance="subtle"
              icon={<MoreHorizontal20Regular />}
              title="More options"
            />
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem>Delete</MenuItem>
              <MenuItemCheckbox
                icon={mode === 'dark' ? <WeatherMoon20Regular /> : <WeatherSunny20Regular />}
                name="darkMode"
                value="on"
              >
                Dark Mode
              </MenuItemCheckbox>
              <MenuItem>Email a Link</MenuItem>
              <MenuItem>Flow</MenuItem>
              <MenuItem>Run Report</MenuItem>
              <MenuItem>Excel Templates</MenuItem>
              <MenuItem>Export to Excel</MenuItem>
              <MenuItem>Import from Excel</MenuItem>
              <MenuDivider />
              <MenuItem>Show As</MenuItem>
              <MenuItem>Show Chart</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>

        <Button
          className={styles.copilotButton}
          appearance="subtle"
          title="Copilot"
        >
          <span style={{ fontSize: '14px' }}>Copilot</span>
        </Button>
        <Avatar name="User" size={32} />
      </div>
    </header>
  );
}
