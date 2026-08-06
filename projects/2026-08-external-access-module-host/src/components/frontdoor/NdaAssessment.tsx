import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Body1,
  Button,
  Badge,
  Spinner,
  Card,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import {
  ArrowUpload24Regular,
  DocumentRegular,
  SparkleRegular,
  ShieldCheckmarkRegular,
  SignatureRegular,
  EditRegular,
  ArrowDownloadRegular,
  MailRegular,
  GavelRegular,
  CheckmarkCircle20Filled,
} from "@fluentui/react-icons";
// SprkModal presets — the e-sign stub is a ConfirmModal, the redline preview a
// PreviewModal, and the (c) legal-review path launches the shared WizardModal
// via IntakeWizard (ADR-050, §11). No hand-rolled dialog.
import { ConfirmModal } from "@spaarke/ui-components/ConfirmModal";
import { PreviewModal } from "@spaarke/ui-components/PreviewModal";
import { IntakeWizard } from "./IntakeWizard";
import type { ServiceRequest } from "../../frontDoorData";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  heading: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  subtle: { color: tokens.colorNeutralForeground3 },
  dropzone: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalS,
    minHeight: "200px",
    padding: tokens.spacingVerticalXXL,
    borderWidth: tokens.strokeWidthThick,
    borderStyle: "dashed",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: "center",
    cursor: "pointer",
    transitionProperty: "border-color, background-color",
    transitionDuration: tokens.durationNormal,
  },
  dropzoneActive: {
    borderColor: tokens.colorBrandStroke1,
    backgroundColor: tokens.colorBrandBackground2,
  },
  uploadIcon: { fontSize: "40px", color: tokens.colorNeutralForeground3 },
  assessBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: tokens.spacingVerticalM,
    minHeight: "220px",
    justifyContent: "center",
    padding: tokens.spacingVerticalXXL,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: "center",
  },
  fileRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalM,
  },
  fileIcon: { fontSize: "24px", color: tokens.colorNeutralForeground2, flexShrink: 0 },
  outcome: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  outcomeHead: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    flexWrap: "wrap",
  },
  editList: {
    margin: 0,
    paddingLeft: tokens.spacingHorizontalXL,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    color: tokens.colorNeutralForeground2,
  },
  actions: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  visuallyHidden: {
    position: "absolute",
    width: "1px",
    height: "1px",
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
  },
});

export type NdaOutcome = "compliant" | "minor" | "review";
type Phase = "idle" | "assessing" | "outcome";

/** The minor-issue edit list — mock redline recommendations (FR-23 outcome b). */
const MINOR_EDITS: string[] = [
  "Extend the confidentiality term from 2 years to 3 years to match the Spaarke NDA Standard.",
  "Add the mutual-indemnification clause (Section 7) from the standard template.",
  "Narrow the definition of “Confidential Information” to exclude independently-developed material.",
  "Set the governing law to Delaware, per policy.",
];

export interface NdaAssessmentProps {
  /** Which of the three outcomes to render (driven by the state harness). */
  outcome: NdaOutcome;
  /** Requester Contact GUID — flows into the (c) intake wizard. */
  requesterContactId: string;
  /** Append a request submitted from the (c) legal-review path. */
  onSubmitted: (req: ServiceRequest) => void;
  /** Induce the low-confidence pre-fill path in the (c) intake wizard. */
  induceLowConfidence?: boolean;
}

/**
 * NDA AI assessment & triage (FR-23, refined). The PRIMARY NDA flow is an AI
 * assessment — NOT a form: upload the NDA → "Assessing against the Spaarke NDA
 * Standard…" → one of three outcomes:
 *   (a) Fully compliant → sign "as is" + e-signature STUB (ConfirmModal).
 *   (b) Minor / low-risk → edit list + downloadable / emailable redline
 *       (PreviewModal for the redlined doc).
 *   (c) Requires legal review → "Submit NDA request" → the existing intake
 *       WizardModal, pre-filled from the uploaded document.
 * Which outcome renders is driven by the harness so the reviewer can see all
 * three. Every dialog is a SprkModal preset (ADR-050); the three outcome styles
 * use semantic MessageBar intents + Badge colors (no hex — ADR-021).
 */
