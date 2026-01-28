import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
  Button,
  Text,
  Title3,
  Card,
  CardHeader,
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  TableCellLayout,
  Checkbox,
  Badge,
} from '@fluentui/react-components';
import {
  Add24Regular,
  Document24Regular,
  ArrowSync24Regular,
} from '@fluentui/react-icons';
import { FileUploadPane } from './components/FileUploadPane';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingVerticalL,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  headerActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
  },
  content: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  mainArea: {
    flex: 1,
    padding: tokens.spacingVerticalL,
    overflow: 'auto',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalM,
  },
  tableCard: {
    backgroundColor: tokens.colorNeutralBackground1,
  },
  tableContainer: {
    overflow: 'auto',
  },
  statusBadge: {
    minWidth: '60px',
  },
  documentLink: {
    color: tokens.colorBrandForeground1,
    textDecoration: 'none',
    cursor: 'pointer',
    ':hover': {
      textDecoration: 'underline',
    },
  },
  paneContainer: {
    width: '480px',
    borderLeft: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
    display: 'flex',
    flexDirection: 'column',
  },
});

// Mock document data
const mockDocuments = [
  { id: '1', status: 'Active', name: 'MRT.P0046WO01_WO2025024521-ISR-20250130-5101.pdf', versionTag: '1.0', createdOn: '1/9/2026 10:23 AM' },
  { id: '2', status: 'Active', name: 'MRT.P0046WO01_WO2025024521-SRSTR-20250130-5104.pdf', versionTag: '1.0', createdOn: '1/8/2026 9:18 AM' },
  { id: '3', status: 'Active', name: 'MRT.P0046WO01_WO2025024521-WOSA-20250130-5102.pdf', versionTag: '1.0', createdOn: '1/8/2026 9:15 AM' },
  { id: '4', status: 'Active', name: 'MRT.P0043WO01_Email.eml', versionTag: '1.0', createdOn: '1/8/2026 9:04 AM' },
  { id: '5', status: 'Active', name: 'A MRT.P0046WO01_US2024039292-IASR.pdf', versionTag: '1.0', createdOn: '1/7/2026 11:23 PM' },
  { id: '6', status: 'Active', name: 'MRT.P0046WO01_WO2025024521-ISR-20250130-5101.pdf', versionTag: '1.0', createdOn: '1/7/2026 11:10 PM' },
];

/**
 * Universal Quick Create v3 - Fluent UI v9 Compliant
 * Demonstrates the quick create flow for Document records with file upload and AI summary
 */
export const UniversalQuickCreate: React.FC = () => {
  const styles = useStyles();
  const [isPaneOpen, setIsPaneOpen] = useState(false);

  const handleQuickCreate = () => {
    setIsPaneOpen(true);
  };

  const handlePaneClose = () => {
    setIsPaneOpen(false);
  };

  const handleUploadComplete = () => {
    setIsPaneOpen(false);
    // In real app, would refresh the document list
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerTitle}>
            <Document24Regular />
            <Title3>345345345345</Title3>
            <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>- Saved</Text>
          </div>
          <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
            Matter &middot; Matter
          </Text>
        </div>
        <div className={styles.headerActions}>
          <Badge appearance="outline" color="success">Active</Badge>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Main Area - Documents Grid */}
        <div className={styles.mainArea}>
          <div className={styles.sectionTitle}>
            <Title3>DOCUMENTS</Title3>
            <div className={styles.headerActions}>
              <Button
                appearance="primary"
                icon={<Add24Regular />}
                onClick={handleQuickCreate}
              >
                Quick Create: Document
              </Button>
              <Button
                appearance="subtle"
                icon={<ArrowSync24Regular />}
              >
                Refresh
              </Button>
            </div>
          </div>

          <Card className={styles.tableCard}>
            <div className={styles.tableContainer}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell style={{ width: '40px' }}>
                      <Checkbox />
                    </TableHeaderCell>
                    <TableHeaderCell style={{ width: '100px' }}>Status</TableHeaderCell>
                    <TableHeaderCell>Document Name</TableHeaderCell>
                    <TableHeaderCell style={{ width: '100px' }}>Version Tag</TableHeaderCell>
                    <TableHeaderCell style={{ width: '180px' }}>Created On</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockDocuments.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <Checkbox />
                      </TableCell>
                      <TableCell>
                        <TableCellLayout>
                          <Badge
                            appearance="filled"
                            color="success"
                            className={styles.statusBadge}
                          >
                            {doc.status}
                          </Badge>
                        </TableCellLayout>
                      </TableCell>
                      <TableCell>
                        <TableCellLayout>
                          <Text className={styles.documentLink}>{doc.name}</Text>
                        </TableCellLayout>
                      </TableCell>
                      <TableCell>
                        <TableCellLayout>
                          <Text>{doc.versionTag}</Text>
                        </TableCellLayout>
                      </TableCell>
                      <TableCell>
                        <TableCellLayout>
                          <Text>{doc.createdOn}</Text>
                        </TableCellLayout>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <CardHeader
              header={<Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>Rows: {mockDocuments.length}</Text>}
            />
          </Card>
        </div>

        {/* Side Pane */}
        {isPaneOpen && (
          <div className={styles.paneContainer}>
            <FileUploadPane
              onClose={handlePaneClose}
              onComplete={handleUploadComplete}
            />
          </div>
        )}
      </div>
    </div>
  );
};
