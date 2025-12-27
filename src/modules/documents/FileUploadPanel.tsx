import { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Button,
  TabList,
  Tab,
  Checkbox,
  Badge,
} from '@fluentui/react-components';
import {
  Dismiss20Regular,
  Maximize20Regular,
  Document20Regular,
  Dismiss16Regular,
} from '@fluentui/react-icons';

interface FileUploadPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const useStyles = makeStyles({
  panel: {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '450px',
    height: '100vh',
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow16,
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingHorizontalM,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  headerTitle: {
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase400,
  },
  headerActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
  },
  tabContainer: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    paddingLeft: tokens.spacingHorizontalM,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: tokens.spacingHorizontalM,
  },
  uploadInfo: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    marginBottom: tokens.spacingVerticalL,
  },
  selectFilesSection: {
    marginBottom: tokens.spacingVerticalL,
  },
  selectFilesLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    marginBottom: tokens.spacingVerticalS,
  },
  requiredAsterisk: {
    color: tokens.colorPaletteRedForeground1,
  },
  chooseFilesRow: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
    marginBottom: tokens.spacingVerticalM,
  },
  chooseFilesButton: {
    border: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  filesSelected: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  selectedFilesSection: {
    marginBottom: tokens.spacingVerticalL,
  },
  selectedFilesHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  fileItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  fileInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flex: 1,
  },
  fileIcon: {
    color: tokens.colorBrandForeground1,
  },
  fileName: {
    flex: 1,
  },
  fileNameText: {
    color: tokens.colorBrandForeground1,
  },
  fileSize: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    marginLeft: tokens.spacingHorizontalXS,
  },
  removeButton: {
    minWidth: 'auto',
  },
  aiSummaryCheckbox: {
    marginTop: tokens.spacingVerticalM,
  },
  aiSummaryLabel: {
    display: 'flex',
    flexDirection: 'column',
  },
  aiSummaryDescription: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: tokens.spacingHorizontalM,
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  version: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase100,
  },
  footerActions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
  },
  primaryButton: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
  },
  // AI Summary tab styles
  summaryContent: {
    padding: tokens.spacingHorizontalM,
  },
  summaryFileHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalM,
  },
  summaryFileName: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flex: 1,
  },
  completeBadge: {
    backgroundColor: tokens.colorPaletteGreenBackground2,
    color: tokens.colorPaletteGreenForeground1,
  },
  tldrSection: {
    marginBottom: tokens.spacingVerticalL,
  },
  tldrHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  tldrContent: {
    fontSize: tokens.fontSizeBase200,
    lineHeight: '1.6',
  },
  tldrItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalXS,
  },
  bullet: {
    color: tokens.colorBrandForeground1,
    marginTop: '2px',
  },
  keywordsSection: {
    marginBottom: tokens.spacingVerticalL,
  },
  keywordsHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  keywordBadge: {
    marginRight: tokens.spacingHorizontalXS,
    marginBottom: tokens.spacingVerticalXS,
  },
  summarySection: {
    marginBottom: tokens.spacingVerticalL,
  },
  summaryHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  extractedSection: {
    marginBottom: tokens.spacingVerticalL,
  },
  extractedHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalS,
  },
  extractedItem: {
    marginBottom: tokens.spacingVerticalS,
  },
  extractedLabel: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
  },
  extractedValue: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
});

interface SelectedFile {
  id: string;
  name: string;
  size: string;
}

