import type { JSX } from 'react';

import { useNavigate, useLocation } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Tooltip,
  Button,
} from '@fluentui/react-components';
import {
  Briefcase24Regular,
  Briefcase24Filled,
  ClipboardTask24Regular,
  ClipboardTask24Filled,
  Document24Regular,
  Document24Filled,
  Money24Regular,
  Money24Filled,
  Receipt24Regular,
  Receipt24Filled,
} from '@fluentui/react-icons';
import type { NavItem } from '@/types';

const useStyles = makeStyles({
  rail: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: tokens.spacingVerticalM,
    paddingBottom: tokens.spacingVerticalM,
    gap: tokens.spacingVerticalS,
    backgroundColor: tokens.colorNeutralBackground2,
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  navButton: {
    minWidth: '40px',
    width: '40px',
    height: '40px',
  },
  activeButton: {
    backgroundColor: tokens.colorBrandBackground2,
  },
});

const navItems: NavItem[] = [
  {
    id: 'matters',
    label: 'Matters',
    icon: <Briefcase24Regular />,
    path: '/matters',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: <ClipboardTask24Regular />,
    path: '/projects',
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: <Document24Regular />,
    path: '/documents',
  },
  {
    id: 'budgets',
    label: 'Budgets',
    icon: <Money24Regular />,
    path: '/budgets',
  },
  {
    id: 'invoices',
    label: 'Invoices',
    icon: <Receipt24Regular />,
    path: '/invoices',
  },
];

const activeIcons: Record<string, JSX.Element> = {
  matters: <Briefcase24Filled />,
  projects: <ClipboardTask24Filled />,
  documents: <Document24Filled />,
  budgets: <Money24Filled />,
  invoices: <Receipt24Filled />,
};

export function NavRail() {
  const styles = useStyles();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav className={styles.rail}>
      {navItems.map((item) => {
        const active = isActive(item.path);
        return (
          <Tooltip key={item.id} content={item.label} relationship="label" positioning="after">
            <Button
              className={`${styles.navButton} ${active ? styles.activeButton : ''}`}
              appearance="subtle"
              icon={active ? activeIcons[item.id] : item.icon}
              onClick={() => navigate(item.path)}
            />
          </Tooltip>
        );
      })}
    </nav>
  );
}
