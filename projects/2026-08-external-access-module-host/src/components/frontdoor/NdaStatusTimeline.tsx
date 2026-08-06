import * as React from "react";
import { makeStyles, tokens, Text } from "@fluentui/react-components";
import {
  CheckmarkCircle20Filled,
  Circle20Filled,
  Circle20Regular,
} from "@fluentui/react-icons";
import {
  NDA_TIMELINE,
  PP_TIMELINE,
  REQUEST_STATUS,
  REQUEST_STATUS_LABEL,
  REQUEST_TYPE,
} from "../../frontDoorData";

const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalXS },
  caption: { color: tokens.colorNeutralForeground3 },
  step: {
    display: "flex",
    alignItems: "flex-start",
    gap: tokens.spacingHorizontalM,
    minHeight: "44px",
  },
  rail: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    alignSelf: "stretch",
  },
  connector: {
    width: tokens.strokeWidthThick,
    flexGrow: 1,
    minHeight: "16px",
    backgroundColor: tokens.colorNeutralStroke2,
  },
  connectorDone: { backgroundColor: tokens.colorBrandStroke1 },
  iconDone: { color: tokens.colorBrandForeground1 },
  iconCurrent: { color: tokens.colorBrandForeground1 },
  iconPending: { color: tokens.colorNeutralForeground4 },
  labelWrap: {
    display: "flex",
    flexDirection: "column",
    paddingBottom: tokens.spacingVerticalM,
  },
  labelCurrent: { fontWeight: tokens.fontWeightSemibold },
  labelPending: { color: tokens.colorNeutralForeground3 },
  metaNote: {
    marginTop: tokens.spacingVerticalS,
    color: tokens.colorNeutralForeground3,
    fontStyle: "italic",
  },
});

export interface NdaStatusTimelineProps {
  /** Request type — selects the NDA vs P&P workflow. */
  requestType: number;
  /** Current status of the request (its position in the workflow). */
  currentStatus: number;
}

/**
 * Read-only status timeline (ux-brief §3 "NDA workflow status"). Composes Fluent
 * primitives (icons + tokenized rail) — NOT a dialog, NOT hand-rolled chrome.
 *
 * FR-15: the NDA workflow STOPS at "Ready for signature". There is deliberately
 * no e-signature / signing step — the `NDA_TIMELINE` array itself ends there, so
 * the timeline cannot render one. The submitter only ever watches status; they
 * never act on it here.
 */
export const NdaStatusTimeline: React.FC<NdaStatusTimelineProps> = ({
  requestType,
  currentStatus,
}) => {
  const s = useStyles();
  const timeline = requestType === REQUEST_TYPE.NDA ? NDA_TIMELINE : PP_TIMELINE;
  const currentIdx = timeline.indexOf(currentStatus);

  return (
    <div>
      <Text size={200} className={s.caption}>
        Read-only status. Your request moves through review below — you&apos;ll be
        notified at each step.
      </Text>
      <div className={s.root} role="list" aria-label="Request status timeline">
        {timeline.map((status, i) => {
          const done = currentIdx >= 0 && i < currentIdx;
          const isCurrent = i === currentIdx;
          const Icon = done
            ? CheckmarkCircle20Filled
            : isCurrent
              ? Circle20Filled
              : Circle20Regular;
          const iconClass = done
            ? s.iconDone
            : isCurrent
              ? s.iconCurrent
              : s.iconPending;
          const isLast = i === timeline.length - 1;
          return (
            <div key={status} className={s.step} role="listitem">
              <div className={s.rail}>
                <Icon className={iconClass} aria-hidden="true" />
                {!isLast && (
                  <div
                    className={`${s.connector} ${done ? s.connectorDone : ""}`}
                  />
                )}
              </div>
              <div className={s.labelWrap}>
                <Text
                  className={
                    isCurrent ? s.labelCurrent : !done ? s.labelPending : undefined
                  }
                >
                  {REQUEST_STATUS_LABEL[status]}
                  {isCurrent ? " · current" : ""}
                </Text>
                {status === REQUEST_STATUS.ReadyForSignature && (
                  <Text size={200} className={s.metaNote}>
                    E-signature is handled outside this workspace (deferred, FR-15).
                  </Text>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
