/**
 * Q&A Assistant canned responses (FR-26).
 *
 * The prototype APPROXIMATES the Spaarke AI Assistant (`SprkChat`) with a
 * lightweight Fluent v9 chat surface — see AssistantPanel.tsx and the task
 * report for the real-vs-approximation rationale (SprkChat requires a live
 * session-create round-trip + SSE streaming + a large subcomponent graph that
 * is disproportionate for a throwaway visual-gate prototype). The UX this
 * validates — grounded answer + citation chip + a "submit request" action chip
 * — is the FR-26 headline.
 *
 * A grounded answer carries an optional `citationPolicyId` (a real `sprk_policy`
 * from policyData.ts — item 3 ↔ item 4 link) and/or an `action` chip that
 * launches the intake wizard (the surface-launch spine in production).
 */
import { NDA_POLICY_ID } from "./policyData";

export type AssistantAction = "submit-nda";

export interface AssistantAnswer {
  /** Grounded answer text. */
  text: string;
  /** A P&P policy this answer is grounded on (renders a citation chip). */
  citationPolicyId?: string;
  /** An action chip (e.g. launch the NDA intake wizard). */
  action?: AssistantAction;
  /** Chip label for the action. */
  actionLabel?: string;
}

/** Suggested opening prompts (shown before the first message). */
export const SUGGESTED_PROMPTS: string[] = [
  "How do I share a confidential document with an outside vendor?",
  "What's our remote-work policy?",
  "I need an NDA for a new vendor",
];

/**
 * Deterministic canned matcher — keyword-grounded so the reviewer sees a
 * plausible grounded answer + the right chip. Never a live LLM; canned by design.
 */
export function answerFor(question: string): AssistantAnswer {
  const q = question.toLowerCase();

  if (q.includes("nda") || (q.includes("vendor") && q.includes("new"))) {
    return {
      text:
        "Any third-party document exchange must happen under an executed NDA. I can start " +
        "an NDA request for you — upload the draft and I'll pre-fill the details, then it " +
        "routes to Legal for review.",
      citationPolicyId: NDA_POLICY_ID,
      action: "submit-nda",
      actionLabel: "Submit NDA request",
    };
  }

  if (q.includes("confidential") || q.includes("share") || q.includes("document")) {
    return {
      text:
        "Confidential and Privileged material may only be shared through the governed " +
        "workspace — never as an email attachment to an external party. Classify the " +
        "document first, and make sure an NDA is in place before sharing externally.",
      citationPolicyId: NDA_POLICY_ID,
      action: "submit-nda",
      actionLabel: "Start an NDA request",
    };
  }

  if (q.includes("remote") || q.includes("work from home") || q.includes("hybrid")) {
    return {
      text:
        "You can work remotely up to three days per week with manager approval. Company " +
        "devices and VPN are required, and confidential documents must stay off personal " +
        "cloud storage. Fully-remote arrangements need a policy exception through the Legal " +
        "Front Door.",
      citationPolicyId: "00000000-0000-0000-0000-0000000000f1",
    };
  }

  // Grounded fallback — still honest about grounding, still offers the request path.
  return {
    text:
      "I can answer questions grounded in your organization's published policies and help " +
      "you file a request. Try asking about NDAs, sharing confidential documents, or the " +
      "remote-work policy.",
    action: "submit-nda",
    actionLabel: "Submit NDA request",
  };
}
