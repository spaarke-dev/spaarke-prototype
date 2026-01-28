import React, { useState, useCallback } from 'react';
import {
  makeStyles,
  tokens,
  Button,
  Text,
  Title3,
  TabList,
  Tab,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Checkbox,
  Tag,
  TagGroup,
  Spinner,
  ProgressBar,
  Card,
  Divider,
  Badge,
} from '@fluentui/react-components';
import {
  Dismiss24Regular,
  ArrowUpload24Regular,
  Sparkle24Regular,
  Document24Regular,
  Checkmark24Regular,
  Dismiss16Regular,
} from '@fluentui/react-icons';

const useStyles = makeStyles({
  pane: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    margin: `-${tokens.spacingHorizontalM}`,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  tabContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    paddingLeft: tokens.spacingHorizontalL,
    paddingRight: tokens.spacingHorizontalM,
  },
  tabList: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: tokens.spacingHorizontalL,
    paddingTop: tokens.spacingVerticalM,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`,
    borderTop: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  footerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  footerRight: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
  },
  dropZone: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalL}`,
    border: `2px dashed ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground3,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    gap: tokens.spacingVerticalM,
    ':hover': {
      borderColor: tokens.colorBrandStroke1,
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  dropZoneActive: {
    borderColor: tokens.colorBrandStroke1,
    backgroundColor: tokens.colorBrandBackground2,
  },
  dropZoneIcon: {
    color: tokens.colorNeutralForeground3,
  },
  dropZoneText: {
    textAlign: 'center',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fileList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  fileItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  fileInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    flex: 1,
    minWidth: 0,
  },
  fileName: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  fileSize: {
    color: tokens.colorNeutralForeground3,
    flexShrink: 0,
  },
  removeButton: {
    minWidth: 'auto',
    padding: tokens.spacingHorizontalXS,
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingVerticalS,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
  },
  checkboxContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
  },
  // AI Summary styles
  summaryHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingVerticalM,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
  },
  summaryFileName: {
    flex: 1,
    fontWeight: tokens.fontWeightSemibold,
  },
  progressSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  resultCard: {
    padding: tokens.spacingVerticalM,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke1}`,
  },
  entityGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    marginBottom: tokens.spacingVerticalM,
  },
  entityType: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  entityValue: {
    color: tokens.colorNeutralForeground2,
    paddingLeft: tokens.spacingHorizontalM,
  },
  entityContext: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
    paddingLeft: tokens.spacingHorizontalM,
  },
  hiddenInput: {
    display: 'none',
  },
});

interface FileUploadPaneProps {
  onClose: () => void;
  onComplete: () => void;
}

interface SelectedFile {
  id: string;
  name: string;
  size: number;
}

interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
  context?: string;
}

type TabValue = 'upload' | 'summary';

/**
 * FileUploadPane - Fluent UI v9 compliant side pane for file upload and AI summary
 */
