import { useState, useMemo, useCallback } from 'react';
import {
  makeStyles,
  tokens,
  TabList,
  Tab,
  Title3,
  Badge,
  type SelectTabData,
  type SelectTabEvent,
} from '@fluentui/react-components';
import {
  ClipboardTaskRegular,
  SearchRegular,
  GridRegular,
  ArrowExportRegular,
} from '@fluentui/react-icons';
import { RequirementsTab } from './components/RequirementsTab';
import { BrowseTab } from './components/BrowseTab';
import { InventoryTab } from './components/InventoryTab';
import { ExportTab } from './components/ExportTab';
import { iconRequirements as initialRequirements } from './data/icon-requirements';
import type { IconRequirement, RequirementStatus } from './data/types';

type TabValue = 'requirements' | 'browse' | 'inventory' | 'export';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  headerBadges: {
    marginLeft: 'auto',
    display: 'flex',
    gap: tokens.spacingHorizontalS,
  },
  tabBar: {
    padding: `0 ${tokens.spacingHorizontalL}`,
    backgroundColor: tokens.colorNeutralBackground1,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: tokens.spacingVerticalL,
  },
});

export const IconWorkflow: React.FC = () => {
  const styles = useStyles();
  const [selectedTab, setSelectedTab] = useState<TabValue>('requirements');
  const [requirements, setRequirements] = useState<IconRequirement[]>(initialRequirements);

  const counts = useMemo(() => {
    const draft = requirements.filter(r => r.status === 'Draft').length;
    const approved = requirements.filter(r => r.status === 'Approved').length;
    const deployed = requirements.filter(r => r.status === 'Deployed').length;
    const rejected = requirements.filter(r => r.status === 'Rejected').length;
    return { draft, approved, deployed, rejected, total: requirements.length };
  }, [requirements]);

  const updateStatuses = useCallback((ids: string[], newStatus: RequirementStatus) => {
    setRequirements(prev =>
      prev.map(r => (ids.includes(r.id) ? { ...r, status: newStatus } : r)),
    );
  }, []);

  const onTabSelect = (_event: SelectTabEvent, data: SelectTabData) => {
    setSelectedTab(data.value as TabValue);
  };

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <Title3>Spaarke Icon Manager</Title3>
        <div className={styles.headerBadges}>
          {counts.deployed > 0 && (
            <Badge appearance="filled" color="success">
              {counts.deployed} deployed
            </Badge>
          )}
          {counts.approved > 0 && (
            <Badge appearance="filled" color="brand">
              {counts.approved} approved
            </Badge>
          )}
          {counts.draft > 0 && (
            <Badge appearance="filled" color="warning">
              {counts.draft} draft
            </Badge>
          )}
          <Badge appearance="filled" color="informative">
            {counts.total} total
          </Badge>
        </div>
      </div>

      <div className={styles.tabBar}>
        <TabList selectedValue={selectedTab} onTabSelect={onTabSelect}>
          <Tab icon={<ClipboardTaskRegular />} value="requirements">
            Requirements
          </Tab>
          <Tab icon={<SearchRegular />} value="browse">
            Browse Icons
          </Tab>
          <Tab icon={<GridRegular />} value="inventory">
            Inventory
          </Tab>
          <Tab icon={<ArrowExportRegular />} value="export">
            Dataverse Export
            {counts.approved > 0 && (
              <Badge appearance="filled" color="brand" size="small" style={{ marginLeft: 6 }}>
                {counts.approved}
              </Badge>
            )}
          </Tab>
        </TabList>
      </div>

      <div className={styles.content}>
        {selectedTab === 'requirements' && (
          <RequirementsTab
            requirements={requirements}
            onUpdateStatuses={updateStatuses}
          />
        )}
        {selectedTab === 'browse' && <BrowseTab />}
        {selectedTab === 'inventory' && <InventoryTab requirements={requirements} />}
        {selectedTab === 'export' && <ExportTab requirements={requirements} />}
      </div>
    </div>
  );
};
