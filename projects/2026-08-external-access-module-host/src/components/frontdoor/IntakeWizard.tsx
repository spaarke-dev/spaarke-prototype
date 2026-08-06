import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Input,
  Textarea,
  RadioGroup,
  Radio,
  Field,
  Badge,
  Button,
  Spinner,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Card,
} from "@fluentui/react-components";
import {
  CheckmarkCircle48Filled,
  ArrowUpload24Regular,
  DocumentRegular,
  SparkleRegular,
  CheckmarkCircle20Filled,
} from "@fluentui/react-icons";
// SprkModal presets — the ONLY dialog surfaces (ADR-050, §11). No hand-rolled shell.
import { WizardModal } from "@spaarke/ui-components/WizardModal";
import { ConfirmModal } from "@spaarke/ui-components/ConfirmModal";
import {
  REQUEST_TYPE,
  REQUEST_TYPE_LABEL,
  makeNewRequest,
  type ServiceRequest,
} from "../../frontDoorData";
import {
  mockPreFill,
  confidenceBand,
  confidencePercent,
  type PreFillResponse,
} from "../../prefillMock";

const useStyles = makeStyles({
  stepBody: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  intro: { color: tokens.colorNeutralForeground3 },
  typeOption: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  confirmation: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: tokens.spacingVerticalM,
    paddingTop: tokens.spacingVerticalXL,
  },
  successIcon: { color: tokens.colorStatusSuccessForeground1 },
  // Upload step
  dropzone: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: tokens.spacingVerticalS,
    minHeight: "180px",
    padding: tokens.spacingVerticalXXL,
    borderWidth: tokens.strokeWidthThick,
    borderStyle: "dashed",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: "center",
    cursor: "pointer",
  },
  dropzoneActive: {
    borderColor: tokens.colorBrandStroke1,
    backgroundColor: tokens.colorBrandBackground2,
  },
  uploadIcon: { fontSize: "36px", color: tokens.colorNeutralForeground3 },
  analyzeBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: tokens.spacingVerticalM,
    minHeight: "180px",
    justifyContent: "center",
    padding: tokens.spacingVerticalXXL,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    textAlign: "center",
  },
  fileRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalM, padding: tokens.spacingHorizontalM },
  fileIcon: { fontSize: "24px", color: tokens.colorNeutralForeground2, flexShrink: 0 },
  detectedRow: { display: "flex", alignItems: "center", gap: tokens.spacingHorizontalS },
  // Details step
  fieldHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
  },
  visuallyHidden: {
    position: "absolute",
    width: "1px",
    height: "1px",
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
  },
});

const STEPS = ["Request type", "Upload & analyze", "Details", "Confirmation"];

type AnalyzePhase = "idle" | "uploading" | "analyzing" | "analyzed";
type BadgeColor = "success" | "warning" | "danger" | "brand" | "subtle";

export interface IntakeWizardProps {
  open: boolean;
  onClose: () => void;
  /** Requester Contact GUID for the active persona (becomes `sprk_requester`). */
  requesterContactId: string;
  /** Called when a request is submitted — the host appends it to the list. */
  onSubmitted: (req: ServiceRequest) => void;
  /** Induce the low-confidence / unclassifiable pre-fill path (FR-23). */
  induceLowConfidence?: boolean;
  /**
   * FR-23 (refined) outcome (c): the NDA was already uploaded + assessed and
   * needs legal review. Opening the wizard with this preset skips request-type
   * selection, seeds the file, and auto-runs the SAME pre-fill so the form
   * arrives pre-filled from the uploaded document.
   */
  presetNda?: { fileName: string } | null;
}

interface IntakeForm {
  type: number | null;
  title: string;
  counterparty: string;
  description: string;
}

const EMPTY_FORM: IntakeForm = { type: null, title: "", counterparty: "", description: "" };

function bandColor(confidence: number): BadgeColor {
  const band = confidenceBand(confidence);
  return band === "high" ? "success" : band === "medium" ? "warning" : "danger";
}

