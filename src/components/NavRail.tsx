import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Button,
  Text,
  Menu,
  MenuTrigger,
  MenuList,
  MenuItem,
  MenuPopover,
  mergeClasses,
} from '@fluentui/react-components';
import {
  Navigation20Regular,
  Home20Regular,
  Home20Filled,
  Briefcase20Regular,
  Briefcase20Filled,
  ClipboardTask20Regular,
  ClipboardTask20Filled,
  Receipt20Regular,
  Receipt20Filled,
  CalendarLtr20Regular,
  CalendarLtr20Filled,
  DataTrending20Regular,
  DataTrending20Filled,
  Document20Regular,
  Document20Filled,
  Mail20Regular,
  Mail20Filled,
  Building20Regular,
  Building20Filled,
  People20Regular,
  People20Filled,
  PeopleTeam20Regular,
  PeopleTeam20Filled,
  PersonAccounts20Regular,
  PersonAccounts20Filled,
  Book20Regular,
  Book20Filled,
  Gauge20Regular,
  Gauge20Filled,
  Wrench20Regular,
  Wrench20Filled,
  ChevronDown20Regular,
  Beaker20Regular,
  Beaker20Filled,
} from '@fluentui/react-icons';

interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
  path: string;
}

interface NavGroup {
  label: string;
  items: NavItemConfig[];
}

