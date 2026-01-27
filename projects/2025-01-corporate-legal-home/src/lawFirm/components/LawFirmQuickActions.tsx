import React from 'react';
import {
  makeStyles,
  tokens,
  Button,
} from '@fluentui/react-components';
import {
  Add24Regular,
  ArrowUpload24Regular,
  Search24Regular,
  Folder24Regular,
  ReceiptMoney24Regular,
  Sparkle24Regular,
} from '@fluentui/react-icons';
import { SearchDialog } from '../../components/SearchDialog';

const useStyles = makeStyles({
  section: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
  primaryButton: {
    backgroundColor: tokens.colorNeutralBackground3,
    border: `1px solid ${tokens.colorBrandStroke1}`,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground3Hover,
      border: `1px solid ${tokens.colorBrandStroke1}`,
    },
  },
});

interface LawFirmQuickActionsProps {
  onNewMatter?: () => void;
  onNewProject?: () => void;
  onUploadDocument?: () => void;
  onUploadInvoice?: () => void;
  onSearch?: (query: string, scope: any) => void;
  onAITools?: () => void;
}

/**
 * LawFirmQuickActions - Law firm specific quick actions toolbar
 * Following ADR-021 Fluent UI v9 patterns
 */
export const LawFirmQuickActions: React.FC<LawFirmQuickActionsProps> = ({
  onNewMatter,
  onNewProject,
  onUploadDocument,
  onUploadInvoice,
  onSearch,
  onAITools,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.section}>
      {/* New Matter */}
      <Button
        appearance="subtle"
        icon={<Add24Regular />}
        onClick={onNewMatter}
        size="medium"
        className={styles.primaryButton}
      >
        New Matter
      </Button>

      {/* New Project */}
      <Button
        appearance="subtle"
        icon={<Folder24Regular />}
        onClick={onNewProject}
        size="medium"
        className={styles.primaryButton}
      >
        New Project
      </Button>

      {/* Upload Document */}
      <Button
        appearance="subtle"
        icon={<ArrowUpload24Regular />}
        onClick={onUploadDocument}
        size="medium"
      >
        Upload Document
      </Button>

      {/* Upload Invoice */}
      <Button
        appearance="subtle"
        icon={<ReceiptMoney24Regular />}
        onClick={onUploadInvoice}
        size="medium"
      >
        Upload Invoice
      </Button>

      {/* Search */}
      <SearchDialog
        trigger={
          <Button
            appearance="subtle"
            icon={<Search24Regular />}
            size="medium"
          >
            Search
          </Button>
        }
        onSearch={(query, scope) => {
          onSearch?.(query, scope);
        }}
      />

      {/* AI Tools */}
      <Button
        appearance="subtle"
        icon={<Sparkle24Regular />}
        onClick={onAITools}
        size="medium"
      >
        AI Tools
      </Button>
    </div>
  );
};
