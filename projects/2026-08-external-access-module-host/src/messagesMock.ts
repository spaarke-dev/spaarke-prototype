/**
 * Cross-boundary Messaging mock (FR-27).
 *
 * The Messages surface mounts the REAL shared `<ConversationView />`
 * (`@spaarke/ui-components`), which is context-agnostic (ADR-012 / ADR-028): all
 * network I/O flows through an injected `authenticatedFetch` + `bffBaseUrl`. This
 * module supplies a mock `authenticatedFetch` that answers the three endpoints
 * `ConversationView` (via `useThreadPoll` + `sendTimelineMessage`) calls:
 *   - GET  /api/communications/threads/{id}/messages       → IThreadReadResultDto
 *   - GET  /api/communications/threads/{id}/unread-count   → IUnreadCountResultDto
 *   - POST /api/communications/send                        → { communicationId }
 *   - DELETE /api/communications/{id}                      → 204 (soft-delete)
 *
 * The mock thread is the FR-27 headline: ONE thread with MIXED participants — an
 * internal MDA user (a `systemuser`, has a `sentBy` systemuserid) and the external
 * workspace user (a `contact`, `sentBy: null`). We render from the INTERNAL user's
 * perspective (`currentUserSystemUserId` = the systemuser id) so both sides show as
 * proper Teams-style bubbles: the internal user's messages align right ("mine"),
 * the external contact's align left ("others"). A contact can never resolve as
 * "mine" (no systemuserid) — faithful to the real identity model (FR-02/FR-18).
 *
 * Wire shapes mirror the BFF `ThreadMessageDto` / `ThreadReadResult` records
 * field-for-field (see communicationTimelineApi.ts). Choice ints:
 *   CommunicationType.Message = 100000004 (chat bubble) · BodyFormat.PlainText = 100000000
 *   Direction Incoming = 100000000 / Outgoing = 100000001 · Privilege None = 100000000
 */

export const MSG_BFF_BASE = "https://mock.local";

/** Internal MDA user (systemuser) — the viewer perspective; their bubbles align right. */
export const INTERNAL_USER_SYSTEMUSERID = "00000000-0000-0000-0000-0000000000a1";
export const INTERNAL_USER_NAME = "Alex Chen (Legal Ops)";

/** External workspace user (contact) — no systemuserid; their bubbles align left. */
export const EXTERNAL_CONTACT_NAME = "Dana Okafor (Outside counsel)";

const THREAD_ID = "00000000-0000-0000-0000-0000000000c1";
const THREAD_NAME = "Northwind NDA — Dana Okafor (external)";

const COMM_TYPE_MESSAGE = 100000004;
const BODY_FORMAT_TEXT = 100000000;
const DIR_INCOMING = 100000000;
const DIR_OUTGOING = 100000001;
const PRIV_NONE = 100000000;

interface MockDto {
  messageId: string;
  body: string | null;
  bodyFormat: number | null;
  communicationType: number | null;
  from: string | null;
  subject: string | null;
  to: string[];
  direction: number | null;
  sentBy: string | null;
  sentByName: string | null;
  sentAt: string | null;
  createdOn: string | null;
  inReplyTo: string | null;
  privilege: number;
  isInternalOnly: boolean;
  isPrivate: boolean;
  attachments: never[];
}

const MIN = 60_000;

function seedMessages(): MockDto[] {
  const base = Date.now() - 90 * MIN;
  const at = (offsetMin: number) => new Date(base + offsetMin * MIN).toISOString();

  const external = (id: string, body: string, offset: number): MockDto => ({
    messageId: id,
    body,
    bodyFormat: BODY_FORMAT_TEXT,
    communicationType: COMM_TYPE_MESSAGE,
    from: "dana.okafor@partner-firm.example",
    subject: null,
    to: [],
    direction: DIR_INCOMING,
    sentBy: null, // contact → no systemuserid → always "others" (left)
    sentByName: EXTERNAL_CONTACT_NAME,
    sentAt: at(offset),
    createdOn: at(offset),
    inReplyTo: null,
    privilege: PRIV_NONE,
    isInternalOnly: false,
    isPrivate: false,
    attachments: [],
  });

  const internal = (id: string, body: string, offset: number): MockDto => ({
    messageId: id,
    body,
    bodyFormat: BODY_FORMAT_TEXT,
    communicationType: COMM_TYPE_MESSAGE,
    from: "alex.chen@contoso.example",
    subject: null,
    to: [],
    direction: DIR_OUTGOING,
    sentBy: INTERNAL_USER_SYSTEMUSERID, // systemuser → "mine" (right)
    sentByName: INTERNAL_USER_NAME,
    sentAt: at(offset),
    createdOn: at(offset),
    inReplyTo: null,
    privilege: PRIV_NONE,
    isInternalOnly: false,
    isPrivate: false,
    attachments: [],
  });

  return [
    internal(
      "00000000-0000-0000-0000-0000000000c2",
      "Hi Dana — welcome to the workspace. I've shared the Northwind NDA draft with you here so we can keep everything in one thread.",
      0,
    ),
    external(
      "00000000-0000-0000-0000-0000000000c3",
      "Thanks Alex. Got it. One question on clause 4 — is the confidentiality term two years or three?",
      6,
    ),
    internal(
      "00000000-0000-0000-0000-0000000000c4",
      "Good catch. It should be three years to match our standard. I'll mark it and send back a revised draft shortly.",
      9,
    ),
    external(
      "00000000-0000-0000-0000-0000000000c5",
      "Perfect. Once that's updated I think we're ready to route it for signature on our side.",
      14,
    ),
    internal(
      "00000000-0000-0000-0000-0000000000c6",
      "Great — revised draft is in. Let me know if clause 4 now reads correctly and I'll move it to Ready for signature.",
      18,
    ),
  ];
}