export const FileUploadPane: React.FC<FileUploadPaneProps> = ({ onClose, onComplete }) => {
  const styles = useStyles();
  const [selectedTab, setSelectedTab] = useState<TabValue>('upload');
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [runAiSummary, setRunAiSummary] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [extractedEntities, setExtractedEntities] = useState<ExtractedEntity[]>([]);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newFiles: SelectedFile[] = Array.from(files).map((file, index) => ({
      id: `${Date.now()}-${index}`,
      name: file.name,
      size: file.size,
    }));

    setSelectedFiles((prev) => [...prev, ...newFiles].slice(0, 10)); // Max 10 files
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleRemoveFile = (fileId: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setUploadProgress(i);
    }

    setIsUploading(false);

    if (runAiSummary) {
      setSelectedTab('summary');
      setIsAnalyzing(true);

      // Simulate AI analysis
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Mock extracted entities
      setExtractedEntities([
        { type: 'Parties', value: 'MONTE ROSA THERAPEUTICS, INC.', confidence: 1.0, context: 'Applicant MONTE ROSA THERAPEUTICS, INC.' },
        { type: 'Parties', value: 'NURIX THERAPEUTICS INC.', confidence: 1.0, context: 'WO 2022/235698 A1 (NURIX THERAPEUTICS INC [US])' },
        { type: 'Parties', value: 'WEGRZYN/AK ERIC', confidence: 1.0, context: 'WO 2022/235698 A1 (NURIX THERAPEUTICS INC [US]); WEGRZYN/AK ERIC [US]' },
        { type: 'Parties', value: 'PHILLIPS ANDREW J.', confidence: 1.0, context: 'A US 2022/313827 A1 (PHILLIPS ANDREW J [US]) ET AL' },
        { type: 'Dates', value: '24 July 2024', confidence: 1.0, context: 'International filing date (day/month/year) 24 July 2024 (24-07-2024)' },
        { type: 'Dates', value: '25 July 2023', confidence: 1.0, context: '(Earliest) Priority Date (day/month/year) 25 July 2023 (25-07-2023)' },
        { type: 'Dates', value: '10 November 2022', confidence: 1.0, context: '10 November 2022 (2022-11-10) abstract page 1 examples tables claims' },
      ]);

      setIsAnalyzing(false);
      setAnalysisComplete(true);
    } else {
      onComplete();
    }
  };

  const handleComplete = () => {
    onComplete();
  };

  const canUpload = selectedFiles.length > 0 && !isUploading;

  return (
    <div className={styles.pane}>
      {/* Tabs with Close Button */}
      <div className={styles.tabContainer}>
        <TabList
          selectedValue={selectedTab}
          onTabSelect={(_, data) => setSelectedTab(data.value as TabValue)}
          className={styles.tabList}
        >
          <Tab
            value="upload"
            icon={<ArrowUpload24Regular />}
          >
            Upload Files
          </Tab>
          <Tab
            value="summary"
            icon={<Sparkle24Regular />}
            disabled={selectedFiles.length === 0}
          >
            AI Summary
          </Tab>
        </TabList>
        <Button
          appearance="subtle"
          icon={<Dismiss24Regular />}
          onClick={onClose}
          aria-label="Close"
        />
      </div>

      {/* Content */}
      <div className={styles.content}>
        {selectedTab === 'upload' && (
          <>
            {/* Info Banner */}
            <MessageBar intent="info">
              <MessageBarBody>
                <MessageBarTitle>File limits</MessageBarTitle>
                Select up to 10 files (max 10MB each, total 100MB)
              </MessageBarBody>
            </MessageBar>

            {/* Drop Zone */}
            <div
              className={`${styles.dropZone} ${isDragOver ? styles.dropZoneActive : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <ArrowUpload24Regular className={styles.dropZoneIcon} />
              <div className={styles.dropZoneText}>
                <Text weight="semibold">Drop files here or click to browse</Text>
                <br />
                <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                  Supported formats: PDF, DOC, DOCX, XLS, XLSX, TXT, EML
                </Text>
              </div>
              <Button appearance="primary">Choose Files</Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className={styles.hiddenInput}
                onChange={(e) => handleFileSelect(e.target.files)}
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.eml"
              />
            </div>

            {/* Selected Files */}
            {selectedFiles.length > 0 && (
              <div className={styles.section}>
                <div className={styles.sectionHeader}>
                  <Text weight="semibold">Selected Files ({selectedFiles.length})</Text>
                </div>
                <div className={styles.fileList}>
                  {selectedFiles.map((file) => (
                    <div key={file.id} className={styles.fileItem}>
                      <div className={styles.fileInfo}>
                        <Document24Regular />
                        <Text className={styles.fileName} title={file.name}>
                          {file.name}
                        </Text>
                        <Text size={200} className={styles.fileSize}>
                          ({formatFileSize(file.size)})
                        </Text>
                      </div>
                      <Button
                        appearance="subtle"
                        icon={<Dismiss16Regular />}
                        className={styles.removeButton}
                        onClick={() => handleRemoveFile(file.id)}
                        aria-label={`Remove ${file.name}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Summary Option */}
            <div className={styles.checkboxRow}>
              <Checkbox
                checked={runAiSummary}
                onChange={(_, data) => setRunAiSummary(data.checked === true)}
              />
              <div className={styles.checkboxContent}>
                <Text weight="semibold">Run AI Summary after upload</Text>
                <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                  AI will analyze uploaded files and extract summaries, keywords, and entities
                </Text>
              </div>
            </div>

            {/* Upload Progress */}
            {isUploading && (
              <div className={styles.progressSection}>
                <Text>Uploading files...</Text>
                <ProgressBar value={uploadProgress / 100} />
                <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                  {uploadProgress}% complete
                </Text>
              </div>
            )}
          </>
        )}

        {selectedTab === 'summary' && (
          <>
            {/* Background notice */}
            <MessageBar intent="info">
              <MessageBarBody>
                You can close anytime - summaries will complete in the background
              </MessageBarBody>
            </MessageBar>

            {/* File being analyzed */}
            {selectedFiles.length > 0 && (
              <div className={styles.summaryHeader}>
                <Document24Regular />
                <Text className={styles.summaryFileName}>
                  {selectedFiles[0].name}
                </Text>
                {isAnalyzing && <Spinner size="tiny" label="Analyzing..." />}
                {analysisComplete && (
                  <Badge appearance="filled" color="success" icon={<Checkmark24Regular />}>
                    Complete
                  </Badge>
                )}
              </div>
            )}

            {/* Analysis Progress */}
            {isAnalyzing && (
              <div className={styles.progressSection}>
                <ProgressBar />
                <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                  Extracting entities and generating summary...
                </Text>
              </div>
            )}

            {/* Results */}
            {analysisComplete && extractedEntities.length > 0 && (
              <div className={styles.section}>
                <Text weight="semibold">Extracted Entities</Text>
                <Card className={styles.resultCard}>
                  {['Parties', 'Dates'].map((entityType) => {
                    const entities = extractedEntities.filter((e) => e.type === entityType);
                    if (entities.length === 0) return null;
                    return (
                      <div key={entityType} className={styles.entityGroup}>
                        <Text className={styles.entityType}>{entityType}</Text>
                        {entities.map((entity, idx) => (
                          <div key={idx}>
                            <Text className={styles.entityValue}>{entity.value}</Text>
                            {entity.context && (
                              <Text className={styles.entityContext}>{entity.context}</Text>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </Card>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <div className={styles.footerLeft}>
          <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
            v3.9.0 • Built 2025-12-10
          </Text>
        </div>
        <div className={styles.footerRight}>
          {selectedTab === 'upload' && (
            <>
              <Button
                appearance="primary"
                disabled={!canUpload}
                onClick={handleUpload}
              >
                {isUploading ? 'Uploading...' : 'Upload & Create Document'}
              </Button>
              <Button appearance="secondary" onClick={onClose}>
                Cancel
              </Button>
            </>
          )}
          {selectedTab === 'summary' && (
            <>
              {analysisComplete && (
                <Button appearance="primary" onClick={handleComplete}>
                  Done
                </Button>
              )}
              <Button appearance="secondary" onClick={onClose}>
                {analysisComplete ? 'Close' : 'Cancel'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
