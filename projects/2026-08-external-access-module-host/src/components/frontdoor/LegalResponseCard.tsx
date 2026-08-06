import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Badge,
  Button,
} from "@fluentui/react-components";
import {
  DocumentRegular,
  MailRegular,
  ArrowDownloadRegular,
  PersonRegular,
} from "@fluentui/react-icons";
// SprkModal preset — previewing a response doc is a PreviewModal (ADR-050).
import { PreviewModal } from "@spaarke/ui-components/PreviewModal";
import {
  REQUEST_DECISION,
  REQUEST_DECISION_LABEL,
  type ResponseDoc,
} from "../../frontDoorData";

const useStyles = makeStyles({
  card: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingHorizontalL,
    borderRadius: tokens.borderRadiusMedium,
    borderWidth: tokens.strokeWidthThin,
    borderStyle: "solid",
    borderColor: tokens.colorNeutralStroke2,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    flexWrap: "wrap",
  },
  official: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground2,
  },
  emailedNote: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground3,
  },
  subtle: { color: tokens.colorNeutralForeground3 },
  responseText: { color: tokens.colorNeutralForeground2 },
  docs: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
});

type BadgeColor =
  | "brand"
  | "danger"
  | "important"
  | "informative"
  | "severe"
  | "subtle"
  | "success"
  | "warning";

/** Map a decision option-set value → a SEMANTIC Badge color (no hex — ADR-021). */
function decisionColor(decision: number): BadgeColor {
  switch (decision) {
    case REQUEST_DECISION.Approved:
      return "success";
    case REQUEST_DECISION.NeedsInfo:
      return "warning";
    case REQUEST_DECISION.Rejected:
      return "danger";
    default:
      return "subtle";
  }
}

export interface LegalResponseCardProps {
  /** Legal's decision/outcome option-set value. */
  decision: number;
  /** Free-text response from the legal team. */
  responseText?: string | null;
  /** Response documents legal sent back (distinct from the submitted doc). */
  responseDocs?: ResponseDoc[];
  /** True when the response was also emailed to the requester. */
  emailed?: boolean;
  /**
   * When set, renders an "official human answer" attribution line (the named
   * person from the law department). Present for FR-25 policy questions to make
   * the contrast with the AI "Ask Legal" surface explicit.
   */
  answeredByLegal?: string;
  /** Reference shown in the response-doc preview metadata. */
  requestRef?: string;
  /** Heading override (defaults to "Legal's response"). */
  heading?: string;
}

/**
 * Legal's response card (FR-24 feedback loop + FR-25 official-human-answer).
 * Shared between the My-requests detail and the Policy-question flow so the two
 * surfaces render the decision/response/docs/emailed treatment identically
 * (CLAUDE.md §11 — no parallel abstraction). Owns its own response-doc
 * `PreviewModal` state so hosts stay thin.
 */
export const LegalResponseCard: React.FC<LegalResponseCardProps> = ({
  decision,
  responseText,
  responseDocs,
  emailed = false,
  answeredByLegal,
  requestRef,
  heading = "Legal's response",
}) => {
  const s = useStyles();
  const [responseDoc, setResponseDoc] = React.useState<ResponseDoc | null>(null);

  return (
    <div className={s.card}>
      <div className={s.header}>
        <Title3 as="h3">{heading}</Title3>
        <Badge appearance="filled" color={decisionColor(decision)}>
          {REQUEST_DECISION_LABEL[decision]}
        </Badge>
        {emailed && (
          <span className={s.emailedNote}>
            <MailRegular aria-hidden="true" />
            <Text size={200}>Emailed to you</Text>
          </span>
        )}
      </div>

      {answeredByLegal && (
        <span className={s.official}>
          <PersonRegular aria-hidden="true" />
          <Text size={200}>
            Official answer from {answeredByLegal} — a person on the legal team, not an AI.
          </Text>
        </span>
      )}

      {responseText && <Text className={s.responseText}>{responseText}</Text>}

      {responseDocs && responseDocs.length > 0 && (
        <div className={s.docs}>
          <Text size={200} className={s.subtle}>
            Response documents from the legal team
          </Text>
          {responseDocs.map((doc) => (
            <div key={doc.id}>
              <Button
                appearance="secondary"
                icon={<ArrowDownloadRegular />}
                onClick={() => setResponseDoc(doc)}
              >
                {doc.name}
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Response document preview — distinct from any submitted doc (FR-24). */}
      <PreviewModal
        open={responseDoc !== null}
        onClose={() => setResponseDoc(null)}
        title={responseDoc?.name ?? "Response document"}
        metadata={[
          ...(requestRef ? [{ label: "Request", value: requestRef }] : []),
          { label: "From", value: "Legal team" },
          { label: "File", value: responseDoc?.name ?? "—" },
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: tokens.spacingVerticalS }}>
          <DocumentRegular style={{ fontSize: "64px" }} aria-hidden="true" />
          <Text>{responseDoc?.name}</Text>
        </div>
      </PreviewModal>
    </div>
  );
};
