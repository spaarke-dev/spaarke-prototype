import * as React from "react";
import { Link, Toast, ToastBody, ToastTitle, useToastController } from "@fluentui/react-components";
import { ACTIONS } from "../model/mockData";
import { containerFor, defaultValues } from "../model/derive";
import { matterById, nextDecisionId, useConsole } from "../model/store";

export const TOASTER_ID = "console-toaster";

/** Routes an action to its gate container (per the chosen decision surface) and reports results. */
export function useDecide() {
  const { state, dispatch } = useConsole();
  const { dispatchToast } = useToastController(TOASTER_ID);

  const viewRecord = (matterId: string, drId: string) =>
    dispatch({ type: "select-matter", matterId, tab: "decisions", highlight: drId });

  const start = (flagId: string, actionId: string, overrides: Record<string, string> = {}, by: "you" | "Assistant" = "you") => {
    const flag = state.flags.find((f) => f.id === flagId);
    if (!flag || flag.status !== "Open") return;
    const matter = matterById(state, flag.matterId);
    const action = ACTIONS[actionId];
    if (state.layout === "v2") {
      dispatch({ type: "review-open", flagId, actionId });
      return;
    }
    const values = { ...defaultValues(action, flag, matter), ...overrides };
    const container = containerFor(state.surface, action);
    if (container === "stage") {
      dispatch({ type: "stage", flagId, actionId, values, by });
      dispatchToast(
        <Toast>
          <ToastTitle action={<Link onClick={() => dispatch({ type: "set", patch: { reviewOpen: true } })}>Review & commit</Link>}>
            Staged — nothing has happened yet
          </ToastTitle>
          <ToastBody>{action.label} · Matter {matter.number}</ToastBody>
        </Toast>,
        { intent: "info" },
      );
      return;
    }
    dispatch({ type: "open-decision", flagId, actionId, container, values });
  };

  const commit = (flagId: string, actionId: string, values: Record<string, string>, alsoResolves: string[], stagedKey?: string) => {
    const flag = state.flags.find((f) => f.id === flagId)!;
    const drId = nextDecisionId(state);
    dispatch({ type: "commit", flagId, actionId, values, alsoResolves, stagedKey });
    if (state.review) return; // review mode confirms inline on the next item
    const n = 1 + (actionId === "dismiss" ? 0 : alsoResolves.length);
    dispatchToast(
      <Toast>
        <ToastTitle action={<Link onClick={() => viewRecord(flag.matterId, drId)}>View record</Link>}>
          Decision recorded · {drId}
        </ToastTitle>
        <ToastBody>
          {actionId === "dismiss" ? `${flagId} dismissed — reason recorded.` : `${n} ${n === 1 ? "flag" : "flags"} closed as Acted.`}
        </ToastBody>
      </Toast>,
      { intent: "success" },
    );
  };

  const reject = (flagId: string, actionId: string, reason: string, stagedKey?: string) => {
    const flag = state.flags.find((f) => f.id === flagId)!;
    const drId = nextDecisionId(state);
    dispatch({ type: "reject", flagId, actionId, reason, stagedKey });
    dispatchToast(
      <Toast>
        <ToastTitle action={<Link onClick={() => viewRecord(flag.matterId, drId)}>View record</Link>}>
          Rejection recorded · {drId}
        </ToastTitle>
        <ToastBody>Nothing executed. {flagId} stays open.</ToastBody>
      </Toast>,
      { intent: "warning" },
    );
  };

  return { start, commit, reject };
}

export function useToast() {
  const { dispatchToast } = useToastController(TOASTER_ID);
  return (title: string, body?: string, intent: "success" | "info" | "warning" = "info") =>
    dispatchToast(<Toast><ToastTitle>{title}</ToastTitle>{body && <ToastBody>{body}</ToastBody>}</Toast>, { intent });
}