export const NdaAssessment: React.FC<NdaAssessmentProps> = ({
  outcome,
  requesterContactId,
  onSubmitted,
  induceLowConfidence = false,
}) => {
  const s = useStyles();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [dragActive, setDragActive] = React.useState(false);

  // Outcome (a) — e-signature stub.
  const [esignOpen, setEsignOpen] = React.useState(false);
  // Outcome (b) — redline preview + download/email confirmations.
  const [redlineOpen, setRedlineOpen] = React.useState(false);
  const [redlineNotice, setRedlineNotice] = React.useState<"downloaded" | "emailed" | null>(null);
  // Outcome (c) — pre-filled intake wizard.
  const [wizardOpen, setWizardOpen] = React.useState(false);

  const startAssess = React.useCallback((name: string) => {
    setFileName(name);
    setRedlineNotice(null);
    setPhase("assessing");
    window.setTimeout(() => setPhase("outcome"), 1600);
  }, []);

  const reset = React.useCallback(() => {
    setPhase("idle");
    setFileName(null);
    setRedlineNotice(null);
  }, []);

  return (
    <div className={s.root}>
      <div className={s.heading}>
        <Title3>Start an NDA</Title3>
        <Text className={s.subtle}>
          Upload your NDA and we&apos;ll assess it against the Spaarke NDA Standard — then
          tell you exactly what to do next.
        </Text>
      </div>

      {/* ── Step 1: upload ─────────────────────────────────────────────────── */}
      {phase === "idle" && (
        <>
          <div
            className={`${s.dropzone} ${dragActive ? s.dropzoneActive : ""}`}
            role="button"
            tabIndex={0}
            aria-label="Drop your NDA here or press Enter to browse"
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const f = e.dataTransfer.files?.[0];
              startAssess(f ? f.name : "Northwind-mutual-NDA.pdf");
            }}
          >
            <ArrowUpload24Regular className={s.uploadIcon} aria-hidden="true" />
            <Text weight="semibold">Drag your NDA here, or click to browse</Text>
            <Text size={200} className={s.subtle}>
              PDF, DOCX · up to 25 MB · assessed against the Spaarke NDA Standard
            </Text>
          </div>
          <input
            ref={inputRef}
            type="file"
            className={s.visuallyHidden}
            aria-hidden="true"
            tabIndex={-1}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) startAssess(f.name);
            }}
          />
        </>
      )}

      {/* ── Step 2: assessing ──────────────────────────────────────────────── */}
      {phase === "assessing" && (
        <div className={s.assessBox} role="status" aria-live="polite">
          <SparkleRegular style={{ fontSize: "32px" }} aria-hidden="true" />
          <Spinner label="Assessing against the Spaarke NDA Standard…" />
          <Text size={200} className={s.subtle}>
            Comparing {fileName} to the baseline standard and policy requirements.
          </Text>
        </div>
      )}

      {/* ── Step 3: one of three outcomes ──────────────────────────────────── */}
      {phase === "outcome" && (
        <div className={s.outcome}>
          <Card>
            <div className={s.fileRow}>
              <DocumentRegular className={s.fileIcon} aria-hidden="true" />
              <div style={{ flexGrow: 1, minWidth: 0 }}>
                <Text weight="semibold">{fileName}</Text>
              </div>
              <Button appearance="subtle" onClick={reset}>
                Assess another
              </Button>
            </div>
          </Card>

          {/* (a) Fully compliant */}
          {outcome === "compliant" && (
            <>
              <MessageBar intent="success" icon={<ShieldCheckmarkRegular />}>
                <MessageBarBody>
                  <MessageBarTitle>Fully compliant</MessageBarTitle>
                  This agreement meets all policy requirements and can be signed &quot;as
                  is.&quot;
                </MessageBarBody>
              </MessageBar>
              <div className={s.outcomeHead}>
                <Badge appearance="tint" color="success" icon={<ShieldCheckmarkRegular />}>
                  Meets the Spaarke NDA Standard
                </Badge>
              </div>
              <div className={s.actions}>
                <Button
                  appearance="primary"
                  icon={<SignatureRegular />}
                  onClick={() => setEsignOpen(true)}
                >
                  Proceed to e-signature
                </Button>
              </div>
            </>
          )}

          {/* (b) Minor / low-risk issues */}
          {outcome === "minor" && (
            <>
              <MessageBar intent="warning" icon={<EditRegular />}>
                <MessageBarBody>
                  <MessageBarTitle>A few minor edits needed</MessageBarTitle>
                  This agreement requires a few minor edits. Please make the following
                  changes:
                </MessageBarBody>
              </MessageBar>
              <ul className={s.editList}>
                {MINOR_EDITS.map((e) => (
                  <li key={e}>
                    <Body1>{e}</Body1>
                  </li>
                ))}
              </ul>
              <Text className={s.subtle}>
                We prepared a redlined version with these changes applied — preview it,
                download it, or have it emailed to you.
              </Text>
              <div className={s.actions}>
                <Button
                  appearance="secondary"
                  icon={<DocumentRegular />}
                  onClick={() => setRedlineOpen(true)}
                >
                  Preview redline
                </Button>
                <Button
                  appearance="secondary"
                  icon={<ArrowDownloadRegular />}
                  onClick={() => setRedlineNotice("downloaded")}
                >
                  Download redline
                </Button>
                <Button
                  appearance="secondary"
                  icon={<MailRegular />}
                  onClick={() => setRedlineNotice("emailed")}
                >
                  Email redline to me
                </Button>
              </div>
              {redlineNotice === "downloaded" && (
                <MessageBar intent="success" icon={<CheckmarkCircle20Filled />}>
                  <MessageBarBody>
                    Redline downloaded — check your downloads for the redlined NDA.
                  </MessageBarBody>
                </MessageBar>
              )}
              {redlineNotice === "emailed" && (
                <MessageBar intent="success" icon={<MailRegular />}>
                  <MessageBarBody>
                    📧 Sent — the redlined NDA is on its way to your inbox.
                  </MessageBarBody>
                </MessageBar>
              )}
            </>
          )}

          {/* (c) Requires legal review */}
          {outcome === "review" && (
            <>
              <MessageBar intent="info" icon={<GavelRegular />}>
                <MessageBarBody>
                  <MessageBarTitle>Requires legal review</MessageBarTitle>
                  This agreement requires review by the legal department. Please submit the
                  NDA request — we&apos;ll pre-fill it from your document.
                </MessageBarBody>
              </MessageBar>
              <div className={s.actions}>
                <Button
                  appearance="primary"
                  icon={<GavelRegular />}
                  onClick={() => setWizardOpen(true)}
                >
                  Submit NDA request
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* (a) e-signature STUB — placeholder ConfirmModal (no real integration). */}
      <ConfirmModal
        open={esignOpen}
        onClose={() => setEsignOpen(false)}
        onConfirm={() => setEsignOpen(false)}
        title="E-signature"
        message="E-signature integration is coming soon. In production this hands off to the configured e-signature provider to collect signatures on the approved NDA."
        confirmLabel="Got it"
        cancelLabel="Close"
      />

      {/* (b) redlined document preview — PreviewModal. */}
      <PreviewModal
        open={redlineOpen}
        onClose={() => setRedlineOpen(false)}
        title={`Redline — ${fileName ?? "NDA"}`}
        metadata={[
          { label: "Document", value: fileName ?? "—" },
          { label: "Standard", value: "Spaarke NDA Standard" },
          { label: "Changes", value: `${MINOR_EDITS.length} minor edits` },
          { label: "Status", value: "Redline ready" },
        ]}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: tokens.spacingVerticalS }}>
          <DocumentRegular style={{ fontSize: "64px" }} aria-hidden="true" />
          <Text>Redlined {fileName}</Text>
          <Text size={200} className={s.subtle}>
            {MINOR_EDITS.length} tracked changes applied against the standard.
          </Text>
        </div>
      </PreviewModal>

      {/* (c) legal-review path → the shared intake WizardModal, pre-filled. */}
      <IntakeWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        requesterContactId={requesterContactId}
        onSubmitted={(req) => {
          onSubmitted(req);
        }}
        induceLowConfidence={induceLowConfidence}
        presetNda={fileName ? { fileName } : null}
      />
    </div>
  );
};
