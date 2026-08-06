import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Input,
  Textarea,
  Field,
  MessageBar,
  MessageBarBody,
} from "@fluentui/react-components";
import { PersonRegular } from "@fluentui/react-icons";
// SprkModal preset — a single-step submission is a FormModal (ADR-050).
import { FormModal } from "@spaarke/ui-components/FormModal";

const useStyles = makeStyles({
  intro: { color: tokens.colorNeutralForeground3 },
});

export interface PolicyQuestionModalProps {
  open: boolean;
  onClose: () => void;
  /** Called with the submitted subject + question text. */
  onSubmit: (subject: string, question: string) => void;
}

/**
 * Review Policy Question (FR-25 refined). A user submits a policy QUESTION and
 * receives an OFFICIAL HUMAN answer from the law department (contrast with the
 * AI "Ask Legal" surface, FR-26). Single-step submission → shared `FormModal`.
 * The UI copy makes the human-answer expectation explicit.
 */
export const PolicyQuestionModal: React.FC<PolicyQuestionModalProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const s = useStyles();
  const [subject, setSubject] = React.useState("");
  const [question, setQuestion] = React.useState("");

  const reset = () => {
    setSubject("");
    setQuestion("");
  };
  const handleClose = () => {
    reset();
    onClose();
  };
  const handleSubmit = () => {
    onSubmit(subject.trim(), question.trim());
    reset();
    onClose();
  };

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      title="Review Policy Question"
      submitLabel="Send to the law department"
      submitDisabled={question.trim().length === 0}
    >
      <MessageBar intent="info" icon={<PersonRegular />}>
        <MessageBarBody>
          You&apos;ll get an <strong>official answer from the law department</strong> — a person,
          not an AI. Responses are tracked under My requests and emailed to you. For an
          instant (non-authoritative) AI answer, use Ask Legal instead.
        </MessageBarBody>
      </MessageBar>
      <Text className={s.intro}>
        Describe your policy question. Legal will review and respond officially.
      </Text>
      <Field label="Subject">
        <Input
          value={subject}
          placeholder="e.g. Sharing documents with an external advisor"
          onChange={(_, d) => setSubject(d.value)}
        />
      </Field>
      <Field label="Your policy question" required>
        <Textarea
          value={question}
          rows={4}
          placeholder="e.g. Can I share our pricing deck with an outside advisor who hasn't signed an NDA yet?"
          onChange={(_, d) => setQuestion(d.value)}
        />
      </Field>
    </FormModal>
  );
};
