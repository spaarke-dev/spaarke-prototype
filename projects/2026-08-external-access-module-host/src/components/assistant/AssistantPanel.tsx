import * as React from "react";
import {
  makeStyles,
  tokens,
  mergeClasses,
  Text,
  Title2,
  Button,
  Textarea,
  Badge,
  Spinner,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import {
  SendRegular,
  SparkleRegular,
  DocumentRegular,
  DocumentAddRegular,
  LockClosedRegular,
} from "@fluentui/react-icons";
// SprkModal presets — reading a cited policy is a PreviewModal; the NDA action
// chip launches the shared WizardModal via IntakeWizard (ADR-050, §11).
import { PreviewModal } from "@spaarke/ui-components/PreviewModal";
import { IntakeWizard } from "../frontdoor/IntakeWizard";
import { answerFor, SUGGESTED_PROMPTS, type AssistantAnswer } from "../../assistantData";
import { policyById, POLICY_STATUS_LABEL, type Policy } from "../../policyData";
import type { ServiceRequest } from "../../frontDoorData";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, minHeight: "560px" },
  heading: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  subtle: { color: tokens.colorNeutralForeground3 },
  transcript: {
    flex: 1,
    minHeight: "320px",
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalM,
    borderWidth: tokens.strokeWidthThin,
    borderStyle: "solid",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1,
    overflowY: "auto",
  },
  row: { display: "flex" },
  rowUser: { justifyContent: "flex-end" },
  rowAssistant: { justifyContent: "flex-start" },
  bubble: {
    maxWidth: "80%",
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    borderRadius: tokens.borderRadiusLarge,
  },
  bubbleUser: { backgroundColor: tokens.colorBrandBackground2, color: tokens.colorNeutralForeground1 },
  bubbleAssistant: { backgroundColor: tokens.colorNeutralBackground3 },
  chips: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalM,
    flex: 1,
    textAlign: "center",
    color: tokens.colorNeutralForeground3,
  },
  promptChips: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap", justifyContent: "center" },
  composer: { display: "flex", alignItems: "flex-end", gap: tokens.spacingHorizontalS },
  input: { flex: 1, minWidth: 0 },
  sparkle: { fontSize: "40px", color: tokens.colorBrandForeground1 },
});

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
  answer?: AssistantAnswer;
  isError?: boolean;
}

let msgSeq = 0;
const nextId = () => `m${msgSeq++}`;

export interface AssistantPanelProps {
  /** Requester Contact GUID for the NDA-request chip (surface-launch spine). */
  requesterContactId: string;
  /** Append a request submitted from the assistant's NDA chip. */
  onSubmitted: (req: ServiceRequest) => void;
  /** Induce an error answer (ux-brief §4 error state). */
  induceError?: boolean;
  /** Renders the denied state (entitlement-honest §4). */
  unentitled?: boolean;
  /** Induce the low-confidence pre-fill path in the launched intake wizard. */
  induceLowConfidence?: boolean;
}

/**
 * Q&A Assistant (FR-26).
 *
 * APPROXIMATION (the ONE §11-sanctioned exception, reported): a lightweight
 * Fluent v9 chat surface stands in for the real shared `SprkChat`. `SprkChat`
 * needs a live session-create round-trip + SSE streaming (`useSseStream`) + a
 * large subcomponent graph, which is disproportionate for a throwaway
 * visual-gate prototype (the task explicitly permits this substitution). The UX
 * that matters for the gate is faithful: grounded answer + a citation chip to a
 * real `sprk_policy` (opened in the shared `PreviewModal`) + a "Submit NDA
 * request" chip that launches the shared intake `WizardModal`.
 */