/**
 * NDA intake flow, REORDERED for AI auto-fill (FR-23): pick request type →
 * UPLOAD the document → an "AI analyzing document…" step → the request form
 * PRE-FILLED from the mock extraction with a per-field CONFIDENCE indicator and
 * an editable affordance → confirmation. Mirrors the real
 * `MatterPreFillService` → `PreFillResponse {fields, confidence, prefilledFields[]}`
 * contract (prefillMock.ts). The low-confidence / unclassifiable path shows a
 * manual-fallback MessageBar and empty (still-editable) fields. Every dialog is
 * a SprkModal preset (ADR-050) — no hand-rolled shell.
 */
export const IntakeWizard: React.FC<IntakeWizardProps> = ({
  open,
  onClose,
  requesterContactId,
  onSubmitted,
  induceLowConfidence = false,
  presetNda = null,
}) => {
  const s = useStyles();
  const [active, setActive] = React.useState(0);
  const [form, setForm] = React.useState<IntakeForm>(EMPTY_FORM);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [created, setCreated] = React.useState<ServiceRequest | null>(null);

  // Upload → analyze → pre-fill state (step 1).
  const [phase, setPhase] = React.useState<AnalyzePhase>("idle");
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [prefill, setPrefill] = React.useState<PreFillResponse | null>(null);
  const [edited, setEdited] = React.useState<Set<string>>(new Set());
  const inputRef = React.useRef<HTMLInputElement>(null);

  const reset = React.useCallback(() => {
    setActive(0);
    setForm(EMPTY_FORM);
    setConfirmOpen(false);
    setCreated(null);
    setPhase("idle");
    setFileName(null);
    setDragActive(false);
    setPrefill(null);
    setEdited(new Set());
  }, []);

  const handleClose = React.useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  // Kick off the upload → analyze → pre-fill pipeline for a chosen file.
  const startAnalyze = React.useCallback(
    (name: string) => {
      setFileName(name);
      setPhase("uploading");
      window.setTimeout(() => {
        setPhase("analyzing");
        mockPreFill(name, induceLowConfidence).then((res) => {
          setPrefill(res);
          // Seed the form from the extraction (user can still edit in step 2).
          setForm((f) => ({
            ...f,
            title: res.fields.title?.value ?? f.title,
            counterparty: res.fields.counterparty?.value ?? f.counterparty,
            description: res.fields.description?.value ?? f.description,
          }));
          setEdited(new Set());
          setPhase("analyzed");
        });
      }, 700);
    },
    [induceLowConfidence],
  );

  // FR-23 (c): when opened with a preset, pre-select NDA, jump past the
  // request-type step, and auto-run the pre-fill against the already-uploaded
  // file so the reviewer lands on the pre-filled Upload & analyze step.
  const presetApplied = React.useRef(false);
  React.useEffect(() => {
    if (open && presetNda && !presetApplied.current) {
      presetApplied.current = true;
      setForm((f) => ({ ...f, type: REQUEST_TYPE.NDA }));
      setActive(1);
      startAnalyze(presetNda.fileName);
    }
    if (!open) {
      presetApplied.current = false;
    }
  }, [open, presetNda, startAnalyze]);

  const markEdited = React.useCallback((fieldName: string) => {
    setEdited((prev) => {
      if (prev.has(fieldName)) return prev;
      const next = new Set(prev);
      next.add(fieldName);
      return next;
    });
  }, []);

  const persist = React.useCallback(() => {
    const req = makeNewRequest({
      requester: requesterContactId,
      type: form.type ?? REQUEST_TYPE.NDA,
      title: form.title.trim() || `${REQUEST_TYPE_LABEL[form.type ?? REQUEST_TYPE.NDA]} request`,
      documentName: fileName,
    });
    setCreated(req);
    onSubmitted(req);
    setActive(3);
  }, [form, requesterContactId, onSubmitted, fileName]);

  // Advance gating (closed set).
  const canAdvance = React.useMemo(() => {
    if (active === 0) return form.type !== null;
    if (active === 1) return phase === "analyzed"; // must finish analysis (or manual fallback)
    if (active === 2) return form.title.trim().length > 0;
    return true;
  }, [active, form.type, form.title, phase]);

  const handleNext = React.useCallback(() => {
    if (active === 2) {
      // Submit action. NDA routes through a confirmation (ux-brief §3).
      if (!canAdvance) return;
      if (form.type === REQUEST_TYPE.NDA) {
        setConfirmOpen(true);
        return;
      }
      persist();
      return;
    }
    if (active === 3) {
      handleClose();
      return;
    }
    if (canAdvance) setActive((a) => a + 1);
  }, [active, canAdvance, form.type, persist, handleClose]);

  const handleBack = React.useCallback(() => {
    if (active > 0 && active < 3) setActive((a) => a - 1);
  }, [active]);

  const typeLabel = form.type !== null ? REQUEST_TYPE_LABEL[form.type] : "—";

  // Per-field confidence badge (auto-filled % or "Edited by you").
  const fieldBadge = (fieldName: "title" | "counterparty" | "description") => {
    if (edited.has(fieldName)) {
      return (
        <Badge appearance="tint" color="brand" icon={<CheckmarkCircle20Filled />}>
          Edited by you
        </Badge>
      );
    }
    const f = prefill?.fields[fieldName];
    if (!f) return null;
    return (
      <Badge appearance="tint" color={bandColor(f.confidence)}>
        Auto-filled · {confidencePercent(f.confidence)}
      </Badge>
    );
  };

  return (
    <>
      <WizardModal
        open={open}
        onClose={handleClose}
        title="New legal request"
        steps={STEPS}
        active={active}
        onBack={handleBack}
        onNext={handleNext}
      >
        {/* Step 0 — request type */}
        {active === 0 && (
          <div className={s.stepBody}>
            <Title3>What do you need?</Title3>
            <Text className={s.intro}>
              Pick a request type. Next you&apos;ll upload the document and we&apos;ll
              pre-fill the details for you.
            </Text>
            <RadioGroup
              value={form.type !== null ? String(form.type) : ""}
              onChange={(_, d) => setForm((f) => ({ ...f, type: Number(d.value) }))}
            >
              <Radio
                value={String(REQUEST_TYPE.NDA)}
                label={
                  <span className={s.typeOption}>
                    <Text weight="semibold">NDA</Text>
                    <Text size={200} className={s.intro}>
                      Non-disclosure agreement — upload the draft and we&apos;ll extract
                      the details.
                    </Text>
                  </span>
                }
              />
              <Radio
                value={String(REQUEST_TYPE.PolicyProcedures)}
                label={
                  <span className={s.typeOption}>
                    <Text weight="semibold">Policy &amp; Procedures</Text>
                    <Text size={200} className={s.intro}>
                      Acknowledge or request a policy / procedure document.
                    </Text>
                  </span>
                }
              />
            </RadioGroup>
          </div>
        )}

        {/* Step 1 — upload the document, then AI analysis */}
        {active === 1 && (
          <div className={s.stepBody}>
            <Title3>Upload your document</Title3>
            <Text className={s.intro}>
              Drop the {typeLabel} file here — we&apos;ll analyze it and pre-fill the
              request so you don&apos;t retype anything.
            </Text>

            {phase === "idle" && (
              <>
                <div
                  className={`${s.dropzone} ${dragActive ? s.dropzoneActive : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-label="Drop a file here or press Enter to browse"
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
                    startAnalyze(f ? f.name : "Northwind-mutual-NDA.pdf");
                  }}
                >
                  <ArrowUpload24Regular className={s.uploadIcon} aria-hidden="true" />
                  <Text weight="semibold">Drag a file here, or click to browse</Text>
                  <Text size={200} className={s.intro}>
                    PDF, DOCX · up to 25 MB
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
                    if (f) startAnalyze(f.name);
                  }}
                />
              </>
            )}

            {(phase === "uploading" || phase === "analyzing") && (
              <div className={s.analyzeBox} role="status" aria-live="polite">
                {phase === "uploading" ? (
                  <Spinner label={`Uploading ${fileName}…`} />
                ) : (
                  <>
                    <SparkleRegular style={{ fontSize: "32px" }} aria-hidden="true" />
                    <Spinner label="AI analyzing document…" />
                    <Text size={200} className={s.intro}>
                      Extracting the request details from {fileName}.
                    </Text>
                  </>
                )}
              </div>
            )}

            {phase === "analyzed" && (
              <>
                <Card>
                  <div className={s.fileRow}>
                    <DocumentRegular className={s.fileIcon} aria-hidden="true" />
                    <div style={{ flexGrow: 1, minWidth: 0 }}>
                      <Text weight="semibold">{fileName}</Text>
                    </div>
                    <Button appearance="subtle" onClick={() => { setPhase("idle"); setPrefill(null); }}>
                      Replace
                    </Button>
                  </div>
                </Card>

                {prefill?.unclassifiable ? (
                  <MessageBar intent="warning">
                    <MessageBarBody>
                      <MessageBarTitle>Couldn&apos;t auto-fill from this document</MessageBarTitle>
                      We couldn&apos;t confidently read the details from your file. Select
                      Next and complete the request manually — nothing was lost.
                    </MessageBarBody>
                  </MessageBar>
                ) : (
                  <div className={s.detectedRow}>
                    <CheckmarkCircle20Filled
                      style={{ color: tokens.colorStatusSuccessForeground1 }}
                      aria-hidden="true"
                    />
                    <Text>
                      Analysis complete — {prefill?.prefilledFields.length ?? 0} fields
                      detected ({confidencePercent(prefill?.overallConfidence ?? 0)} overall
                      confidence). Review them next.
                    </Text>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Step 2 — pre-filled, editable details with per-field confidence */}
        {active === 2 && (
          <div className={s.stepBody}>
            <Title3>{typeLabel} details</Title3>
            {prefill?.unclassifiable ? (
              <MessageBar intent="warning">
                <MessageBarBody>
                  <MessageBarTitle>Please complete these manually</MessageBarTitle>
                  We couldn&apos;t auto-fill from your document — fill in the details below.
                </MessageBarBody>
              </MessageBar>
            ) : (
              <Text className={s.intro}>
                We pre-filled these from your document. Check the confidence on each and
                edit anything that isn&apos;t right — you&apos;re always in control.
              </Text>
            )}

            <Field
              label={
                <span className={s.fieldHeader}>
                  <span>Request title</span>
                  {fieldBadge("title")}
                </span>
              }
              required
            >
              <Input
                value={form.title}
                placeholder="e.g. Mutual NDA — Northwind Traders"
                onChange={(_, d) => {
                  setForm((f) => ({ ...f, title: d.value }));
                  markEdited("title");
                }}
              />
            </Field>

            {form.type === REQUEST_TYPE.NDA && (
              <Field
                label={
                  <span className={s.fieldHeader}>
                    <span>Counterparty</span>
                    {fieldBadge("counterparty")}
                  </span>
                }
              >
                <Input
                  value={form.counterparty}
                  placeholder="e.g. Northwind Traders"
                  onChange={(_, d) => {
                    setForm((f) => ({ ...f, counterparty: d.value }));
                    markEdited("counterparty");
                  }}
                />
              </Field>
            )}

            <Field
              label={
                <span className={s.fieldHeader}>
                  <span>Description / context</span>
                  {fieldBadge("description")}
                </span>
              }
            >
              <Textarea
                value={form.description}
                rows={4}
                placeholder="Anything the legal team should know before reviewing."
                onChange={(_, d) => {
                  setForm((f) => ({ ...f, description: d.value }));
                  markEdited("description");
                }}
              />
            </Field>
          </div>
        )}

        {/* Step 3 — confirmation */}
        {active === 3 && created && (
          <div className={s.confirmation}>
            <CheckmarkCircle48Filled className={s.successIcon} aria-hidden="true" />
            <Title3>Request submitted</Title3>
            <Text className={s.intro}>
              Your {typeLabel} request has been filed and entered review.
            </Text>
            <Badge appearance="tint" color="brand">
              {created.ref}
            </Badge>
            <Text size={200} className={s.intro}>
              Track it any time under &quot;My requests&quot;. Select Finish to close.
            </Text>
          </div>
        )}
      </WizardModal>

      {/* NDA submit confirmation (ux-brief §3 "ConfirmModal on submit"). */}
      <ConfirmModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          persist();
        }}
        title="Submit NDA for review?"
        message="Once submitted, the legal team begins review. You can track progress under My requests but can't edit the request."
        confirmLabel="Submit for review"
      />
    </>
  );
};
