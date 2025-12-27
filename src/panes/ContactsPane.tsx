import React from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Button,
  Avatar,
  Divider,
} from '@fluentui/react-components';
import { Edit24Regular, Add24Regular, Mail24Regular, Call24Regular } from '@fluentui/react-icons';
import type { SidePaneProps } from '@/types';
import { mockContacts } from '@/data/mock';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  header: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: tokens.spacingVerticalS,
  },
  contactCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingVerticalM,
    cursor: 'pointer',
    borderRadius: tokens.borderRadiusMedium,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  contactInfo: {
    flex: 1,
    minWidth: 0,
  },
  contactName: {
    fontWeight: tokens.fontWeightSemibold,
  },
  contactDetail: {
    color: tokens.colorNeutralForeground2,
    display: 'block',
  },
  contactActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
    marginTop: tokens.spacingVerticalS,
  },
  editButton: {
    marginLeft: 'auto',
  },
});

export function ContactsPane({ onOpenDialog }: SidePaneProps) {
  const styles = useStyles();

  const handleEditContact = (contactId: string) => {
    onOpenDialog?.('edit-contact', { contactId });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button appearance="primary" icon={<Add24Regular />} size="small">
          Add Contact
        </Button>
      </div>
      {mockContacts.map((contact, index) => (
        <React.Fragment key={contact.id}>
          <div className={styles.contactCard}>
            <Avatar name={contact.name} size={40} />
            <div className={styles.contactInfo}>
              <Text className={styles.contactName}>{contact.name}</Text>
              <Text size={200} className={styles.contactDetail}>
                {contact.role} at {contact.company}
              </Text>
              <div className={styles.contactActions}>
                <Button
                  appearance="subtle"
                  icon={<Mail24Regular />}
                  size="small"
                  title={contact.email}
                />
                <Button
                  appearance="subtle"
                  icon={<Call24Regular />}
                  size="small"
                  title={contact.phone}
                />
              </div>
            </div>
            <Button
              className={styles.editButton}
              appearance="subtle"
              icon={<Edit24Regular />}
              size="small"
              onClick={() => handleEditContact(contact.id)}
            />
          </div>
          {index < mockContacts.length - 1 && <Divider />}
        </React.Fragment>
      ))}
    </div>
  );
}