export function FileUploadPanel({ isOpen, onClose }: FileUploadPanelProps) {
  const styles = useStyles();
  const [selectedTab, setSelectedTab] = useState('upload');
  const [runAiSummary, setRunAiSummary] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([
    { id: '1', name: '093277-1353777 Allowed Claims as of 03 November 2023.docx', size: '35.4 KB' },
    { id: '2', name: '093277-1353777 Pending Claims as of 03 July 2023.docx', size: '37.1 KB' },
    { id: '3', name: 'Test WORD Document 4.docx', size: '17.4 KB' },
  ]);

  const removeFile = (fileId: string) => {
    setSelectedFiles(selectedFiles.filter(f => f.id !== fileId));
  };

  if (!isOpen) return null;

  const renderUploadTab = () => (
    <div className={styles.content}>
      <Text className={styles.uploadInfo}>
        Select up to 10 files (max 10MB each, total 100MB)
      </Text>

      <div className={styles.selectFilesSection}>
        <div className={styles.selectFilesLabel}>
          <Text>Select Files</Text>
          <Text className={styles.requiredAsterisk}>*</Text>
        </div>
        <div className={styles.chooseFilesRow}>
          <Button className={styles.chooseFilesButton} appearance="outline">
            Choose Files
          </Button>
          <Text className={styles.filesSelected}>{selectedFiles.length} files selected</Text>
        </div>
      </div>

      <div className={styles.selectedFilesSection}>
        <Text className={styles.selectedFilesHeader}>Selected Files ({selectedFiles.length})</Text>
        {selectedFiles.map((file) => (
          <div key={file.id} className={styles.fileItem}>
            <div className={styles.fileInfo}>
              <Document20Regular className={styles.fileIcon} />
              <div className={styles.fileName}>
                <Text className={styles.fileNameText}>{file.name}</Text>
                <Text className={styles.fileSize}>({file.size})</Text>
              </div>
            </div>
            <Button
              className={styles.removeButton}
              appearance="subtle"
              icon={<Dismiss16Regular />}
              onClick={() => removeFile(file.id)}
            />
          </div>
        ))}
      </div>

      <div className={styles.aiSummaryCheckbox}>
        <Checkbox
          checked={runAiSummary}
          onChange={(_, data) => setRunAiSummary(data.checked as boolean)}
          label={
            <div className={styles.aiSummaryLabel}>
              <Text>Run AI Summary after upload</Text>
              <Text className={styles.aiSummaryDescription}>
                AI will analyze uploaded files and extract summaries, keywords, and entities
              </Text>
            </div>
          }
        />
      </div>
    </div>
  );

  const renderAiSummaryTab = () => (
    <div className={styles.content}>
      <div className={styles.summaryFileHeader}>
        <div className={styles.summaryFileName}>
          <Document20Regular className={styles.fileIcon} />
          <Text weight="semibold">093277-1353777 Allowed Claims as of 03 November 2023.D...</Text>
        </div>
        <Badge className={styles.completeBadge}>Complete</Badge>
      </div>

      <div className={styles.tldrSection}>
        <Text className={styles.tldrHeader}>TL;DR</Text>
        <div className={styles.tldrContent}>
          <div className={styles.tldrItem}>
            <Text className={styles.bullet}>•</Text>
            <Text>The device features a spool that can rotate to wind or unwind a tension member.</Text>
          </div>
          <div className={styles.tldrItem}>
            <Text className={styles.bullet}>•</Text>
            <Text>A biasing component ensures the spool remains engaged with the knob during operation.</Text>
          </div>
          <div className={styles.tldrItem}>
            <Text className={styles.bullet}>•</Text>
            <Text>Key claims include: 1) The spool's axial movement is controlled by tension in the tension member; 2) The design includes a coil spring for biasing; 3) The spool and knob core have interlocking teeth for enhanced engagement.</Text>
          </div>
        </div>
      </div>

      <div className={styles.keywordsSection}>
        <Text className={styles.keywordsHeader}>Keywords</Text>
        <div>
          <Badge className={styles.keywordBadge} appearance="outline">reel-based closure device</Badge>
          <Badge className={styles.keywordBadge} appearance="outline">spool</Badge>
          <Badge className={styles.keywordBadge} appearance="outline">tension member</Badge>
          <Badge className={styles.keywordBadge} appearance="outline">biasing component</Badge>
          <Badge className={styles.keywordBadge} appearance="outline">coil spring</Badge>
          <Badge className={styles.keywordBadge} appearance="outline">knob</Badge>
          <Badge className={styles.keywordBadge} appearance="outline">Kilpatrick Townsend</Badge>
        </div>
      </div>

      <div className={styles.summarySection}>
        <Text className={styles.summaryHeader}>Summary</Text>
        <Text size={200}>
          The document outlines the specifications and claims related to a reel-based closure device
          designed for tightening articles. It details the components, functionality, and methods of
          operation of the device, including the interaction between the spool, knob, and biasing
          component.
        </Text>
      </div>

      <div className={styles.extractedSection}>
        <Text className={styles.extractedHeader}>Extracted Details</Text>
        <div className={styles.extractedItem}>
          <Text className={styles.extractedLabel}>Document Type:</Text>
          <Text> proposal</Text>
        </div>
        <div className={styles.extractedItem}>
          <Text className={styles.extractedLabel}>Organizations</Text>
          <div className={styles.extractedValue}>
            <Badge appearance="outline">Kilpatrick Townsend</Badge>
          </div>
        </div>
        <div className={styles.extractedItem}>
          <Text className={styles.extractedLabel}>Amounts</Text>
          <div className={styles.extractedValue}>
            <Badge appearance="outline">77773321</Badge>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <Text className={styles.headerTitle}>File Upload</Text>
        <div className={styles.headerActions}>
          <Button appearance="subtle" icon={<Maximize20Regular />} />
          <Button appearance="subtle" icon={<Dismiss20Regular />} onClick={onClose} />
        </div>
      </div>

      <div className={styles.tabContainer}>
        <TabList
          selectedValue={selectedTab}
          onTabSelect={(_e, data) => setSelectedTab(data.value as string)}
        >
          <Tab value="upload">Upload Files</Tab>
          <Tab value="summary">AI Summary</Tab>
        </TabList>
      </div>

      {selectedTab === 'upload' ? renderUploadTab() : renderAiSummaryTab()}

      <div className={styles.footer}>
        <Text className={styles.version}>v3.9.0 • Built 2025-12-10</Text>
        <div className={styles.footerActions}>
          {selectedTab === 'upload' ? (
            <>
              <Button className={styles.primaryButton} appearance="primary">
                Upload & Create Documents
              </Button>
              <Button appearance="outline" onClick={onClose}>Cancel</Button>
            </>
          ) : (
            <>
              <Button appearance="outline" disabled>Upload Complete</Button>
              <Button appearance="outline" onClick={onClose}>Close</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