let guidSeq = 0xd100;
function newGuid(): string {
  const n = (guidSeq++).toString(16).padStart(12, "0");
  return `d0000000-0000-4000-8000-${n}`;
}

export interface MessagesMock {
  authenticatedFetch: (url: string, init?: RequestInit) => Promise<Response>;
  bffBaseUrl: string;
  threadId: string;
  threadName: string;
  currentUserSystemUserId: string;
}

/** Drives the ux-brief §4 required states via the mock's responses. */
export type MessagesDataMode = "ready" | "empty" | "error";

/**
 * Creates an isolated mock with its own thread state so re-mounting the surface
 * starts clean (no cross-mount accumulation). Sends append a "mine" message that
 * the next poll surfaces — demonstrating the live send path end-to-end. `mode`
 * swaps the seed for the empty/error states ConversationView renders itself.
 */
export function createMessagesMock(mode: MessagesDataMode = "ready"): MessagesMock {
  let messages = mode === "ready" ? seedMessages() : [];

  const json = (body: unknown, status = 200): Response =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });

  const authenticatedFetch = async (url: string, init?: RequestInit): Promise<Response> => {
    const method = (init?.method ?? "GET").toUpperCase();
    const parsed = new URL(url);
    const path = parsed.pathname;

    // Error state: every read fails → ConversationView renders its error state.
    if (mode === "error" && method === "GET") {
      return new Response(
        JSON.stringify({ title: "Service unavailable", detail: "The conversation service didn't respond." }),
        { status: 503, headers: { "content-type": "application/problem+json" } },
      );
    }

    // GET messages (full load or delta by ?since=)
    if (method === "GET" && path.endsWith("/messages")) {
      const since = parsed.searchParams.get("since");
      const page = since ? messages.filter((m) => (m.createdOn ?? "") > since) : messages;
      return json({ threadId: THREAD_ID, name: THREAD_NAME, messages: page, count: page.length });
    }

    // GET unread-count
    if (method === "GET" && path.endsWith("/unread-count")) {
      return json({ threadId: THREAD_ID, since: parsed.searchParams.get("since"), unreadCount: 0 });
    }

    // POST send → append a "mine" (internal) message, return communicationId
    if (method === "POST" && path.endsWith("/send")) {
      let body = "";
      try {
        const parsedBody = JSON.parse(String(init?.body ?? "{}")) as { body?: string };
        body = parsedBody.body ?? "";
      } catch {
        /* ignore */
      }
      const now = new Date().toISOString();
      messages = [
        ...messages,
        {
          messageId: newGuid(),
          body,
          bodyFormat: BODY_FORMAT_TEXT,
          communicationType: COMM_TYPE_MESSAGE,
          from: "alex.chen@contoso.example",
          subject: null,
          to: [],
          direction: DIR_OUTGOING,
          sentBy: INTERNAL_USER_SYSTEMUSERID,
          sentByName: INTERNAL_USER_NAME,
          sentAt: now,
          createdOn: now,
          inReplyTo: null,
          privilege: PRIV_NONE,
          isInternalOnly: false,
          isPrivate: false,
          attachments: [],
        },
      ];
      return json({ communicationId: newGuid() });
    }

    // DELETE message (soft-delete)
    if (method === "DELETE" && path.includes("/api/communications/")) {
      const id = decodeURIComponent(path.split("/").pop() ?? "");
      messages = messages.filter((m) => m.messageId !== id);
      return new Response(null, { status: 204 });
    }

    return json({ error: "unhandled mock route", path }, 404);
  };

  return {
    authenticatedFetch,
    bffBaseUrl: MSG_BFF_BASE,
    threadId: THREAD_ID,
    threadName: THREAD_NAME,
    currentUserSystemUserId: INTERNAL_USER_SYSTEMUSERID,
  };
}
