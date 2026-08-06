import * as React from "react";
import {
  makeStyles,
  tokens,
  Text,
  Title2,
  Button,
  TabList,
  Tab,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
} from "@fluentui/react-components";
import {
  DocumentAddRegular,
  LockClosedRegular,
} from "@fluentui/react-icons";
import { SingleStepIntake } from "./SingleStepIntake";
import { MyRequests, type MyRequestsDataState } from "./MyRequests";
import { DocumentUpload } from "./DocumentUpload";
import { NdaAssessment, type NdaOutcome } from "./NdaAssessment";
import { MessagesSurface } from "../messages/MessagesSurface";
import type { MessagesDataMode } from "../../messagesMock";
import {
  requestsForCaller,
  type FrontDoorPersona,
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
  actions: { display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  banner: { marginBottom: tokens.spacingVerticalS },
});

export type FrontDoorScreen = "nda" | "requests" | "upload" | "messages";

export interface LegalFrontDoorProps {
  /** Active caller — drives the `requester == caller` filter (FR-17). */
  persona: FrontDoorPersona;
  /** All requests in the mock (unfiltered); this surface filters by caller. */
  requests: ServiceRequest[];
  /** Append a newly-submitted request to the host store. */
  onSubmitted: (req: ServiceRequest) => void;
  /** Which screen the harness has selected. */
  screen: FrontDoorScreen;
  /** Data state for the my-requests list (loading/empty/error/ready). */
  dataState: MyRequestsDataState;
  /** Renders the denied state (entitlement-honest §4 "unentitled/denied"). */
  unentitled?: boolean;
  /** Induce an upload failure (upload surface error state). */
  induceUploadFailure?: boolean;
  /** Induce the low-confidence AI pre-fill path in the intake wizard (FR-23). */
  induceLowConfidence?: boolean;
  /** Which NDA-assessment outcome to render (FR-23 refined — a/b/c). */
  ndaOutcome: NdaOutcome;
  /** Data state for the embedded Messages tab (FR-27 refined). */
  messagesData: MessagesDataMode;
  /** Retry callback for the list error state. */
  onRetry?: () => void;
}

/**
 * Legal Front Door module surface (reached by launching the `legal-front-door`
 * card). Hosts the four ux-brief §3 Front Door surfaces: typed intake
 * (`WizardModal`), single-step intake (`FormModal`), my-requests (list + status
 * + `PreviewModal`), and document upload (`BrowseModal`). Every dialog is a
 * SprkModal preset — this orchestrator hand-rolls none.
 */
export const LegalFrontDoor: React.FC<LegalFrontDoorProps> = ({
  persona,
  requests,
  onSubmitted,
  screen,
  dataState,
  unentitled = false,
  induceUploadFailure = false,
  induceLowConfidence = false,
  ndaOutcome,
  messagesData,
  onRetry,
}) => {
  const s = useStyles();
  const [tab, setTab] = React.useState<FrontDoorScreen>(screen);
  const [quickOpen, setQuickOpen] = React.useState(false);

  // Reflect harness screen changes.
  React.useEffect(() => setTab(screen), [screen]);

  const callerRequests = React.useMemo(
    () => requestsForCaller(requests, persona.contactId),
    [requests, persona.contactId],
  );

  if (unentitled) {
    return (
      <div className={s.root}>
        <MessageBar intent="warning" icon={<LockClosedRegular />}>
          <MessageBarBody>
            <MessageBarTitle>You don&apos;t have access to the Legal Front Door</MessageBarTitle>
            Your account isn&apos;t entitled to this module. An administrator can
            grant access. You only ever see what you&apos;re entitled to.
          </MessageBarBody>
        </MessageBar>
      </div>
    );
  }

  return (
    <div className={s.root}>
      <div className={s.header}>
        <div className={s.heading}>
          <Title2>Legal Front Door</Title2>
          <Text className={s.subtle}>
            Submit an NDA or policy request and track it — {persona.displayName}.
          </Text>
        </div>
        <div className={s.actions}>
          <Button
            appearance="secondary"
            icon={<DocumentAddRegular />}
            onClick={() => setQuickOpen(true)}
          >
            Quick P&amp;P request
          </Button>
        </div>
      </div>

      <TabList
        selectedValue={tab}
        onTabSelect={(_, d) => setTab(d.value as FrontDoorScreen)}
      >
        <Tab value="nda">Start an NDA</Tab>
        <Tab value="requests">My requests</Tab>
        <Tab value="upload">Upload document</Tab>
        <Tab value="messages">Messages</Tab>
      </TabList>

      {tab === "nda" && (
        <NdaAssessment
          outcome={ndaOutcome}
          requesterContactId={persona.contactId}
          onSubmitted={onSubmitted}
          induceLowConfidence={induceLowConfidence}
        />
      )}

      {tab === "requests" && (
        <MyRequests
          requests={callerRequests}
          callerName={persona.displayName}
          dataState={dataState}
          onRetry={onRetry}
        />
      )}

      {tab === "upload" && <DocumentUpload induceFailure={induceUploadFailure} />}

      {tab === "messages" && <MessagesSurface dataState={messagesData} />}

      {/* Single-step intake — FormModal. */}
      <SingleStepIntake
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        requesterContactId={persona.contactId}
        onSubmitted={onSubmitted}
      />
    </div>
  );
};
