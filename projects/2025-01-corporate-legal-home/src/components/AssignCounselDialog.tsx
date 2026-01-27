import React, { useState } from 'react';
import {
  makeStyles,
  tokens,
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
  Dropdown,
  Option,
  Textarea,
  ProgressBar,
  Text,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  dialogSurface: {
    maxWidth: '600px',
    minWidth: '500px',
  },
  dialogContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  stepIndicator: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalM,
  },
  stepNumber: {
    width: '32px',
    height: '32px',
    borderRadius: tokens.borderRadiusCircular,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  stepActive: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
  },
  stepInactive: {
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground3,
  },
  stepCompleted: {
    backgroundColor: tokens.colorPaletteGreenBackground2,
    color: tokens.colorPaletteGreenForeground1,
  },
  stepConnector: {
    width: '50px',
    height: '2px',
    backgroundColor: tokens.colorNeutralStroke2,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  summary: {
    backgroundColor: tokens.colorNeutralBackground3,
    padding: tokens.spacingVerticalL,
    borderRadius: tokens.borderRadiusMedium,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalXS} 0`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    ':last-child': {
      borderBottom: 'none',
    },
  },
  summaryLabel: {
    color: tokens.colorNeutralForeground3,
    fontWeight: tokens.fontWeightSemibold,
  },
  summaryValue: {
    color: tokens.colorNeutralForeground1,
  },
});

interface AssignCounselDialogProps {
  trigger: React.ReactElement;
  onAssign?: (data: CounselAssignment) => void;
}

interface CounselAssignment {
  matterName: string;
  practiceArea: string;
  lawFirm: string;
  budget: string;
  description: string;
}

/**
 * AssignCounselDialog - Multi-step wizard for assigning matters to outside counsel
 * Based on Multi-Step Dialog pattern experiment
 */
export const AssignCounselDialog: React.FC<AssignCounselDialogProps> = ({
  trigger,
  onAssign,
}) => {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // Form data
  const [matterName, setMatterName] = useState('');
  const [practiceArea, setPracticeArea] = useState('');
  const [lawFirm, setLawFirm] = useState('');
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    onAssign?.({
      matterName,
      practiceArea,
      lawFirm,
      budget,
      description,
    });
    handleClose();
  };

  const handleClose = () => {
    setOpen(false);
    // Reset form after close animation
    setTimeout(() => {
      setCurrentStep(1);
      setMatterName('');
      setPracticeArea('');
      setLawFirm('');
      setBudget('');
      setDescription('');
    }, 300);
  };

  const getStepClass = (step: number) => {
    if (step === currentStep) return styles.stepActive;
    if (step < currentStep) return styles.stepCompleted;
    return styles.stepInactive;
  };

  const isStep1Valid = matterName && practiceArea;
  const isStep2Valid = lawFirm && budget;

  return (
    <Dialog open={open} onOpenChange={(_, data) => setOpen(data.open)}>
      <DialogTrigger disableButtonEnhancement>
        {trigger}
      </DialogTrigger>

      <DialogSurface className={styles.dialogSurface}>
        <DialogBody>
          <DialogTitle
            action={
              <Button
                appearance="subtle"
                aria-label="close"
                icon={<Dismiss24Regular />}
                onClick={handleClose}
              />
            }
          >
            Assign to Outside Counsel
          </DialogTitle>

          <DialogContent className={styles.dialogContent}>
            {/* Progress Bar */}
            <div>
              <Text size={200} style={{ color: tokens.colorNeutralForeground3, marginBottom: tokens.spacingVerticalXS }}>
                Step {currentStep} of {totalSteps}
              </Text>
              <ProgressBar value={progress / 100} />
            </div>

            {/* Step Indicator */}
            <div className={styles.stepIndicator}>
              <div className={`${styles.stepNumber} ${getStepClass(1)}`}>
                1
              </div>
              <div className={currentStep > 1 ? styles.stepConnector : styles.stepConnector} />
              <div className={`${styles.stepNumber} ${getStepClass(2)}`}>
                2
              </div>
              <div className={currentStep > 2 ? styles.stepConnector : styles.stepConnector} />
              <div className={`${styles.stepNumber} ${getStepClass(3)}`}>
                3
              </div>
            </div>

            {/* Step Content */}
            {currentStep === 1 && (
              <div>
                <Text size={400} weight="semibold" style={{ marginBottom: tokens.spacingVerticalM }}>
                  Matter Information
                </Text>

                <div className={styles.fieldGroup}>
                  <Label required htmlFor="matterName">Matter Name</Label>
                  <Input
                    id="matterName"
                    value={matterName}
                    onChange={(_, data) => setMatterName(data.value)}
                    placeholder="e.g., Employment Discrimination Case"
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <Label required htmlFor="practiceArea">Practice Area</Label>
                  <Dropdown
                    id="practiceArea"
                    value={practiceArea}
                    onOptionSelect={(_, data) => setPracticeArea(data.optionValue as string)}
                    placeholder="Select practice area"
                  >
                    <Option value="Litigation">Litigation</Option>
                    <Option value="IP">IP</Option>
                    <Option value="Corporate">Corporate</Option>
                    <Option value="Employment">Employment</Option>
                    <Option value="Regulatory">Regulatory</Option>
                    <Option value="Real Estate">Real Estate</Option>
                    <Option value="Privacy">Privacy</Option>
                    <Option value="Antitrust">Antitrust</Option>
                  </Dropdown>
                </div>

                <div className={styles.fieldGroup}>
                  <Label htmlFor="description">Matter Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(_, data) => setDescription(data.value)}
                    placeholder="Brief description of the matter..."
                    rows={3}
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <Text size={400} weight="semibold" style={{ marginBottom: tokens.spacingVerticalM }}>
                  Counsel Selection
                </Text>

                <div className={styles.fieldGroup}>
                  <Label required htmlFor="lawFirm">Law Firm</Label>
                  <Dropdown
                    id="lawFirm"
                    value={lawFirm}
                    onOptionSelect={(_, data) => setLawFirm(data.optionValue as string)}
                    placeholder="Select from approved vendor list"
                  >
                    <Option value="Smith & Co LLP">Smith & Co LLP</Option>
                    <Option value="Jones LLP">Jones LLP</Option>
                    <Option value="Williams Law">Williams Law</Option>
                    <Option value="Davis Legal">Davis Legal</Option>
                    <Option value="Thompson Partners">Thompson Partners</Option>
                    <Option value="Chen & Associates">Chen & Associates</Option>
                  </Dropdown>
                </div>

                <div className={styles.fieldGroup}>
                  <Label required htmlFor="budget">Estimated Budget</Label>
                  <Input
                    id="budget"
                    value={budget}
                    onChange={(_, data) => setBudget(data.value)}
                    placeholder="$50,000"
                    type="text"
                  />
                </div>

                <div style={{ padding: tokens.spacingVerticalM, backgroundColor: tokens.colorNeutralBackground3, borderRadius: tokens.borderRadiusMedium }}>
                  <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                    <strong>Next steps:</strong> Upon assignment, a Teams channel will be created, and the firm will receive an invitation email with matter details and access to the collaboration workspace.
                  </Text>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div>
                <Text size={400} weight="semibold" style={{ marginBottom: tokens.spacingVerticalM }}>
                  Review & Confirm
                </Text>

                <div className={styles.summary}>
                  <div className={styles.summaryRow}>
                    <Text className={styles.summaryLabel}>Matter Name:</Text>
                    <Text className={styles.summaryValue}>{matterName}</Text>
                  </div>
                  <div className={styles.summaryRow}>
                    <Text className={styles.summaryLabel}>Practice Area:</Text>
                    <Text className={styles.summaryValue}>{practiceArea}</Text>
                  </div>
                  <div className={styles.summaryRow}>
                    <Text className={styles.summaryLabel}>Law Firm:</Text>
                    <Text className={styles.summaryValue}>{lawFirm}</Text>
                  </div>
                  <div className={styles.summaryRow}>
                    <Text className={styles.summaryLabel}>Budget:</Text>
                    <Text className={styles.summaryValue}>{budget}</Text>
                  </div>
                  {description && (
                    <div className={styles.summaryRow}>
                      <Text className={styles.summaryLabel}>Description:</Text>
                      <Text className={styles.summaryValue}>{description}</Text>
                    </div>
                  )}
                </div>

                <div style={{ padding: tokens.spacingVerticalM, backgroundColor: tokens.colorPaletteBlueBorder2, borderRadius: tokens.borderRadiusMedium }}>
                  <Text size={300} weight="semibold" style={{ color: tokens.colorBrandForeground1, display: 'block', marginBottom: tokens.spacingVerticalXS }}>
                    What happens next?
                  </Text>
                  <Text size={200} style={{ color: tokens.colorBrandForeground1 }}>
                    • Matter record created in Dataverse<br />
                    • Teams collaboration channel provisioned<br />
                    • SharePoint document library created<br />
                    • Invitation email sent to firm contact<br />
                    • Budget tracking enabled
                  </Text>
                </div>
              </div>
            )}
          </DialogContent>

          <DialogActions>
            <Button appearance="secondary" onClick={handleClose}>
              Cancel
            </Button>
            {currentStep > 1 && (
              <Button appearance="secondary" onClick={handleBack}>
                Back
              </Button>
            )}
            {currentStep < totalSteps ? (
              <Button
                appearance="primary"
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && !isStep1Valid) ||
                  (currentStep === 2 && !isStep2Valid)
                }
              >
                Next
              </Button>
            ) : (
              <Button appearance="primary" onClick={handleSubmit}>
                Assign Counsel
              </Button>
            )}
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};
