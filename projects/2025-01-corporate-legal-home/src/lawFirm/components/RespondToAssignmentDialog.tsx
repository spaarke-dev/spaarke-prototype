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
  Label,
  Dropdown,
  Option,
  Checkbox,
  Text,
} from '@fluentui/react-components';
import { Dismiss24Regular, Checkmark20Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  dialogSurface: {
    maxWidth: '700px',
  },
  dialogContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    minHeight: '400px',
  },
  stepIndicators: {
    display: 'flex',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalM,
    paddingBottom: tokens.spacingVerticalL,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  step: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  stepNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: tokens.borderRadiusCircular,
    border: `2px solid ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground3,
    fontWeight: tokens.fontWeightSemibold,
  },
  stepActive: {
    backgroundColor: tokens.colorBrandBackground,
    borderColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
  },
  stepCompleted: {
    backgroundColor: tokens.colorPaletteGreenBackground2,
    borderColor: tokens.colorPaletteGreenBorder2,
    color: tokens.colorPaletteGreenForeground2,
  },
  stepLabel: {
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground2,
  },
  formSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  teamMemberRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr 1fr',
    gap: tokens.spacingHorizontalM,
    alignItems: 'end',
  },
  checklistItem: {
    display: 'flex',
    alignItems: 'center',
    padding: tokens.spacingVerticalS,
    gap: tokens.spacingHorizontalM,
  },
  summary: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalL,
    backgroundColor: tokens.colorNeutralBackground3,
    borderRadius: tokens.borderRadiusMedium,
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingBottom: tokens.spacingVerticalS,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  summaryLabel: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  },
  summaryValue: {
    color: tokens.colorNeutralForeground1,
  },
});

interface RespondToAssignmentDialogProps {
  trigger: React.ReactElement;
  assignmentSubject: string;
  clientName: string;
  onSubmit?: (data: any) => void;
}

/**
 * RespondToAssignmentDialog - Multi-step dialog for responding to new matter assignments
 * Following ADR-021 Fluent UI v9 patterns
 *
 * Steps:
 * 1. Team Assignment (timekeepers with rates)
 * 2. Budget & Billing Guidelines
 * 3. Onboarding Checklist
 */
export const RespondToAssignmentDialog: React.FC<RespondToAssignmentDialogProps> = ({
  trigger,
  assignmentSubject,
  clientName,
  onSubmit,
}) => {
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Team Assignment
  const [leadAttorney, setLeadAttorney] = useState('John Smith');
  const [leadRate, setLeadRate] = useState('950');
  const [associate, setAssociate] = useState('Jennifer Lee');
  const [associateRate, setAssociateRate] = useState('550');
  const [paralegal, setParalegal] = useState('Maria Garcia');
  const [paralegalRate, setParalegalRate] = useState('275');

  // Step 2: Budget & Guidelines
  const [budgetEstimate, setBudgetEstimate] = useState('');
  const [billingGuidelines, setBillingGuidelines] = useState('');

  // Step 3: Onboarding Checklist
  const [conflictCheck, setConflictCheck] = useState(false);
  const [engagementLetter, setEngagementLetter] = useState(false);
  const [clientIntake, setClientIntake] = useState(false);
  const [matterSetup, setMatterSetup] = useState(false);

  const totalSteps = 3;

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
    const data = {
      team: {
        leadAttorney,
        leadRate,
        associate,
        associateRate,
        paralegal,
        paralegalRate,
      },
      budget: {
        estimate: budgetEstimate,
        guidelines: billingGuidelines,
      },
      onboarding: {
        conflictCheck,
        engagementLetter,
        clientIntake,
        matterSetup,
      },
    };
    onSubmit?.(data);
    setOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setCurrentStep(1);
    setBudgetEstimate('');
    setBillingGuidelines('');
    setConflictCheck(false);
    setEngagementLetter(false);
    setClientIntake(false);
    setMatterSetup(false);
  };

  const getStepClass = (step: number) => {
    if (step === currentStep) return styles.stepActive;
    if (step < currentStep) return styles.stepCompleted;
    return '';
  };

  const isStep1Valid = leadAttorney && leadRate;
  const isStep2Valid = budgetEstimate && billingGuidelines;
  const isStep3Valid = conflictCheck && engagementLetter && clientIntake && matterSetup;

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
                aria-label="Close"
                icon={<Dismiss24Regular />}
                onClick={() => setOpen(false)}
              />
            }
          >
            Respond to Assignment: {assignmentSubject}
          </DialogTitle>
          <DialogContent className={styles.dialogContent}>
            {/* Step Indicators */}
            <div className={styles.stepIndicators}>
              <div className={styles.step}>
                <div className={`${styles.stepNumber} ${getStepClass(1)}`}>
                  {currentStep > 1 ? <Checkmark20Regular /> : '1'}
                </div>
                <Text className={styles.stepLabel}>Team</Text>
              </div>
              <div className={styles.step}>
                <div className={`${styles.stepNumber} ${getStepClass(2)}`}>
                  {currentStep > 2 ? <Checkmark20Regular /> : '2'}
                </div>
                <Text className={styles.stepLabel}>Budget</Text>
              </div>
              <div className={styles.step}>
                <div className={`${styles.stepNumber} ${getStepClass(3)}`}>
                  3
                </div>
                <Text className={styles.stepLabel}>Onboarding</Text>
              </div>
            </div>

            {/* Step 1: Team Assignment */}
            {currentStep === 1 && (
              <div className={styles.formSection}>
                <div>
                  <Text size={400} weight="semibold">Assign Team & Billing Rates</Text>
                  <Text size={200}>Select timekeepers and their billing rates for this matter</Text>
                </div>

                <div className={styles.teamMemberRow}>
                  <div>
                    <Label htmlFor="lead-attorney">Lead Attorney/Partner</Label>
                    <Dropdown
                      id="lead-attorney"
                      value={leadAttorney}
                      onOptionSelect={(_, data) => setLeadAttorney(data.optionText || '')}
                    >
                      <Option>John Smith</Option>
                      <Option>Sarah Jones</Option>
                      <Option>Robert Williams</Option>
                    </Dropdown>
                  </div>
                  <div>
                    <Label htmlFor="lead-rate">Hourly Rate</Label>
                    <Input
                      id="lead-rate"
                      value={leadRate}
                      onChange={(_, data) => setLeadRate(data.value)}
                      contentBefore="$"
                      contentAfter="/hr"
                    />
                  </div>
                  <div />
                </div>

                <div className={styles.teamMemberRow}>
                  <div>
                    <Label htmlFor="associate">Associate</Label>
                    <Dropdown
                      id="associate"
                      value={associate}
                      onOptionSelect={(_, data) => setAssociate(data.optionText || '')}
                    >
                      <Option>Jennifer Lee</Option>
                      <Option>Michael Davis</Option>
                      <Option>Emily Thompson</Option>
                    </Dropdown>
                  </div>
                  <div>
                    <Label htmlFor="associate-rate">Hourly Rate</Label>
                    <Input
                      id="associate-rate"
                      value={associateRate}
                      onChange={(_, data) => setAssociateRate(data.value)}
                      contentBefore="$"
                      contentAfter="/hr"
                    />
                  </div>
                  <div />
                </div>

                <div className={styles.teamMemberRow}>
                  <div>
                    <Label htmlFor="paralegal">Paralegal</Label>
                    <Dropdown
                      id="paralegal"
                      value={paralegal}
                      onOptionSelect={(_, data) => setParalegal(data.optionText || '')}
                    >
                      <Option>Maria Garcia</Option>
                      <Option>James Wilson</Option>
                      <Option>Linda Martinez</Option>
                    </Dropdown>
                  </div>
                  <div>
                    <Label htmlFor="paralegal-rate">Hourly Rate</Label>
                    <Input
                      id="paralegal-rate"
                      value={paralegalRate}
                      onChange={(_, data) => setParalegalRate(data.value)}
                      contentBefore="$"
                      contentAfter="/hr"
                    />
                  </div>
                  <div />
                </div>
              </div>
            )}

            {/* Step 2: Budget & Guidelines */}
            {currentStep === 2 && (
              <div className={styles.formSection}>
                <div>
                  <Text size={400} weight="semibold">Budget Estimate & Billing Guidelines</Text>
                  <Text size={200}>Provide budget estimate and select applicable billing guidelines</Text>
                </div>

                <div>
                  <Label htmlFor="budget-estimate">Estimated Budget</Label>
                  <Input
                    id="budget-estimate"
                    value={budgetEstimate}
                    onChange={(_, data) => setBudgetEstimate(data.value)}
                    contentBefore="$"
                    placeholder="e.g., 250000"
                  />
                </div>

                <div>
                  <Label htmlFor="billing-guidelines">Billing Guidelines</Label>
                  <Dropdown
                    id="billing-guidelines"
                    placeholder="Select applicable fee schedule"
                    value={billingGuidelines}
                    onOptionSelect={(_, data) => setBillingGuidelines(data.optionText || '')}
                  >
                    <Option>ACCA Value Challenge Guidelines</Option>
                    <Option>Tyson Foods Outside Counsel Guidelines</Option>
                    <Option>Pfizer Legal Alliance Guidelines</Option>
                    <Option>Standard Hourly Billing</Option>
                    <Option>Alternative Fee Arrangement</Option>
                  </Dropdown>
                </div>

                <div style={{ marginTop: tokens.spacingVerticalL }}>
                  <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                    Selected guidelines will govern billing practices, rate adjustments, and approval workflows for this matter.
                  </Text>
                </div>
              </div>
            )}

            {/* Step 3: Onboarding Checklist */}
            {currentStep === 3 && (
              <div className={styles.formSection}>
                <div>
                  <Text size={400} weight="semibold">Matter Onboarding Checklist</Text>
                  <Text size={200}>Complete required onboarding steps before accepting assignment</Text>
                </div>

                <div className={styles.checklistItem}>
                  <Checkbox
                    checked={conflictCheck}
                    onChange={(_, data) => setConflictCheck(data.checked === true)}
                    label="Conflict Check Completed"
                  />
                </div>

                <div className={styles.checklistItem}>
                  <Checkbox
                    checked={engagementLetter}
                    onChange={(_, data) => setEngagementLetter(data.checked === true)}
                    label="Engagement Letter Sent to Client"
                  />
                </div>

                <div className={styles.checklistItem}>
                  <Checkbox
                    checked={clientIntake}
                    onChange={(_, data) => setClientIntake(data.checked === true)}
                    label="Client Intake Form Completed"
                  />
                </div>

                <div className={styles.checklistItem}>
                  <Checkbox
                    checked={matterSetup}
                    onChange={(_, data) => setMatterSetup(data.checked === true)}
                    label="Matter Setup in Billing System"
                  />
                </div>

                {/* Summary */}
                {isStep3Valid && (
                  <div className={styles.summary}>
                    <Text size={300} weight="semibold">Assignment Summary</Text>
                    <div className={styles.summaryRow}>
                      <Text className={styles.summaryLabel}>Client:</Text>
                      <Text className={styles.summaryValue}>{clientName}</Text>
                    </div>
                    <div className={styles.summaryRow}>
                      <Text className={styles.summaryLabel}>Lead Attorney:</Text>
                      <Text className={styles.summaryValue}>{leadAttorney} (${leadRate}/hr)</Text>
                    </div>
                    <div className={styles.summaryRow}>
                      <Text className={styles.summaryLabel}>Budget Estimate:</Text>
                      <Text className={styles.summaryValue}>${budgetEstimate}</Text>
                    </div>
                    <div className={styles.summaryRow}>
                      <Text className={styles.summaryLabel}>Billing Guidelines:</Text>
                      <Text className={styles.summaryValue}>{billingGuidelines}</Text>
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
          <DialogActions>
            <Button appearance="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            {currentStep > 1 && (
              <Button appearance="secondary" onClick={handleBack}>
                Back
              </Button>
            )}
            {currentStep < totalSteps && (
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
            )}
            {currentStep === totalSteps && (
              <Button
                appearance="primary"
                onClick={handleSubmit}
                disabled={!isStep3Valid}
              >
                Accept Assignment
              </Button>
            )}
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};