export const AssistantPanel: React.FC<AssistantPanelProps> = ({
  requesterContactId,
  onSubmitted,
  induceError = false,
  unentitled = false,
  induceLowConfidence = false,
}) => {
  const s = useStyles();
  const [messages, setMessages] = React.useState<ChatMsg[]>([]);
  const [draft, setDraft] = React.useState("");
  const [thinking, setThinking] = React.useState(false);
  const [citedPolicy, setCitedPolicy] = React.useState<Policy | null>(null);
  const [wizardOpen, setWizardOpen] = React.useState(false);
  const transcriptRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = transcriptRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, thinking]);

  const ask = React.useCallback(
    (question: string) => {
      const q = question.trim();
      if (!q || thinking) return;
      setMessages((prev) => [...prev, { id: nextId(), role: "user", text: q }]);
      setDraft("");
      setThinking(true);
      window.setTimeout(() => {
        if (induceError) {
          setMessages((prev) => [
            ...prev,
            {
              id: nextId(),
              role: "assistant",
              text: "I couldn't reach the knowledge service just now. Please try again.",
              isError: true,
            },
          ]);
        } else {
          const answer = answerFor(q);
          setMessages((prev) => [
            ...prev,
            { id: nextId(), role: "assistant", text: answer.text, answer },
          ]);
        }
        setThinking(false);
      }, 900);
    },
    [thinking, induceError],
  );

  if (unentitled) {
    return (
      <div className={s.root}>
        <MessageBar intent="warning" icon={<LockClosedRegular />}>
          <MessageBarBody>
            <MessageBarTitle>You don&apos;t have access to the assistant</MessageBarTitle>
            Your account isn&apos;t entitled to this module. An administrator can grant access.
          </MessageBarBody>
        </MessageBar>
      </div>
    );
  }

  return (
    <div className={s.root}>
      <div className={s.heading}>
        <Title2>Ask Legal</Title2>
        <Text className={s.subtle}>
          Grounded answers from your organization&apos;s policies — and a fast path to file a
          request.
        </Text>
        <Badge appearance="tint" color="informative" icon={<SparkleRegular />}>
          AI assistant — instant, non-authoritative
        </Badge>
        <Text size={200} className={s.subtle}>
          For an official answer you can rely on, use Review Policy Question in the Policy
          Library — that&apos;s answered by a person on the legal team.
        </Text>
      </div>

      <div className={s.transcript} ref={transcriptRef} role="log" aria-label="Assistant conversation">
        {messages.length === 0 && !thinking && (
          <div className={s.emptyState}>
            <SparkleRegular className={s.sparkle} aria-hidden="true" />
            <Text weight="semibold">How can I help?</Text>
            <Text size={200}>Ask a question, or start with one of these:</Text>
            <div className={s.promptChips}>
              {SUGGESTED_PROMPTS.map((p) => (
                <Button key={p} size="small" appearance="outline" onClick={() => ask(p)}>
                  {p}
                </Button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={mergeClasses(s.row, m.role === "user" ? s.rowUser : s.rowAssistant)}
          >
            <div
              className={mergeClasses(
                s.bubble,
                m.role === "user" ? s.bubbleUser : s.bubbleAssistant,
              )}
            >
              {m.isError ? (
                <MessageBar intent="error">
                  <MessageBarBody>{m.text}</MessageBarBody>
                </MessageBar>
              ) : (
                <Text>{m.text}</Text>
              )}

              {m.answer && (m.answer.citationPolicyId || m.answer.action) && (
                <div className={s.chips}>
                  {m.answer.citationPolicyId && (
                    <Button
                      size="small"
                      appearance="subtle"
                      icon={<DocumentRegular />}
                      onClick={() => {
                        const p = policyById(m.answer!.citationPolicyId!);
                        if (p) setCitedPolicy(p);
                      }}
                    >
                      {policyById(m.answer.citationPolicyId)?.sprk_name ?? "Source policy"}
                    </Button>
                  )}
                  {m.answer.action === "submit-nda" && (
                    <Button
                      size="small"
                      appearance="primary"
                      icon={<DocumentAddRegular />}
                      onClick={() => setWizardOpen(true)}
                    >
                      {m.answer.actionLabel ?? "Submit NDA request"}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className={mergeClasses(s.row, s.rowAssistant)}>
            <div className={mergeClasses(s.bubble, s.bubbleAssistant)}>
              <Spinner size="tiny" label="Thinking…" />
            </div>
          </div>
        )}
      </div>

      <div className={s.composer}>
        <Textarea
          className={s.input}
          value={draft}
          placeholder="Ask about policies, NDAs, sharing documents…"
          aria-label="Ask the assistant"
          resize="vertical"
          onChange={(_, d) => setDraft(d.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(draft);
            }
          }}
        />
        <Button
          appearance="primary"
          icon={<SendRegular />}
          aria-label="Send"
          disabled={draft.trim().length === 0 || thinking}
          onClick={() => ask(draft)}
        />
      </div>

      {/* Citation chip → read the cited policy in the shared PreviewModal. */}
      <PreviewModal
        open={citedPolicy !== null}
        onClose={() => setCitedPolicy(null)}
        title={citedPolicy?.sprk_name ?? "Policy"}
        metadata={
          citedPolicy
            ? [
                { label: "Category", value: citedPolicy.sprk_category },
                { label: "Owner", value: citedPolicy.sprk_owner },
                { label: "Version", value: citedPolicy.sprk_version },
                { label: "Status", value: POLICY_STATUS_LABEL[citedPolicy.sprk_status] },
              ]
            : []
        }
      >
        <Text>{citedPolicy?.sprk_body}</Text>
      </PreviewModal>

      {/* Action chip → launch the shared intake WizardModal (surface-launch spine). */}
      <IntakeWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        requesterContactId={requesterContactId}
        onSubmitted={onSubmitted}
        induceLowConfidence={induceLowConfidence}
      />
    </div>
  );
};
