import { useState } from 'react';
import {
  makeStyles,
  tokens,
  Text,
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
  Textarea,
  ProgressBar,
  Dropdown,
  Option,
} from '@fluentui/react-components';
import { Dismiss24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingHorizontalL,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '300px',
    gap: tokens.spacingVerticalL,
  },
  dialogContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    minWidth: '400px',
  },
  stepIndicator: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalM,
  },
  stepNumber: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  },
  stepActive: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
  },
  stepInactive: {
    backgroundColor: tokens.colorNeutralBackground3,
    color: tokens.colorNeutralForeground2,
  },
  stepCompleted: {
    backgroundColor: tokens.colorPaletteGreenBackground2,
    color: tokens.colorPaletteGreenForeground1,
  },
  stepConnector: {
    width: '50px',
    height: '2px',
    backgroundColor: tokens.colorNeutralStroke1,
  },
  stepConnectorComplete: {
    width: '50px',
    height: '2px',
    backgroundColor: tokens.colorPaletteGreenBackground2,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  progressSection: {
    marginBottom: tokens.spacingVerticalM,
  },
  stepTitle: {
    marginBottom: tokens.spacingVerticalS,
  },
  summary: {
    backgroundColor: tokens.colorNeutralBackground2,
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: `${tokens.spacingVerticalXS} 0`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  summaryLabel: {
    color: tokens.colorNeutralForeground2,
    fontWeight: tokens.fontWeightSemibold,
  },
  required: {
    color: tokens.colorPaletteRedForeground1,
  },
});

interface FormData {
  matterName: string;
  clientName: string;
  matterType: string;
  description: string;
  assignedTo: string;
  priority: string;
}

/**
 * Variant A: Linear Wizard with Step Indicator
 *
 * Features:
 * - Numbered step circles showing progress
 * - Linear back/next navigation
 * - Progress bar visualization
 * - Summary review step before save
 */
