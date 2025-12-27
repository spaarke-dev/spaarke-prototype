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
  },
  stepIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    marginBottom: tokens.spacingVerticalM,
  },
  stepNumber: {
    width: '24px',
    height: '24px',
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
    width: '40px',
    height: '2px',
    backgroundColor: tokens.colorNeutralStroke1,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  progressSection: {
    marginBottom: tokens.spacingVerticalM,
  },
  summary: {
    backgroundColor: tokens.colorNeutralBackground2,
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: tokens.spacingVerticalXS,
  },
  summaryLabel: {
    color: tokens.colorNeutralForeground2,
  },
});

interface FormData {
  name: string;
  email: string;
  description: string;
  priority: string;
}

/**
 * Multi-Step Dialog Variant A
 *
 * Demonstrates a 3-step wizard dialog pattern with:
 * - Step indicator
 * - Progress bar
 * - Back/Next navigation
 * - Form state management
 * - Summary review before save
 */
export function MultiStepDialogVariantA() {
  const styles = useStyles();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    description: '',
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
    // Handle save logic
    console.log('Saving:', formData);
    setIsOpen(false);
    setStep(1);
    setFormData({ name: '', email: '', description: '', priority: 'Medium' });
  };

  const handleCancel = () => {
    setIsOpen(false);
    setStep(1);
  };

  const getStepClass = (stepNum: number) => {
    if (stepNum < step) return styles.stepCompleted;
    if (stepNum === step) return styles.stepActive;
    return styles.stepInactive;
  };

  const renderStepIndicator = () => (
    <div className={styles.stepIndicator}>
      {[1, 2, 3].map((stepNum, index) => (
        <>
          <div
            key={stepNum}
            className={`${styles.stepNumber} ${getStepClass(stepNum)}`}
          >
            {stepNum < step ? '✓' : stepNum}
          </div>
          {index < 2 && <div className={styles.stepConnector} />}
        </>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className={styles.dialogContent}>
      <Text weight="semibold">Step 1: Basic Information</Text>
      <div className={styles.fieldGroup}>
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter name"
        />
      </div>
      <div className={styles.fieldGroup}>
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="Enter email"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className={styles.dialogContent}>
      <Text weight="semibold">Step 2: Details</Text>
      <div className={styles.fieldGroup}>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter description"
          rows={4}
        />
      </div>
      <div className={styles.fieldGroup}>
        <Label htmlFor="priority">Priority</Label>
        <Input
          id="priority"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
          placeholder="High, Medium, Low"
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className={styles.dialogContent}>
      <Text weight="semibold">Step 3: Review & Confirm</Text>
      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Name:</Text>
          <Text>{formData.name || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Email:</Text>
          <Text>{formData.email || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Description:</Text>
          <Text>{formData.description || '(not provided)'}</Text>
        </div>
        <div className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>Priority:</Text>
          <Text>{formData.priority}</Text>
        </div>
      </div>
      <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>
        Please review the information above before saving.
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

  return (
    <div className={styles.container}>
      <Text size={400}>Multi-Step Dialog Pattern</Text>
      <Text size={200} style={{ color: tokens.colorNeutralForeground2 }}>
        Click the button below to open a 3-step wizard dialog
      </Text>

      <Dialog open={isOpen} onOpenChange={(_, data) => setIsOpen(data.open)}>
        <DialogTrigger disableButtonEnhancement>
          <Button appearance="primary" onClick={() => setIsOpen(true)}>
            Open Multi-Step Dialog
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
              Create New Item
            </DialogTitle>

            <DialogContent>
              <div className={styles.progressSection}>
                {renderStepIndicator()}
                <ProgressBar value={(step / totalSteps) * 100} max={100} />
                <Text size={100} style={{ color: tokens.colorNeutralForeground2 }}>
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
                <Button appearance="primary" onClick={handleNext}>
                  Next
                </Button>
              ) : (
                <Button appearance="primary" onClick={handleSave}>
                  Save
                </Button>
              )}
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </div>
  );
}
