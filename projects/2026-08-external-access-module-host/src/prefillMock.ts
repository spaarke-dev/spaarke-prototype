/**
 * AI pre-fill mock (FR-23).
 *
 * MIRRORS the real `MatterPreFillService` / `IWorkspacePrefillAi` contract the
 * review-additions analysis names: upload → extract structured fields →
 * `PreFillResponse { fields, confidence, prefilledFields[] }`. Field names +
 * the per-field confidence + the `unclassifiable` (low-confidence) escape are
 * kept faithful so the wizard UX transfers to the production endpoint (a
 * broker-only external pre-fill endpoint on the CIAM plane).
 *
 * Canned by design — no live model. The reviewer sees a plausible extraction
 * with per-field confidence and the manual-fallback path.
 */

export interface PreFillFieldResult {
  /** Extracted value. */
  value: string;
  /** Confidence in [0, 1]. */
  confidence: number;
}

export interface PreFillResponse {
  /** Extracted fields, keyed by the intake form field name. */
  fields: Partial<Record<"title" | "counterparty" | "description", PreFillFieldResult>>;
  /** Names of fields that were auto-filled (mirror of the real `prefilledFields[]`). */
  prefilledFields: string[];
  /** Aggregate confidence across the document. */
  overallConfidence: number;
  /** True when the document couldn't be classified/extracted → manual fallback. */
  unclassifiable: boolean;
}

/** Confidence band for the per-field indicator (semantic, no hex — ADR-021). */
export type ConfidenceBand = "high" | "medium" | "low";

export function confidenceBand(confidence: number): ConfidenceBand {
  if (confidence >= 0.85) return "high";
  if (confidence >= 0.6) return "medium";
  return "low";
}

export function confidencePercent(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

/**
 * Simulated extraction. Resolves after a short delay so the "AI analyzing
 * document…" state is visible. When `lowConfidence` is set, returns the
 * `unclassifiable` path (no fields, manual fallback) — the FR-23 low-confidence
 * requirement.
 */
export function mockPreFill(fileName: string, lowConfidence: boolean): Promise<PreFillResponse> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      if (lowConfidence) {
        resolve({
          fields: {},
          prefilledFields: [],
          overallConfidence: 0.31,
          unclassifiable: true,
        });
        return;
      }

      // Derive a plausible counterparty from the file name for a realistic feel.
      const stem = fileName.replace(/\.[a-z0-9]+$/i, "");
      const guessedParty =
        /northwind/i.test(stem) ? "Northwind Traders" :
        /fabrikam/i.test(stem) ? "Fabrikam, Inc." :
        /contoso/i.test(stem) ? "Contoso Ltd." :
        "Acme Corporation";

      resolve({
        fields: {
          title: { value: `Mutual NDA — ${guessedParty}`, confidence: 0.94 },
          counterparty: { value: guessedParty, confidence: 0.88 },
          description: {
            value:
              "Mutual non-disclosure agreement for a vendor evaluation. Two-way confidentiality, " +
              "three-year term. Extracted from the uploaded draft — please review before submitting.",
            confidence: 0.72,
          },
        },
        prefilledFields: ["title", "counterparty", "description"],
        overallConfidence: 0.85,
        unclassifiable: false,
      });
    }, 1100);
  });
}