export function VariantA() {
  const styles = useStyles();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    matterName: '',
    clientName: '',
    matterType: 'Litigation',
    description: '',
    assignedTo: '',
    priority: 'Medium',
  });

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSave = () => {
    console.log('Creating matter:', formData);
    alert('Matter created successfully! (Demo)');
    setIsOpen(false);
    resetForm();
  };

  const handleCancel = () => {
    setIsOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setStep(1);
    setFormData({
      matterName: '',
      clientName: '',
      matterType: 'Litigation',
      description: '',
      assignedTo: '',
      priority: 'Medium',
    });
  };

  const getStepClass = (stepNum: number) => {
    if (stepNum < step) return styles.stepCompleted;
    if (stepNum === step) return styles.stepActive;
    return styles.stepInactive;
  };

  const getConnectorClass = (afterStep: number) => {
    return afterStep < step ? styles.stepConnectorComplete : styles.stepConnector;
  };

  const renderStepIndicator = () => (
    <div className={styles.stepIndicator}>
      <div className={`${styles.stepNumber} ${getStepClass(1)}`}>
        {step > 1 ? '✓' : '1'}
      </div>
      <div className={getConnectorClass(1)} />
      <div className={`${styles.stepNumber} ${getStepClass(2)}`}>
        {step > 2 ? '✓' : '2'}
      </div>
      <div className={getConnectorClass(2)} />
      <div className={`${styles.stepNumber} ${getStepClass(3)}`}>
        {step > 3 ? '✓' : '3'}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className={styles.dialogContent}>
      <Text weight="semibold" size={400} className={styles.stepTitle}>
        Step 1: Basic Information
      </Text>
      <div className={styles.fieldGroup}>
        <Label htmlFor="matterName">
          Matter Name <span className={styles.required}>*</span>
        </Label>
        <Input
          id="matterName"
          value={formData.matterName}
          onChange={(e) => setFormData({ ...formData, matterName: e.target.value })}
          placeholder="Enter matter name"
        />
      </div>
      <div className={styles.fieldGroup}>
        <Label htmlFor="clientName">
          Client Name <span className={styles.required}>*</span>
        </Label>
        <Input
          id="clientName"
          value={formData.clientName}
          onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
          placeholder="Enter client name"
        />
      </div>
      <div className={styles.fieldGroup}>
        <Label htmlFor="matterType">Matter Type</Label>
        <Dropdown
          id="matterType"
          value={formData.matterType}
          selectedOptions={[formData.matterType]}
          onOptionSelect={(_, data) =>
            setFormData({ ...formData, matterType: data.optionValue as string })
          }
        >
          <Option value="Litigation">Litigation</Option>
          <Option value="Corporate">Corporate</Option>
          <Option value="IP">Intellectual Property</Option>
          <Option value="Real Estate">Real Estate</Option>
          <Option value="Employment">Employment</Option>
        </Dropdown>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className={styles.dialogContent}>
      <Text weight="semibold" size={400} className={styles.stepTitle}>
        Step 2: Details
      </Text>
      <div className={styles.fieldGroup}>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter matter description"
          rows={4}
        />
      </div>
      <div className={styles.fieldGroup}>
        <Label htmlFor="assignedTo">Assigned To</Label>
        <Input
          id="assignedTo"
          value={formData.assignedTo}
          onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
          placeholder="Enter assignee name"
        />
      </div>
      <div className={styles.fieldGroup}>
        <Label htmlFor="priority">Priority</Label>
        <Dropdown
          id="priority"
          value={formData.priority}
          selectedOptions={[formData.priority]}
          onOptionSelect={(_, data) =>
            setFormData({ ...formData, priority: data.optionValue as string })
          }
        >
          <Option value="High">High</Option>
          <Option value="Medium">Medium</Option>
          <Option value="Low">Low</Option>
        </Dropdown>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className={styles.dialogContent}>
      <Text weight="semibold" size={400} className={styles.stepTitle}>
        Step 3: Review & Confirm
      </Text>
      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Matter Name</Text>
          <Text>{formData.matterName || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Client</Text>
          <Text>{formData.clientName || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Type</Text>
          <Text>{formData.matterType}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Description</Text>
          <Text>{formData.description || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Assigned To</Text>
          <Text>{formData.assignedTo || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow} style={{ borderBottom: 'none' }}>
          <Text className={styles.summaryLabel}>Priority</Text>
          <Text>{formData.priority}</Text>
        </div>
      </div>
      <Text size={200} style={{ color: tokens.colorNeutralForeground2, marginTop: tokens.spacingVerticalS }}>
        Please review the information above. Click "Create Matter" to confirm, or use Back to make changes.
      </Text>
    </div>
  );

  const renderCurrentStep = () => {
    switch (step) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return null;
    }
  };

  const canProceed = () => {
    if (step === 1) {
      return formData.matterName.trim() !== '' && formData.clientName.trim() !== '';
    }
    return true;
  };

  return (
    <div className={styles.container}>
      <Text size={500} weight="semibold">Multi-Step Dialog Pattern</Text>
      <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
        Variant A: Linear Wizard with Step Indicator
      </Text>
      <Text size={200} style={{ color: tokens.colorNeutralForeground3, textAlign: 'center', maxWidth: '400px' }}>
        This pattern demonstrates a 3-step wizard for creating a new Matter.
        It includes progress indication, back/next navigation, and a summary review step.
      </Text>

      <Dialog open={isOpen} onOpenChange={(_, data) => setIsOpen(data.open)}>
        <DialogTrigger disableButtonEnhancement>
          <Button appearance="primary" size="large" onClick={() => setIsOpen(true)}>
            Create New Matter
          </Button>
        </DialogTrigger>

        <DialogSurface>
          <DialogBody>
            <DialogTitle
              action={
                <DialogTrigger action="close">
                  <Button
                    appearance="subtle"
                    icon={<Dismiss24Regular />}
                    onClick={handleCancel}
                  />
                </DialogTrigger>
              }
            >
              Create New Matter
            </DialogTitle>

            <DialogContent>
              <div className={styles.progressSection}>
                {renderStepIndicator()}
                <ProgressBar value={(step / totalSteps) * 100} max={100} />
                <Text size={100} style={{ color: tokens.colorNeutralForeground2, marginTop: tokens.spacingVerticalXS }}>
                  Step {step} of {totalSteps}
                </Text>
              </div>

              {renderCurrentStep()}
            </DialogContent>

            <DialogActions>
              <Button appearance="secondary" onClick={handleCancel}>
                Cancel
              </Button>
              {step > 1 && (
                <Button appearance="secondary" onClick={handleBack}>
                  Back
                </Button>
              )}
              {step < totalSteps ? (
                <Button appearance="primary" onClick={handleNext} disabled={!canProceed()}>
                  Next
                </Button>
              ) : (
                <Button appearance="primary" onClick={handleSave}>
                  Create Matter
                </Button>
              )}
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </div>
  );
}
