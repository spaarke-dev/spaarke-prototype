import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title2,
  Title3,
  Body1,
  Badge,
  Button,
  Card,
  CardHeader,
  Spinner,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import {
  ArrowLeftRegular,
  DocumentBulletListRegular,
  PersonRegular,
  DismissRegular,
  LockClosedRegular,
} from "@fluentui/react-icons";
import { PolicyQuestionModal } from "./PolicyQuestionModal";
import { LegalResponseCard } from "../frontdoor/LegalResponseCard";
import {
  POLICIES,
  POLICY_STATUS,
  POLICY_STATUS_LABEL,
  type Policy,
} from "../../policyData";
import {
  makeNewRequest,
  REQUEST_TYPE,
  REQUEST_DECISION,
  type ServiceRequest,
} from "../../frontDoorData";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalL,
    flexWrap: "wrap",
  },
  heading: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  subtle: { color: tokens.colorNeutralForeground3 },
  list: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  policyCard: { cursor: "pointer" },
  cardMeta: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
    color: tokens.colorNeutralForeground3,
  },
  stateBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalM,
    minHeight: "200px",
    padding: tokens.spacingVerticalXXL,
    borderWidth: tokens.strokeWidthThin,
    borderStyle: "dashed",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: "center",
  },
  emptyIcon: { fontSize: "40px", color: tokens.colorNeutralForeground3 },
  // Reader
  reader: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  readerHead: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    gap: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalL}`,
    padding: tokens.spacingHorizontalL,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  metaLabel: { color: tokens.colorNeutralForeground3 },
  body: { color: tokens.colorNeutralForeground2, lineHeight: tokens.lineHeightBase400 },
  answeredWrap: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalS },
  answeredHead: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
  },
  questionText: { color: tokens.colorNeutralForeground2 },
  askCaption: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground3,
  },
});

/** A submitted policy question + its canned official human answer (FR-25). */
interface AnsweredQuestion {
  subject: string;
  question: string;
  responseText: string;
  answeredByLegal: string;
}

type StatusBadgeColor = "success" | "warning" | "subtle";
function statusColor(status: number): StatusBadgeColor {
  if (status === POLICY_STATUS.Published) return "success";
  if (status === POLICY_STATUS.Draft) return "warning";
  return "subtle";
}

export type PolicyDataState = "ready" | "loading" | "empty" | "error";

export interface PolicyLibraryProps {
  /** Requester Contact GUID for the "request a policy" path (keeps FR-25 "both"). */
  requesterContactId: string;
  /** Append a P&P request submitted from the library. */
  onSubmitted: (req: ServiceRequest) => void;
  /** Drives loading / empty / error / ready (ux-brief §4 required states). */
  dataState?: PolicyDataState;
  /** Renders the denied state (entitlement-honest §4 "unentitled/denied"). */
  unentitled?: boolean;
  /** Retry callback for the error state. */
  onRetry?: () => void;
  /** Optionally open a specific policy on mount (used by the assistant citation). */
  initialPolicyId?: string;
}

/**
 * Policy & Procedures LIBRARY (FR-25 — the browse/read half). A read list of
 * mock `sprk_policy` records → an in-surface policy reader (NOT a dialog — the
 * same detail-panel pattern MyRequests uses). Keeps the EXISTING P&P request
 * submit path too (the "Request a policy" button opens the shared `FormModal`
 * via SingleStepIntake) so this surface delivers FR-25 "both". Cards + reader
 * compose Fluent v9 primitives; the only dialog is a SprkModal preset.
 */
export const PolicyLibrary: React.FC<PolicyLibraryProps> = ({
  requesterContactId,
  onSubmitted,
  dataState = "ready",
  unentitled = false,
  onRetry,
  initialPolicyId,
}) => {
  const s = useStyles();
  const [selected, setSelected] = React.useState<Policy | null>(
    () => POLICIES.find((p) => p.sprk_policyid === initialPolicyId) ?? null,
  );
  const [requestOpen, setRequestOpen] = React.useState(false);
  const [answered, setAnswered] = React.useState<AnsweredQuestion | null>(null);

  // Submitting a policy question files a PolicyQuestion request (reuses the
  // intake + FR-24 feedback loop) AND surfaces the official HUMAN answer inline
  // so the reviewer sees the returned law-department response immediately.
  const handleQuestionSubmit = React.useCallback(
    (subject: string, question: string) => {
      const title = subject || question.slice(0, 60) || "Policy question";
      onSubmitted(
        makeNewRequest({
          requester: requesterContactId,
          type: REQUEST_TYPE.PolicyQuestion,
          title: `Policy question — ${title}`,
        }),
      );
      setAnswered({
        subject: subject || "Policy question",
        question,
        responseText:
          "Thank you for your question. The law department's official position is that you must " +
          "have an executed NDA in place before sharing any Confidential material externally, and " +
          "the exchange must run through the governed workspace rather than email. We've logged " +
          "this under My requests; reply there if you need clarification.",
        answeredByLegal: "Morgan Chen, Office of the General Counsel",
      });
    },
    [onSubmitted, requesterContactId],
  );

  React.useEffect(() => {
    if (initialPolicyId) {
      const p = POLICIES.find((x) => x.sprk_policyid === initialPolicyId);
      if (p) setSelected(p);
    }
  }, [initialPolicyId]);

  if (unentitled) {
    return (
      <div className={s.root}>
        <MessageBar intent="warning" icon={<LockClosedRegular />}>
          <MessageBarBody>
            <MessageBarTitle>You don&apos;t have access to the policy library</MessageBarTitle>
            Your account isn&apos;t entitled to this module. An administrator can grant access.
          </MessageBarBody>
        </MessageBar>
      </div>
    );
  }

  // ── Reader ────────────────────────────────────────────────────────────────
  if (selected) {
    return (
      <div className={s.reader}>
        <div>
          <Button appearance="subtle" icon={<ArrowLeftRegular />} onClick={() => setSelected(null)}>
            Back to policy library
          </Button>
        </div>
        <div className={s.readerHead}>
          <Title2>{selected.sprk_name}</Title2>
          <Badge appearance="tint" color={statusColor(selected.sprk_status)}>
            {POLICY_STATUS_LABEL[selected.sprk_status]}
          </Badge>
        </div>
        <div className={s.metaGrid}>
          <Text className={s.metaLabel}>Category</Text>
          <Text>{selected.sprk_category}</Text>
          <Text className={s.metaLabel}>Owner</Text>
          <Text>{selected.sprk_owner}</Text>
          <Text className={s.metaLabel}>Version</Text>
          <Text>{selected.sprk_version}</Text>
          <Text className={s.metaLabel}>Effective</Text>
          <Text>{new Date(selected.sprk_effectivedate).toLocaleDateString()}</Text>
          <Text className={s.metaLabel}>Expires</Text>
          <Text>
            {selected.sprk_expirationdate
              ? new Date(selected.sprk_expirationdate).toLocaleDateString()
              : "No expiry"}
          </Text>
        </div>
        <Body1 className={s.body}>{selected.sprk_body}</Body1>
      </div>
    );
  }

  // ── List ──────────────────────────────────────────────────────────────────
  return (
    <div className={s.root}>
      <div className={s.header}>
        <div className={s.heading}>
          <Title2>Policy &amp; Procedures</Title2>
          <Text className={s.subtle}>
            Browse and read the current policies — or ask the law department a policy question.
          </Text>
          <span className={s.askCaption}>
            <PersonRegular aria-hidden="true" />
            <Text size={200}>
              Get an official answer from a person on the legal team — not an AI answer.
            </Text>
          </span>
        </div>
        <Button
          appearance="primary"
          icon={<PersonRegular />}
          onClick={() => setRequestOpen(true)}
        >
          Review Policy Question
        </Button>
      </div>

      {/* Official human answer to a just-submitted policy question (FR-25). */}
      {answered && (
        <div className={s.answeredWrap}>
          <div className={s.answeredHead}>
            <Title3>Your policy question</Title3>
            <Button
              appearance="subtle"
              icon={<DismissRegular />}
              aria-label="Dismiss"
              onClick={() => setAnswered(null)}
            >
              Dismiss
            </Button>
          </div>
          {answered.question && (
            <Text className={s.questionText}>&ldquo;{answered.question}&rdquo;</Text>
          )}
          <LegalResponseCard
            decision={REQUEST_DECISION.Approved}
            responseText={answered.responseText}
            emailed
            answeredByLegal={answered.answeredByLegal}
            heading="Official answer from Legal"
          />
        </div>
      )}

      {dataState === "loading" && (
        <div className={s.stateBox} role="status" aria-live="polite">
          <Spinner label="Loading policies…" />
        </div>
      )}

      {dataState === "error" && (
        <MessageBar intent="error">
          <MessageBarBody>
            <MessageBarTitle>Couldn&apos;t load the policy library</MessageBarTitle>
            The policy service didn&apos;t respond. Please try again.
          </MessageBarBody>
          {onRetry && (
            <Button appearance="transparent" onClick={onRetry}>
              Retry
            </Button>
          )}
        </MessageBar>
      )}

      {dataState === "empty" && (
        <div className={s.stateBox}>
          <DocumentBulletListRegular className={s.emptyIcon} aria-hidden="true" />
          <Title3>No policies published yet</Title3>
          <Text className={s.subtle}>
            When your organization publishes policies, they&apos;ll appear here.
          </Text>
        </div>
      )}

      {dataState === "ready" && (
        <div className={s.list}>
          {POLICIES.map((p) => (
            <Card
              key={p.sprk_policyid}
              className={s.policyCard}
              onClick={() => setSelected(p)}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(p);
                }
              }}
              tabIndex={0}
              aria-label={`Read ${p.sprk_name}`}
            >
              <CardHeader
                header={<Text weight="semibold">{p.sprk_name}</Text>}
                description={
                  <span className={s.cardMeta}>
                    <Text size={200}>{p.sprk_category}</Text>
                    <Text size={200}>· v{p.sprk_version}</Text>
                    <Text size={200}>
                      · Effective {new Date(p.sprk_effectivedate).toLocaleDateString()}
                    </Text>
                  </span>
                }
                action={
                  <Badge appearance="tint" color={statusColor(p.sprk_status)}>
                    {POLICY_STATUS_LABEL[p.sprk_status]}
                  </Badge>
                }
              />
            </Card>
          ))}
        </div>
      )}

      {/* Review Policy Question (FR-25 refined) — shared FormModal. */}
      <PolicyQuestionModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        onSubmit={handleQuestionSubmit}
      />
    </div>
  );
};