const useStyles = makeStyles({
  nav: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: tokens.colorNeutralBackground2,
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    height: '100%',
    overflow: 'hidden',
    transition: 'width 0.2s ease',
  },
  navCollapsed: {
    width: '48px',
  },
  navExpanded: {
    width: '200px',
  },
  toggleButton: {
    margin: tokens.spacingVerticalS,
    marginLeft: tokens.spacingHorizontalS,
    minWidth: '32px',
    height: '32px',
  },
  scrollContainer: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  navGroup: {
    marginBottom: tokens.spacingVerticalS,
  },
  groupLabel: {
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    textTransform: 'uppercase',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minHeight: '36px',
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    gap: tokens.spacingHorizontalS,
    color: tokens.colorNeutralForeground1,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  navItemActive: {
    backgroundColor: tokens.colorNeutralBackground1Selected,
    borderLeft: `3px solid ${tokens.colorBrandForeground1}`,
    paddingLeft: `calc(${tokens.spacingHorizontalM} - 3px)`,
  },
  navItemCollapsed: {
    justifyContent: 'center',
    padding: tokens.spacingVerticalXS,
  },
  navItemIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  navItemLabel: {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  areaSwitcher: {
    marginTop: 'auto',
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    padding: tokens.spacingVerticalS,
  },
  areaButton: {
    width: '100%',
    justifyContent: 'space-between',
  },
  areaButtonCollapsed: {
    minWidth: '32px',
    justifyContent: 'center',
  },
  areaIndicator: {
    width: '24px',
    height: '24px',
    borderRadius: tokens.borderRadiusSmall,
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
});

const mattersGroup: NavGroup = {
  label: 'Matters',
  items: [
    { id: 'projects', label: 'Projects', icon: <ClipboardTask20Regular />, activeIcon: <ClipboardTask20Filled />, path: '/projects' },
    { id: 'matters', label: 'Matters', icon: <Briefcase20Regular />, activeIcon: <Briefcase20Filled />, path: '/matters' },
    { id: 'invoices', label: 'Invoices', icon: <Receipt20Regular />, activeIcon: <Receipt20Filled />, path: '/invoices' },
    { id: 'events', label: 'Events', icon: <CalendarLtr20Regular />, activeIcon: <CalendarLtr20Filled />, path: '/events' },
    { id: 'analyses', label: 'Analyses', icon: <DataTrending20Regular />, activeIcon: <DataTrending20Filled />, path: '/analyses' },
    { id: 'playbooks', label: 'Playbooks', icon: <Book20Regular />, activeIcon: <Book20Filled />, path: '/playbooks' },
    { id: 'scorecard', label: 'Scorecard', icon: <Gauge20Regular />, activeIcon: <Gauge20Filled />, path: '/scorecard' },
  ],
};

const filesGroup: NavGroup = {
  label: 'Files',
  items: [
    { id: 'documents', label: 'Documents', icon: <Document20Regular />, activeIcon: <Document20Filled />, path: '/documents' },
    { id: 'emails', label: 'Email Messages', icon: <Mail20Regular />, activeIcon: <Mail20Filled />, path: '/emails' },
  ],
};

const contactsGroup: NavGroup = {
  label: 'Contacts',
  items: [
    { id: 'accounts', label: 'Accounts', icon: <Building20Regular />, activeIcon: <Building20Filled />, path: '/accounts' },
    { id: 'contacts', label: 'Contacts', icon: <People20Regular />, activeIcon: <People20Filled />, path: '/contacts' },
    { id: 'teams', label: 'Teams', icon: <PeopleTeam20Regular />, activeIcon: <PeopleTeam20Filled />, path: '/teams' },
    { id: 'clients', label: 'Clients', icon: <PersonAccounts20Regular />, activeIcon: <PersonAccounts20Filled />, path: '/clients' },
  ],
};

const systemGroup: NavGroup = {
  label: 'System',
  items: [
    { id: 'admin', label: 'Admin', icon: <Wrench20Regular />, activeIcon: <Wrench20Filled />, path: '/admin' },
    { id: 'experiments', label: 'Experiments', icon: <Beaker20Regular />, activeIcon: <Beaker20Filled />, path: '/__experiments' },
  ],
};

const homeItem: NavItemConfig = {
  id: 'home',
  label: 'Home',
  icon: <Home20Regular />,
  activeIcon: <Home20Filled />,
  path: '/',
};

const navGroups: NavGroup[] = [mattersGroup, filesGroup, contactsGroup, systemGroup];

export function NavRail() {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(true);
  const [currentArea, setCurrentArea] = useState('MATTERS');

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const renderNavItem = (item: NavItemConfig) => {
    const active = isActive(item.path);
    return (
      <button
        key={item.id}
        className={mergeClasses(
          styles.navItem,
          active && styles.navItemActive,
          !isExpanded && styles.navItemCollapsed
        )}
        onClick={() => navigate(item.path)}
        title={!isExpanded ? item.label : undefined}
      >
        <span className={styles.navItemIcon}>
          {active ? item.activeIcon : item.icon}
        </span>
        {isExpanded && (
          <Text className={styles.navItemLabel} size={300}>
            {item.label}
          </Text>
        )}
      </button>
    );
  };

  return (
    <nav className={mergeClasses(styles.nav, isExpanded ? styles.navExpanded : styles.navCollapsed)}>
      {/* Toggle button */}
      <Button
        className={styles.toggleButton}
        appearance="subtle"
        icon={<Navigation20Regular />}
        onClick={() => setIsExpanded(!isExpanded)}
        title={isExpanded ? 'Collapse navigation' : 'Expand navigation'}
      />

      {/* Scrollable nav content */}
      <div className={styles.scrollContainer}>
        {/* Home */}
        {renderNavItem(homeItem)}

        {/* Nav groups */}
        {navGroups.map((group) => (
          <div key={group.label} className={styles.navGroup}>
            {isExpanded && (
              <Text className={styles.groupLabel}>{group.label}</Text>
            )}
            {group.items.map(renderNavItem)}
          </div>
        ))}
      </div>

      {/* Area switcher */}
      <div className={styles.areaSwitcher}>
        <Menu>
          <MenuTrigger disableButtonEnhancement>
            <Button
              className={mergeClasses(
                styles.areaButton,
                !isExpanded && styles.areaButtonCollapsed
              )}
              appearance="subtle"
              icon={<span className={styles.areaIndicator}>M</span>}
            >
              {isExpanded && (
                <>
                  <Text weight="semibold" size={200}>{currentArea}</Text>
                  <ChevronDown20Regular />
                </>
              )}
            </Button>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              <MenuItem onClick={() => setCurrentArea('MATTERS')}>MATTERS</MenuItem>
              <MenuItem onClick={() => setCurrentArea('ADMIN')}>ADMIN</MenuItem>
              <MenuItem onClick={() => setCurrentArea('SETUP')}>SETUP</MenuItem>
            </MenuList>
          </MenuPopover>
        </Menu>
      </div>
    </nav>
  );
}
