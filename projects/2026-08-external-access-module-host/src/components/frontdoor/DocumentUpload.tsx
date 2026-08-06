import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Button,
  ProgressBar,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Card,
  Badge,
} from "@fluentui/react-components";
import {
  ArrowUpload24Regular,
  DocumentRegular,
  CheckmarkCircle20Filled,
  DismissRegular,
} from "@fluentui/react-icons";
// SprkModal preset — picking an existing library doc is a BrowseModal (ADR-050).
import { BrowseModal } from "@spaarke/ui-components/BrowseModal";
import { LIBRARY_DOCS } from "../../frontDoorData";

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
  actions: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  fileRow: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
    padding: tokens.spacingHorizontalM,
  },
  fileIcon: { fontSize: "24px", color: tokens.colorNeutralForeground2, flexShrink: 0 },
  fileMeta: { display: "flex", flexDirection: "column", flexGrow: 1, minWidth: 0 },
  fileName: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  progressWrap: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS, marginTop: tokens.spacingVerticalXS },
  successIcon: { color: tokens.colorStatusSuccessForeground1, flexShrink: 0 },
  visuallyHidden: {
    position: "absolute",
    width: "1px",
    height: "1px",
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
  },
});

type UploadPhase = "idle" | "uploading" | "done" | "error";

export interface DocumentUploadProps {
  /**
   * When true, the induced-failure path fires: the mock upload rejects and the
   * surface shows an explicit error (ux-brief §4 error state — never silent).
   */
  induceFailure?: boolean;
}

/**
 * Document upload (ux-brief §3). Reproduces the R1 `DocumentUploadPage` pattern
 * — drop/pick → explicit progress → success/error — with composed Fluent
 * primitives (dropzone div + Button + ProgressBar + MessageBar). This is a LOOK
 * reference reproduction, not an import (the R1 page is a full route bound to
 * MSAL + BFF). The app-only SPE broker is a production concern; here we only
 * represent the UX. Picking an EXISTING library doc opens a `BrowseModal`.
 */
export const DocumentUpload: React.FC<DocumentUploadProps> = ({ induceFailure = false }) => {
  const s = useStyles();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const timerRef = React.useRef<number | null>(null);

  const [dragActive, setDragActive] = React.useState(false);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [phase, setPhase] = React.useState<UploadPhase>("idle");
  const [progress, setProgress] = React.useState(0);
  const [browseOpen, setBrowseOpen] = React.useState(false);
  const [browseIndex, setBrowseIndex] = React.useState(0);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };
  React.useEffect(() => () => clearTimer(), []);

  const startUpload = React.useCallback(
    (name: string) => {
      clearTimer();
      setFileName(name);
      setPhase("uploading");
      setProgress(0);
      let pct = 0;
      timerRef.current = window.setInterval(() => {
        pct += 12;
        // Induced failure surfaces partway through (explicit, not silent).
        if (induceFailure && pct >= 60) {
          clearTimer();
          setPhase("error");
          return;
        }
        if (pct >= 100) {
          clearTimer();
          setProgress(100);
          setPhase("done");
          return;
        }
        setProgress(pct);
      }, 180);
    },
    [induceFailure],
  );

  const reset = () => {
    clearTimer();
    setFileName(null);
    setPhase("idle");
    setProgress(0);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    startUpload(f ? f.name : "dropped-document.pdf");
  };

  const currentDoc = LIBRARY_DOCS[browseIndex];

  return (
    <div className={s.root}>
      <div className={s.heading}>
        <Title3>Upload a document</Title3>
        <Text size={300} className={s.subtle}>
          Attach the file for your request. Files are stored securely — you never
          handle credentials.
        </Text>
      </div>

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
            onDrop={onDrop}
          >
            <ArrowUpload24Regular className={s.uploadIcon} aria-hidden="true" />
            <Text weight="semibold">Drag a file here, or click to browse</Text>
            <Text size={200} className={s.subtle}>
              PDF, DOCX, XLSX · up to 25 MB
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
              if (f) startUpload(f.name);
            }}
          />
          <div className={s.actions}>
            <Button
              appearance="secondary"
              icon={<DocumentRegular />}
              onClick={() => setBrowseOpen(true)}
            >
              Choose from document library
            </Button>
          </div>
        </>
      )}

      {phase !== "idle" && (
        <Card>
          <div className={s.fileRow}>
            {phase === "done" ? (
              <CheckmarkCircle20Filled className={s.successIcon} aria-hidden="true" />
            ) : (
              <DocumentRegular className={s.fileIcon} aria-hidden="true" />
            )}
            <div className={s.fileMeta}>
              <Text weight="semibold" className={s.fileName}>
                {fileName}
              </Text>
              {phase === "uploading" && (
                <div className={s.progressWrap}>
                  <ProgressBar value={progress} max={100} aria-label="Upload progress" />
                  <Text size={200} className={s.subtle}>
                    Uploading… {progress}%
                  </Text>
                </div>
              )}
              {phase === "done" && (
                <Text size={200} className={s.subtle}>
                  Uploaded and attached to your request.
                </Text>
              )}
            </div>
            {phase === "done" && (
              <Badge appearance="tint" color="success">
                Attached
              </Badge>
            )}
            {phase !== "uploading" && (
              <Button
                appearance="subtle"
                icon={<DismissRegular />}
                aria-label="Remove and start over"
                onClick={reset}
              />
            )}
          </div>
        </Card>
      )}

      {phase === "error" && (
        <MessageBar intent="error">
          <MessageBarBody>
            <MessageBarTitle>Upload failed</MessageBarTitle>
            The connection dropped before the file finished uploading. Nothing was
            saved — try again.
          </MessageBarBody>
          <Button appearance="transparent" onClick={() => startUpload(fileName ?? "document.pdf")}>
            Retry
          </Button>
        </MessageBar>
      )}

      {/* Pick an existing document → BrowseModal ("N of M"). */}
      <BrowseModal
        open={browseOpen}
        onClose={() => setBrowseOpen(false)}
        title={`Document library — ${currentDoc?.name ?? ""}`}
        nav={{
          index: browseIndex,
          total: LIBRARY_DOCS.length,
          onNavigate: (dir: "prev" | "next") =>
            setBrowseIndex((i) =>
              dir === "next"
                ? Math.min(LIBRARY_DOCS.length - 1, i + 1)
                : Math.max(0, i - 1),
            ),
        }}
        metadata={
          currentDoc
            ? [
                { label: "Name", value: currentDoc.name },
                { label: "Kind", value: currentDoc.kind },
                { label: "Modified", value: currentDoc.modified },
              ]
            : []
        }
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: tokens.spacingVerticalS }}>
          <DocumentRegular style={{ fontSize: "56px" }} aria-hidden="true" />
          <Text>{currentDoc?.name}</Text>
        </div>
      </BrowseModal>
    </div>
  );
};
