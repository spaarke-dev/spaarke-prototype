import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Input,
  Label,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';
import { useDialogManager } from '@/app/DialogContext';
import { mockContacts } from '@/data/mock';
import type { Contact } from '@/types';

const useStyles = makeStyles({
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  row: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
  },
  halfField: {
    flex: 1,
  },
});

export function EditContactDialog() {
  const styles = useStyles();
  const { dialogId, dialogData, closeDialog } = useDialogManager();

  const isOpen = dialogId === 'edit-contact';
  const contactId = dialogData?.contactId as string | undefined;
  const contact = contactId ? mockContacts.find((c) => c.id === contactId) : undefined;

  const [formData, setFormData] = useState<Partial<Contact>>({});

  useEffect(() => {
    if (contact) {
      setFormData(contact);
    }
  }, [contact]);

  const handleChange = (field: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = () => {
    // In a real app, this would save to the backend
    console.log('Saving contact:', formData);
    closeDialog();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(_, data) => !data.open && closeDialog()}>
      <DialogSurface>
        <DialogBody>
          <DialogTitle
            action={
              <DialogTrigger action="close">
                <Button appearance="subtle" icon={<Dismiss24Regular />} />
              </DialogTrigger>
            }
          >
            Edit Contact
          </DialogTitle>
          <DialogContent>
            <div className={styles.form}>
              <div className={styles.field}>
                <Label htmlFor="name" required>Name</Label>
                <Input
                  id="name"
                  value={formData.name || ''}
                  onChange={handleChange('name')}
                />
              </div>
              <div className={styles.row}>
                <div className={`${styles.field} ${styles.halfField}`}>
                  <Label htmlFor="role">Role</Label>
                  <Input
                    id="role"
                    value={formData.role || ''}
                    onChange={handleChange('role')}
                  />
                </div>
                <div className={`${styles.field} ${styles.halfField}`}>
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company || ''}
                    onChange={handleChange('company')}
                  />
                </div>
              </div>
              <div className={styles.field}>
                <Label htmlFor="email" required>Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ''}
                  onChange={handleChange('email')}
                />
              </div>
              <div className={styles.field}>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone || ''}
                  onChange={handleChange('phone')}
                />
              </div>
            </div>
          </DialogContent>
          <DialogActions>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Cancel</Button>
            </DialogTrigger>
            <Button appearance="primary" onClick={handleSave}>
              Save
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
