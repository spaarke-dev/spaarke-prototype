import { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
  Card,
  CardHeader,
  Button,
  Badge,
  Dropdown,
  Option,
  Divider,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from '@fluentui/react-components';
import {
  BeakerRegular,
  Warning20Regular,
} from '@fluentui/react-icons';
import { experiments } from './registry';
import type { ExperimentDefinition, ExperimentVariant, SandboxSize } from './contracts';
import { SANDBOX_SIZES } from './contracts';

const useStyles = makeStyles({
  page: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  header: {
    padding: tokens.spacingHorizontalL,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorPaletteYellowBackground1,
  },
  headerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalM,
  },
  headerIcon: {
    fontSize: '24px',
    color: tokens.colorPaletteYellowForeground2,
  },
  headerTitle: {
    display: 'flex',
    flexDirection: 'column',
  },
  warningBanner: {
    marginTop: tokens.spacingVerticalM,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    display: 'flex',
  },
  sidebar: {
    width: '350px',
    borderRight: `1px solid ${tokens.colorNeutralStroke1}`,
    overflow: 'auto',
    padding: tokens.spacingHorizontalM,
  },
  sidebarHeader: {
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalM,
  },
  experimentCard: {
    marginBottom: tokens.spacingVerticalM,
    cursor: 'pointer',
  },
  experimentCardSelected: {
    marginBottom: tokens.spacingVerticalM,
    cursor: 'pointer',
    border: `2px solid ${tokens.colorBrandStroke1}`,
  },
  experimentMeta: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    marginTop: tokens.spacingVerticalXS,
  },
  mainArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  controls: {
    padding: tokens.spacingHorizontalM,
    borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalL,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  controlGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  controlLabel: {
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase200,
  },
  sandboxContainer: {
    flex: 1,
    overflow: 'auto',
    padding: tokens.spacingHorizontalL,
    display: 'flex',
    justifyContent: 'center',
  },
  sandbox: {
    border: `2px dashed ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    overflow: 'auto',
    position: 'relative',
  },
  sandboxLabel: {
    position: 'absolute',
    top: '-12px',
    left: '12px',
    backgroundColor: tokens.colorNeutralBackground2,
    padding: `0 ${tokens.spacingHorizontalS}`,
    fontSize: tokens.fontSizeBase100,
    color: tokens.colorNeutralForeground2,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: tokens.colorNeutralForeground2,
    gap: tokens.spacingVerticalM,
  },
  emptyIcon: {
    fontSize: '48px',
    opacity: 0.5,
  },
  noExperiments: {
    padding: tokens.spacingHorizontalXL,
    textAlign: 'center',
    color: tokens.colorNeutralForeground2,
  },
  statusBadge: {
    textTransform: 'capitalize',
  },
  typeBadge: {
    textTransform: 'capitalize',
  },
  experimentDescription: {
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    marginTop: tokens.spacingVerticalXS,
  },
  experimentNotes: {
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase100,
    fontStyle: 'italic',
    marginTop: tokens.spacingVerticalXS,
  },
});

function getStatusColor(status: string): 'informative' | 'success' | 'warning' | 'subtle' {
  switch (status) {
    case 'Draft':
      return 'informative';
    case 'Review':
      return 'warning';
    case 'Approved':
      return 'success';
    case 'Archived':
      return 'subtle';
    default:
      return 'informative';
  }
}

function getTypeColor(type: string): 'brand' | 'informative' {
  return type === 'Page' ? 'brand' : 'informative';
}

export function ExperimentsHubPage() {
  const styles = useStyles();
  const [selectedExperiment, setSelectedExperiment] = useState<ExperimentDefinition | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ExperimentVariant | null>(null);
  const [sandboxSize, setSandboxSize] = useState<SandboxSize>('full');

  const handleExperimentSelect = (experiment: ExperimentDefinition) => {
    setSelectedExperiment(experiment);
    setSelectedVariant(experiment.variants[0] || null);
  };

  const handleVariantChange = (variantId: string) => {
    if (selectedExperiment) {
      const variant = selectedExperiment.variants.find(v => v.id === variantId);
      setSelectedVariant(variant || null);
    }
  };

  const sandboxStyle = {
    width: SANDBOX_SIZES[sandboxSize].width,
    maxWidth: '100%',
    minHeight: '400px',
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <BeakerRegular className={styles.headerIcon} />
          <div className={styles.headerTitle}>
            <Text size={500} weight="semibold">Experiments Hub</Text>
            <Text size={200}>EXPERIMENTAL — NOT CANONICAL</Text>
          </div>
        </div>
        <MessageBar intent="warning" className={styles.warningBanner}>
          <MessageBarBody>
            <MessageBarTitle>Experimental Features</MessageBarTitle>
            These experiments are works-in-progress and not part of the canonical prototype.
            Do not use for production reference without approval.
          </MessageBarBody>
        </MessageBar>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Sidebar - Experiment List */}
        <div className={styles.sidebar}>
          <Text className={styles.sidebarHeader}>Experiments ({experiments.length})</Text>

          {experiments.length === 0 ? (
            <div className={styles.noExperiments}>
              <Text>No experiments registered.</Text>
              <br />
              <Text size={200}>
                Create an experiment under /projects/ and register it in registry.ts
              </Text>
            </div>
          ) : (
            experiments.map((experiment) => (
              <Card
                key={experiment.id}
                className={
                  selectedExperiment?.id === experiment.id
                    ? styles.experimentCardSelected
                    : styles.experimentCard
                }
                onClick={() => handleExperimentSelect(experiment)}
              >
                <CardHeader
                  header={<Text weight="semibold">{experiment.name}</Text>}
                  description={
                    <>
                      <Text className={styles.experimentDescription}>
                        {experiment.description}
                      </Text>
                      <div className={styles.experimentMeta}>
                        <Badge
                          className={styles.statusBadge}
                          color={getStatusColor(experiment.status)}
                          appearance="filled"
                        >
                          {experiment.status}
                        </Badge>
                        <Badge
                          className={styles.typeBadge}
                          color={getTypeColor(experiment.type)}
                          appearance="outline"
                        >
                          {experiment.type}
                        </Badge>
                        <Text size={100}>{experiment.created}</Text>
                      </div>
                      {experiment.notes && (
                        <Text className={styles.experimentNotes}>{experiment.notes}</Text>
                      )}
                    </>
                  }
                />
              </Card>
            ))
          )}
        </div>

        {/* Main Area */}
        <div className={styles.mainArea}>
          {selectedExperiment ? (
            <>
              {/* Controls */}
              <div className={styles.controls}>
                <div className={styles.controlGroup}>
                  <Text className={styles.controlLabel}>Variant:</Text>
                  <Dropdown
                    value={selectedVariant?.name || ''}
                    selectedOptions={selectedVariant ? [selectedVariant.id] : []}
                    onOptionSelect={(_, data) => handleVariantChange(data.optionValue as string)}
                  >
                    {selectedExperiment.variants.map((variant) => (
                      <Option key={variant.id} value={variant.id}>
                        {variant.name}
                      </Option>
                    ))}
                  </Dropdown>
                </div>

                <Divider vertical style={{ height: '24px' }} />

                <div className={styles.controlGroup}>
                  <Text className={styles.controlLabel}>Container:</Text>
                  <Dropdown
                    value={SANDBOX_SIZES[sandboxSize].label}
                    selectedOptions={[sandboxSize]}
                    onOptionSelect={(_, data) => setSandboxSize(data.optionValue as SandboxSize)}
                  >
                    {Object.entries(SANDBOX_SIZES).map(([key, { label }]) => (
                      <Option key={key} value={key}>
                        {label}
                      </Option>
                    ))}
                  </Dropdown>
                </div>

                <div style={{ marginLeft: 'auto' }}>
                  <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>
                    {selectedExperiment.variants.length} variant(s) available
                  </Text>
                </div>
              </div>

              {/* Sandbox */}
              <div className={styles.sandboxContainer}>
                <div className={styles.sandbox} style={sandboxStyle}>
                  <span className={styles.sandboxLabel}>
                    {selectedVariant?.name || 'No variant selected'}
                  </span>
                  {selectedVariant ? (
                    <selectedVariant.Component />
                  ) : (
                    <div className={styles.emptyState}>
                      <Warning20Regular className={styles.emptyIcon} />
                      <Text>No variant selected</Text>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className={styles.emptyState}>
              <BeakerRegular className={styles.emptyIcon} />
              <Text size={400}>Select an experiment from the sidebar</Text>
              <Text size={200}>
                Or create a new experiment under /projects/
              </Text>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
