import * as React from "react";
import { makeStyles, tokens, Text, Title2 } from "@fluentui/react-components";
import { PeopleTeamRegular } from "@fluentui/react-icons";
// Real shared production component (shared-library mandate, FR-27). ConversationView
// is context-agnostic (ADR-012/ADR-028): all I/O flows through the injected
// authenticatedFetch + bffBaseUrl — we supply mocks (messagesMock.ts).
import { ConversationView } from "@spaarke/ui-components/ConversationView";
import { createMessagesMock, EXTERNAL_CONTACT_NAME, INTERNAL_USER_NAME, type MessagesDataMode } from "../../messagesMock";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM, minHeight: "560px" },
  heading: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXXS },
  subtle: { color: tokens.colorNeutralForeground3 },
  boundaryNote: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    color: tokens.colorNeutralForeground3,
  },
  viewFrame: {
    flex: 1,
    minHeight: "460px",
    display: "flex",
    borderWidth: tokens.strokeWidthThin,
    borderStyle: "solid",
    borderColor: tokens.colorNeutralStroke2,
    borderRadius: tokens.borderRadiusLarge,
    overflow: "hidden",
  },
});

export interface MessagesSurfaceProps {
  /** Drives the ux-brief §4 required states (ready / empty / error). */
  dataState?: MessagesDataMode;
}

/**
 * Cross-boundary Messaging (FR-27). Mounts the REAL shared `<ConversationView />`
 * over a mock thread whose participants are MIXED — an internal MDA user
 * (systemuser, aligns right) and the external workspace user (contact, aligns
 * left) — in ONE thread. This is the FR-27 headline: one governed thread that
 * spans the internal/external boundary. The viewer perspective is the internal
 * systemuser so both sides render as proper Teams-style bubbles; a contact has
 * no systemuserid and can never resolve as "mine" (faithful to FR-02/FR-18).
 */
export const MessagesSurface: React.FC<MessagesSurfaceProps> = ({ dataState = "ready" }) => {
  const s = useStyles();
  // New mock per data-state so ready/empty/error swap cleanly on re-render.
  const mock = React.useMemo(() => createMessagesMock(dataState), [dataState]);

  return (
    <div className={s.root}>
      <div className={s.heading}>
        <Title2>Messages</Title2>
        <Text className={s.subtle}>
          Secure conversation across the boundary — no email, nothing leaves the workspace.
        </Text>
        <span className={s.boundaryNote}>
          <PeopleTeamRegular aria-hidden="true" />
          <Text size={200}>
            {INTERNAL_USER_NAME} (internal) &amp; {EXTERNAL_CONTACT_NAME} (external) — one thread.
          </Text>
        </span>
      </div>

      <div className={s.viewFrame}>
        <ConversationView
          threadId={mock.threadId}
          title={mock.threadName}
          currentUserSystemUserId={mock.currentUserSystemUserId}
          authenticatedFetch={mock.authenticatedFetch}
          bffBaseUrl={mock.bffBaseUrl}
        />
      </div>
    </div>
  );
};
