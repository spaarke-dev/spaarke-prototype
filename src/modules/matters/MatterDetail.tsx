import React from 'react';
import { useParams } from 'react-router-dom';
import {
  makeStyles,
  tokens,
  Text,
  Card,
  CardHeader,
  TabList,
  Tab,
  Button,
} from '@fluentui/react-components';
import { People24Regular } from '@fluentui/react-icons';
import { RecordHeader } from '@/layouts/RecordHeader';
import { TwoColumnLayout } from '@/layouts/TwoColumnLayout';
import { usePaneManager } from '@/app/PaneContext';
import { ContactsPane } from '@/panes/ContactsPane';
import { mockMatters, mockContacts } from '@/data/mock';

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  content: {
    flex: 1,
    overflow: 'hidden',
  },
  tabContent: {
    padding: tokens.spacingVerticalL,
  },
  card: {
    marginBottom: tokens.spacingVerticalM,
  },
  fieldRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalL,
    marginBottom: tokens.spacingVerticalM,
  },
  field: {
    flex: 1,
  },
  fieldLabel: {
    color: tokens.colorNeutralForeground2,
    marginBottom: tokens.spacingVerticalXS,
    display: 'block',
  },
  sidebarCard: {
    marginBottom: tokens.spacingVerticalM,
  },
  contactItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: tokens.spacingVerticalS,
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
});

export function MatterDetail() {
  const styles = useStyles();
  const { id } = useParams<{ id: string }>();
  const { openPane } = usePaneManager();
  const [selectedTab, setSelectedTab] = React.useState('overview');

  const matter = mockMatters.find((m) => m.id === id);

  if (!matter) {
    return <Text>Matter not found</Text>;
  }

  const statusColor = matter.status === 'active' ? 'brand' : matter.status === 'pending' ? 'warning' : 'success';

  const handleOpenContactsPane = () => {
    openPane({
      id: 'contacts-pane',
      title: 'Contacts',
      icon: <People24Regular />,
      component: ContactsPane,
      data: { matterId: id },
    });
  };

  return (
    <div className={styles.page}>
      <RecordHeader
        title={matter.name}
        subtitle={matter.clientName}
        status={matter.status}
        statusColor={statusColor}
        backPath="/matters"
        actions={
          <Button appearance="primary">Edit Matter</Button>
        }
      />
      <TabList
        selectedValue={selectedTab}
        onTabSelect={(_e, data) => setSelectedTab(data.value as string)}
        style={{ paddingLeft: tokens.spacingHorizontalL }}
      >
        <Tab value="overview">Overview</Tab>
        <Tab value="documents">Documents</Tab>
        <Tab value="budget">Budget</Tab>
        <Tab value="invoices">Invoices</Tab>
        <Tab value="activities">Activities</Tab>
      </TabList>
      <div className={styles.content}>
        <TwoColumnLayout
          primary={
            <div className={styles.tabContent}>
              <Card className={styles.card}>
                <CardHeader header={<Text weight="semibold">Matter Details</Text>} />
                <div style={{ padding: tokens.spacingHorizontalM }}>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <Text size={200} className={styles.fieldLabel}>Practice Area</Text>
                      <Text>{matter.practiceArea}</Text>
                    </div>
                    <div className={styles.field}>
                      <Text size={200} className={styles.fieldLabel}>Responsible Attorney</Text>
                      <Text>{matter.responsibleAttorney}</Text>
                    </div>
                  </div>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <Text size={200} className={styles.fieldLabel}>Open Date</Text>
                      <Text>{matter.openDate}</Text>
                    </div>
                    <div className={styles.field}>
                      <Text size={200} className={styles.fieldLabel}>Status</Text>
                      <Text>{matter.status}</Text>
                    </div>
                  </div>
                </div>
              </Card>
              <Card className={styles.card}>
                <CardHeader header={<Text weight="semibold">Recent Activity</Text>} />
                <div style={{ padding: tokens.spacingHorizontalM }}>
                  <Text>No recent activity to display.</Text>
                </div>
              </Card>
            </div>
          }
          secondary={
            <div className={styles.tabContent}>
              <Card className={styles.sidebarCard}>
                <CardHeader
                  header={<Text weight="semibold">Contacts</Text>}
                  action={
                    <Button
                      appearance="subtle"
                      icon={<People24Regular />}
                      onClick={handleOpenContactsPane}
                    >
                      View All
                    </Button>
                  }
                />
                <div>
                  {mockContacts.slice(0, 3).map((contact) => (
                    <div
                      key={contact.id}
                      className={styles.contactItem}
                      onClick={handleOpenContactsPane}
                    >
                      <div>
                        <Text weight="semibold">{contact.name}</Text>
                        <br />
                        <Text size={200}>{contact.role}</Text>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className={styles.sidebarCard}>
                <CardHeader header={<Text weight="semibold">Key Dates</Text>} />
                <div style={{ padding: tokens.spacingHorizontalM }}>
                  <Text size={200}>No upcoming dates.</Text>
                </div>
              </Card>
            </div>
          }
        />
      </div>
    </div>
  );
}
