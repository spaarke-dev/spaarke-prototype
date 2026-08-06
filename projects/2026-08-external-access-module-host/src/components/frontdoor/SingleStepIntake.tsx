import * as React from "react";
import { makeStyles, tokens, Text, Input, Textarea, Field } from "@fluentui/react-components";
// SprkModal preset — a single-step intake is a FormModal, NOT a WizardModal (ADR-050).
import { FormModal } from "@spaarke/ui-components/FormModal";
import {
  REQUEST_TYPE,
  REQUEST_TYPE_LABEL,
  makeNewRequest,
  type ServiceRequest,
} from "../../frontDoorData";

const useStyles = makeStyles({
  intro: { color: tokens.colorNeutralForeground3 },
});

export interface SingleStepIntakeProps {
  open: boolean;
  onClose: () => void;
  requesterContactId: string;
  onSubmitted: (req: ServiceRequest) => void;
}

/**
 * Single-step request type (ux-brief §3: "single-step types use FormModal").
 * A P&P acknowledgement needs only a title + note, so it renders as a one-shot
 * `FormModal` rather than the multi-step `WizardModal`. Same seed, same submit
 * path — different preset for a different shape of work.
 */
export const SingleStepIntake: React.FC<SingleStepIntakeProps> = ({
  open,
  onClose,
  requesterContactId,
  onSubmitted,
}) => {
  const s = useStyles();
  const [title, setTitle] = React.useState("");
  const [note, setNote] = React.useState("");

  const reset = () => {
    setTitle("");
    setNote("");
  };
  const handleClose = () => {
    reset();
    onClose();
  };
  const handleSubmit = () => {
    onSubmitted(
      makeNewRequest({
        requester: requesterContactId,
        type: REQUEST_TYPE.PolicyProcedures,
        title: title.trim() || `${REQUEST_TYPE_LABEL[REQUEST_TYPE.PolicyProcedures]} request`,
      }),
    );
    reset();
    onClose();
  };

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title="Policy & Procedures — quick request"
      submitLabel="Submit"
      submitDisabled={title.trim().length === 0}
    >
      <Text className={s.intro}>
        A single-step request — no wizard. Give it a title and any context, then
        submit.
      </Text>
      <Field label="Request title" required>
        <Input
          value={title}
          placeholder="e.g. Travel &amp; expense policy exception"
          onChange={(_, d) => setTitle(d.value)}
        />
      </Field>
      <Field label="Note">
        <Textarea
          value={note}
          rows={3}
          placeholder="Optional context for the legal team."
          onChange={(_, d) => setNote(d.value)}
        />
      </Field>
    </FormModal>
  );
};
