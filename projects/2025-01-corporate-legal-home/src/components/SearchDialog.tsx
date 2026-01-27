import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Button,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Input,
  Checkbox,
  Label,
} from '@fluentui/react-components';
import { Search24Regular, Dismiss24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  dialogContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  searchInput: {
    width: '100%',
  },
  checkboxGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  checkboxLabel: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
});

interface SearchDialogProps {
  trigger: React.ReactElement;
  onSearch?: (query: string, scope: SearchScope) => void;
}

export interface SearchScope {
  matters: boolean;
  projects: boolean;
  invoices: boolean;
  documents: boolean;
}

/**
 * SearchDialog - Natural language search across system
 * Following ADR-021 Fluent UI v9 patterns
 */
export const SearchDialog: React.FC<SearchDialogProps> = ({ trigger, onSearch }) => {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>({
    matters: true,
    projects: true,
    invoices: true,
    documents: true,
  });

  const handleSearch = () => {
    if (query.trim()) {
      onSearch?.(query, scope);
      setOpen(false);
      setQuery('');
    }
  };

  const handleCancel = () => {
    setOpen(false);
    setQuery('');
    setScope({
      matters: true,
      projects: true,
      invoices: true,
      documents: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(_, data) => setOpen(data.open)}>
      <DialogTrigger disableButtonEnhancement>
        {trigger}
      </DialogTrigger>
      <DialogSurface>
        <DialogBody>
          <DialogTitle
            action={
              <Button
                appearance="subtle"
                aria-label="Close"
                icon={<Dismiss24Regular />}
                onClick={handleCancel}
              />
            }
          >
            Search
          </DialogTitle>
          <DialogContent className={styles.dialogContent}>
            <div>
              <Label htmlFor="search-input" weight="semibold">
                What are you looking for?
              </Label>
              <Input
                id="search-input"
                placeholder="Enter your search query (e.g., 'Patent matters over budget' or 'Contracts with Microsoft')"
                value={query}
                onChange={(_, data) => setQuery(data.value)}
                className={styles.searchInput}
                size="large"
                contentBefore={<Search24Regular />}
              />
            </div>

            <div className={styles.checkboxGroup}>
              <Label className={styles.checkboxLabel}>Search in:</Label>

              <div className={styles.checkboxRow}>
                <Checkbox
                  checked={scope.matters}
                  onChange={(_, data) =>
                    setScope({ ...scope, matters: data.checked === true })
                  }
                  label="Matters"
                />
              </div>

              <div className={styles.checkboxRow}>
                <Checkbox
                  checked={scope.projects}
                  onChange={(_, data) =>
                    setScope({ ...scope, projects: data.checked === true })
                  }
                  label="Projects"
                />
              </div>

              <div className={styles.checkboxRow}>
                <Checkbox
                  checked={scope.invoices}
                  onChange={(_, data) =>
                    setScope({ ...scope, invoices: data.checked === true })
                  }
                  label="Invoices"
                />
              </div>

              <div className={styles.checkboxRow}>
                <Checkbox
                  checked={scope.documents}
                  onChange={(_, data) =>
                    setScope({ ...scope, documents: data.checked === true })
                  }
                  label="Documents"
                />
              </div>
            </div>
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={handleCancel}>
              Cancel
            </Button>
            <Button appearance="primary" onClick={handleSearch} disabled={!query.trim()}>
              Search
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};
