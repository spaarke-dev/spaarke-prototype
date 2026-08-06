import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title3,
  Badge,
  Button,
  Spinner,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  DataGrid,
  DataGridHeader,
  DataGridHeaderCell,
  DataGridBody,
  DataGridRow,
  DataGridCell,
  createTableColumn,
  type TableColumnDefinition,
} from "@fluentui/react-components";
import {
  DocumentRegular,
  ArrowLeftRegular,
  DocumentBulletListRegular,
} from "@fluentui/react-icons";
// SprkModal preset — previewing a submitted doc is a PreviewModal (ADR-050).
import { PreviewModal } from "@spaarke/ui-components/PreviewModal";
import { NdaStatusTimeline } from "./NdaStatusTimeline";
import { LegalResponseCard } from "./LegalResponseCard";
import {
  REQUEST_STATUS,
  REQUEST_STATUS_LABEL,
  REQUEST_TYPE,
  REQUEST_TYPE_LABEL,
  type ServiceRequest,
} from "../../frontDoorData";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  heading: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  subtle: { color: tokens.colorNeutralForeground3 },
  callerNote: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground3,
  },
  grid: { minWidth: 0 },
  refCell: { fontVariantNumeric: "tabular-nums", color: tokens.colorNeutralForeground2 },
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
  detail: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalL },
  detailHeader: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "auto 1fr",
    gap: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalL}`,
    padding: tokens.spacingHorizontalL,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground2,
  },
  metaLabel: { color: tokens.colorNeutralForeground3 },
});

type BadgeColor = "brand" | "danger" | "important" | "informative" | "severe" | "subtle" | "success" | "warning";

/** Map a status option-set value → a SEMANTIC Badge color (no hex — ADR-021). */
function statusColor(status: number): BadgeColor {
  switch (status) {
    case REQUEST_STATUS.Draft:
      return "subtle";
    case REQUEST_STATUS.Submitted:
      return "informative";
    case REQUEST_STATUS.InReview:
      return "warning";
    case REQUEST_STATUS.Approved:
      return "success";
    case REQUEST_STATUS.ReadyForSignature:
      return "brand";
    case REQUEST_STATUS.Completed:
      return "success";
    default:
      return "subtle";
  }
}

export type MyRequestsDataState = "ready" | "loading" | "empty" | "error";

export interface MyRequestsProps {
  /** Requests already filtered to `requester == caller` (FR-17). */
  requests: ServiceRequest[];
  /** Display name of the active caller (for the isolation note). */
  callerName: string;
  /** Drives loading / empty / error states from the harness. */
  dataState: MyRequestsDataState;
  /** Retry callback for the error state. */
  onRetry?: () => void;
}

/**
 * My requests (ux-brief §3). A Fluent `DataGrid` of the caller's own requests
 * with a status `Badge`; a row opens a read-only detail with the NDA/P&P status
 * timeline + a `PreviewModal` for the submitted document. The list is ALREADY
 * filtered to `requester == caller` by the host — this component renders only
 * what it is given, so persona A can never see persona B's rows (FR-17).
 */
export const MyRequests: React.FC<MyRequestsProps> = ({
  requests,
  callerName,
  dataState,
  onRetry,
}) => {
  const s = useStyles();
  const [selected, setSelected] = React.useState<ServiceRequest | null>(null);
  const [previewOpen, setPreviewOpen] = React.useState(false);

  const columns: TableColumnDefinition<ServiceRequest>[] = React.useMemo(
    () => [
      createTableColumn<ServiceRequest>({
        columnId: "ref",
        renderHeaderCell: () => "Ref",
        renderCell: (r) => <span className={s.refCell}>{r.ref}</span>,
      }),
      createTableColumn<ServiceRequest>({
        columnId: "name",
        renderHeaderCell: () => "Request",
        renderCell: (r) => <Text>{r.sprk_name}</Text>,
      }),
      createTableColumn<ServiceRequest>({
        columnId: "type",
        renderHeaderCell: () => "Type",
        renderCell: (r) => <Text>{REQUEST_TYPE_LABEL[r.sprk_requesttype]}</Text>,
      }),
      createTableColumn<ServiceRequest>({
        columnId: "status",
        renderHeaderCell: () => "Status",
        renderCell: (r) => (
          <Badge appearance="tint" color={statusColor(r.sprk_requeststatus)}>
            {REQUEST_STATUS_LABEL[r.sprk_requeststatus]}
          </Badge>
        ),
      }),
    ],
    [s.refCell],
  );

  // ── Detail view ────────────────────────────────────────────────────────────
  if (selected) {
    const isNda = selected.sprk_requesttype === REQUEST_TYPE.NDA;
    return (
      <div className={s.detail}>
        <div>
          <Button
            appearance="subtle"
            icon={<ArrowLeftRegular />}
            onClick={() => setSelected(null)}
          >
            Back to my requests
          </Button>
        </div>
        <div className={s.detailHeader}>
          <Title3>{selected.sprk_name}</Title3>
          <Badge appearance="tint" color={statusColor(selected.sprk_requeststatus)}>
            {REQUEST_STATUS_LABEL[selected.sprk_requeststatus]}
          </Badge>
        </div>

        <div className={s.metaGrid}>
          <Text className={s.metaLabel}>Ref</Text>
          <Text>{selected.ref}</Text>
          <Text className={s.metaLabel}>Type</Text>
          <Text>{REQUEST_TYPE_LABEL[selected.sprk_requesttype]}</Text>
          <Text className={s.metaLabel}>Submitted</Text>
          <Text>{new Date(selected.createdon).toLocaleDateString()}</Text>
          <Text className={s.metaLabel}>Document</Text>
          <Text>{selected.sprk_submitteddocumentname ?? "—"}</Text>
        </div>

        <Title3 as="h3">{isNda ? "NDA status" : "Status"}</Title3>
        <NdaStatusTimeline
          requestType={selected.sprk_requesttype}
          currentStatus={selected.sprk_requeststatus}
        />

        {selected.sprk_submitteddocumentname && (
          <div>
            <Button
              appearance="secondary"
              icon={<DocumentRegular />}
              onClick={() => setPreviewOpen(true)}
            >
              Preview submitted document
            </Button>
          </div>
        )}

        {/* Legal's response (FR-24 feedback loop + FR-25 official-human-answer). */}
        {selected.sprk_decision != null && (
          <LegalResponseCard
            decision={selected.sprk_decision}
            responseText={selected.sprk_responsetext}
            responseDocs={selected.responseDocs}
            emailed={selected.emailedToRequester}
            answeredByLegal={selected.answeredByLegal}
            requestRef={selected.ref}
            heading={
              selected.sprk_requesttype === REQUEST_TYPE.PolicyQuestion
                ? "Official answer from Legal"
                : "Legal's response"
            }
          />
        )}

        <PreviewModal
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          title={selected.sprk_submitteddocumentname ?? "Document"}
          metadata={[
            { label: "Request", value: selected.ref },
            { label: "Type", value: REQUEST_TYPE_LABEL[selected.sprk_requesttype] },
            { label: "Status", value: REQUEST_STATUS_LABEL[selected.sprk_requeststatus] },
            { label: "File", value: selected.sprk_submitteddocumentname ?? "—" },
          ]}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: tokens.spacingVerticalS }}>
            <DocumentRegular style={{ fontSize: "64px" }} aria-hidden="true" />
            <Text>{selected.sprk_submitteddocumentname}</Text>
          </div>
        </PreviewModal>
      </div>
    );
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <div className={s.root}>
      <div className={s.heading}>
        <Title3>My requests</Title3>
        <span className={s.callerNote}>
          <Text size={200}>
            Showing only requests you submitted, {callerName} — you never see other
            people&apos;s requests.
          </Text>
        </span>
      </div>

      {dataState === "loading" && (
        <div className={s.stateBox} role="status" aria-live="polite">
          <Spinner label="Loading your requests…" />
        </div>
      )}

      {dataState === "error" && (
        <MessageBar intent="error">
          <MessageBarBody>
            <MessageBarTitle>Couldn&apos;t load your requests</MessageBarTitle>
            The request service didn&apos;t respond. Please try again.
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
          <Title3>No requests yet</Title3>
          <Text className={s.subtle}>
            When you submit an NDA or policy request, it&apos;ll show up here so you
            can track its status.
          </Text>
        </div>
      )}

      {dataState === "ready" && requests.length === 0 && (
        <div className={s.stateBox}>
          <DocumentBulletListRegular className={s.emptyIcon} aria-hidden="true" />
          <Title3>No requests yet</Title3>
          <Text className={s.subtle}>Nothing filed under your account.</Text>
        </div>
      )}

      {dataState === "ready" && requests.length > 0 && (
        <DataGrid
          items={requests}
          columns={columns}
          getRowId={(r) => r.sprk_servicerequestid}
          focusMode="row_unstable"
          className={s.grid}
        >
          <DataGridHeader>
            <DataGridRow>
              {({ renderHeaderCell }) => (
                <DataGridHeaderCell>{renderHeaderCell()}</DataGridHeaderCell>
              )}
            </DataGridRow>
          </DataGridHeader>
          <DataGridBody<ServiceRequest>>
            {({ item, rowId }) => (
              <DataGridRow<ServiceRequest>
                key={rowId}
                onClick={() => setSelected(item)}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(item);
                  }
                }}
                tabIndex={0}
                aria-label={`Open ${item.sprk_name}`}
                style={{ cursor: "pointer" }}
              >
                {({ renderCell }) => (
                  <DataGridCell>{renderCell(item)}</DataGridCell>
                )}
              </DataGridRow>
            )}
          </DataGridBody>
        </DataGrid>
      )}
    </div>
  );
};
