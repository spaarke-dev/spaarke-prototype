/**
 * Daily Briefing /render fixture — mocked mixed-item corpus for the
 * spaarke-daily-update-service-r5 task-020 prototype harness.
 *
 * # Why this factory looks different from the other `_infra/seed/factories/*`
 *
 * Every other factory in this directory produces `SeedStore` records consumed
 * by `installXrmMock()` (i.e., fake Dataverse rows returned from
 * `Xrm.WebApi.retrieveMultipleRecords`). `Spaarke.DailyBriefing.Components`
 * does NOT read its briefing data via `Xrm.WebApi` — `useBriefingRender` calls
 * `POST /api/ai/daily-briefing/render` through `authenticatedFetch` (the BFF
 * AI endpoint), which is mocked instead via `installAuthMock({ routes })`
 * (see `_infra/mocks/auth.ts`). This factory therefore produces a
 * `NarrateResponse`-shaped JSON payload (the wire contract mirrored from
 * `Spaarke.DailyBriefing.Components/src/services/briefingService.ts`) rather
 * than `SeedStore` records. It is registered from `_infra/seed/index.ts`
 * alongside the Xrm-oriented factories for discoverability, and consumed by
 * the harness's `main.tsx` via an `installMocks({ auth: { routes: {...} } } )`
 * route override — see `projects/daily-briefing-r5-uat/src/main.tsx`.
 *
 * Per project constraint (root CLAUDE.md §11 / task 020 constraints): this
 * file does NOT import any type from the production
 * `Spaarke.DailyBriefing.Components` package — it re-declares the minimal
 * wire shape locally so the factory stays self-contained (matches the
 * "factories must be self-contained" anti-pattern rule in
 * prototype-harness-extend/SKILL.md).
 *
 * # Zero cross-item pairing (mirrors the task-016 mixed-item corpus intent)
 *
 * Task 016 (the FR-A7 briefing-accuracy eval family that this fixture was
 * meant to reuse verbatim) had not yet landed in the source repo when this
 * harness was scaffolded (TASK-INDEX.md: 016 status 🔲 not-started as of
 * 2026-07-08). This fixture was authored FOLLOWING THE SAME PRINCIPLE the
 * corpus asserts — every bullet's `narrative` / `primaryEntityName` /
 * `primaryEntityType` / `primaryEntityId` fields originate from the SAME
 * source item (no field is borrowed from a different item) — so the harness
 * is not misleading about what "correct" rendering looks like. When task 016
 * lands, prefer swapping this fixture for the real corpus (see
 * `harness-README.md` in the r5 project's `notes/design/` for the pointer).
 *
 * Realistic legal-domain content spans 5 channels + a 4-item High-Priority
 * section so task 021 (design iterations) has enough visual variety to work
 * with (multiple channel icons, badge states, overflow-menu density, etc.).
 */

// ---------------------------------------------------------------------------
// Local wire-shape declarations (self-contained — no production import)
// ---------------------------------------------------------------------------

export interface NarrativeBulletFixture {
  narrative: string;
  itemIds: string[];
  primaryEntityType: string;
  primaryEntityId: string;
  primaryEntityName: string;
}

export interface ChannelNarrationFixture {
  category: string;
  bullets: NarrativeBulletFixture[];
}

export interface HighPriorityItemFixture {
  entityType: string;
  entityId: string;
  name: string;
  dueDate?: string;
  highPriority: boolean;
  monitor: boolean;
  kindLabel: string;
  description?: string;
  action?: 'Overdue' | 'DueToday' | 'DueSoon' | 'Recent' | 'None';
  reason?: 'HighPriority' | 'Monitor' | 'Both' | '';
  modifiedOn?: string;
}

export interface TldrFixture {
  summary: string;
  keyTakeaways: string[];
  topAction: string;
  categoryCount: number;
  priorityItemCount: number;
}

export interface NarrateResponseFixture {
  tldr: TldrFixture;
  channelNarratives: ChannelNarrationFixture[];
  generatedAtUtc: string;
  highPriorityItems: HighPriorityItemFixture[];
}

// ---------------------------------------------------------------------------
// Stable fixture GUIDs — shared across channels + High Priority so the same
// item (e.g. the Smith v. Jones matter) resolves to the SAME record from
// multiple bullets, exercising the "open record" link consistently.
// ---------------------------------------------------------------------------

const MATTER_SMITH_ID = '11111111-1111-4111-a111-000000000001';
const MATTER_ACME_ID = '11111111-1111-4111-a111-000000000002';
const MATTER_MERIDIAN_ID = '11111111-1111-4111-a111-000000000003';
const MATTER_BRIGHT_HORIZONS_ID = '11111111-1111-4111-a111-000000000004';
const MATTER_COLE_TRUST_ID = '11111111-1111-4111-a111-000000000005';
const PROJECT_Q3_AUDIT_ID = '22222222-2222-4222-a222-000000000001';

const TODO_MOTION_TO_COMPEL_ID = '33333333-3333-4333-a333-000000000001';
const TODO_ENGAGEMENT_LETTER_ID = '33333333-3333-4333-a333-000000000002';
const TODO_DEPO_OUTLINE_ID = '33333333-3333-4333-a333-000000000003';
const TODO_REDLINE_REVIEW_ID = '33333333-3333-4333-a333-000000000004';
const TODO_FOLLOWUP_SETTLEMENT_ID = '33333333-3333-4333-a333-000000000005';
const TODO_KICKOFF_CALL_ID = '33333333-3333-4333-a333-000000000006';

const DOC_AMENDED_COMPLAINT_ID = '44444444-4444-4444-a444-000000000001';
const DOC_EXECUTED_NDA_ID = '44444444-4444-4444-a444-000000000002';

const EVENT_DEPOSITION_ID = '55555555-5555-4555-a555-000000000001';

// ---------------------------------------------------------------------------
// Relative-date helpers (kept relative to "now" so the fixture reads as
// current no matter when the harness is run).
// ---------------------------------------------------------------------------

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}

// ---------------------------------------------------------------------------
// Channels (5) — zero cross-item pairing: every bullet's narrative +
// primaryEntity* fields are destructured from ONE source item.
// ---------------------------------------------------------------------------

const CHANNEL_NARRATIVES: ChannelNarrationFixture[] = [
  {
    category: 'overdue-tasks',
    bullets: [
      {
        narrative: 'File motion to compel discovery responses — 3 days overdue — Smith v. Jones',
        primaryEntityName: 'Smith v. Jones — Wrongful Termination',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_SMITH_ID,
        itemIds: [TODO_MOTION_TO_COMPEL_ID],
      },
      {
        narrative: 'Send signature-ready engagement letter — 2 days overdue — Bright Horizons LLC',
        primaryEntityName: 'Bright Horizons LLC — Series B Financing',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_BRIGHT_HORIZONS_ID,
        itemIds: [TODO_ENGAGEMENT_LETTER_ID],
      },
    ],
  },
  {
    category: 'upcoming-tasks',
    bullets: [
      {
        narrative: 'Prepare deposition outline — due tomorrow — Meridian Health Regulatory Compliance Review',
        primaryEntityName: 'Meridian Health — Regulatory Compliance Review',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_MERIDIAN_ID,
        itemIds: [TODO_DEPO_OUTLINE_ID],
      },
      {
        narrative: 'Review redline of reorganization agreement — due in 4 days — Acme Co. Corporate Reorganization',
        primaryEntityName: 'Acme Co. — Corporate Reorganization',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_ACME_ID,
        itemIds: [TODO_REDLINE_REVIEW_ID],
      },
    ],
  },
  {
    category: 'documents',
    bullets: [
      {
        narrative: 'Amended Complaint filed by opposing counsel — Smith v. Jones',
        primaryEntityName: 'Smith v. Jones — Wrongful Termination',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_SMITH_ID,
        itemIds: [DOC_AMENDED_COMPLAINT_ID],
      },
      {
        narrative: 'Signed NDA received from counterparty — Bright Horizons LLC Series B Financing',
        primaryEntityName: 'Bright Horizons LLC — Series B Financing',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_BRIGHT_HORIZONS_ID,
        itemIds: [DOC_EXECUTED_NDA_ID],
      },
    ],
  },
  {
    category: 'matters',
    bullets: [
      {
        narrative: 'New matter opened — Cole Family Trust Estate Administration',
        primaryEntityName: 'Cole Family Trust — Estate Administration',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_COLE_TRUST_ID,
        itemIds: [MATTER_COLE_TRUST_ID],
      },
    ],
  },
  {
    category: 'to-dos',
    bullets: [
      {
        narrative: 'Follow up with client on settlement authority — Smith v. Jones',
        primaryEntityName: 'Smith v. Jones — Wrongful Termination',
        primaryEntityType: 'sprk_matter',
        primaryEntityId: MATTER_SMITH_ID,
        itemIds: [TODO_FOLLOWUP_SETTLEMENT_ID],
      },
      {
        narrative: 'Schedule kickoff call — Q3 Compliance Audit',
        primaryEntityName: 'Q3 Compliance Audit — Meridian Health',
        primaryEntityType: 'sprk_project',
        primaryEntityId: PROJECT_Q3_AUDIT_ID,
        itemIds: [TODO_KICKOFF_CALL_ID],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// High Priority section (4 items) — spans 4 different entity kinds and all
// 4 action/reason combinations so the badge + chip styling has real variety.
// ---------------------------------------------------------------------------

const HIGH_PRIORITY_ITEMS: HighPriorityItemFixture[] = [
  {
    entityType: 'sprk_matter',
    entityId: MATTER_SMITH_ID,
    name: 'Smith v. Jones — Wrongful Termination',
    dueDate: daysFromNow(-3),
    highPriority: true,
    monitor: false,
    kindLabel: 'Matter',
    description: 'Trial date set for August 2026; opposing counsel has filed 3 motions this week.',
    action: 'Overdue',
    reason: 'HighPriority',
    modifiedOn: daysFromNow(-1),
  },
  {
    entityType: 'sprk_event',
    entityId: EVENT_DEPOSITION_ID,
    name: 'Deposition — J. Meridian, CFO',
    dueDate: daysFromNow(0),
    highPriority: false,
    monitor: true,
    kindLabel: 'Event',
    description: 'Deposition scheduled for the Meridian Health compliance matter; prep materials due beforehand.',
    action: 'DueToday',
    reason: 'Monitor',
    modifiedOn: daysFromNow(-1),
  },
  {
    entityType: 'sprk_document',
    entityId: DOC_EXECUTED_NDA_ID,
    name: 'Bright Horizons LLC — Series B NDA (executed)',
    dueDate: daysFromNow(3),
    highPriority: true,
    monitor: true,
    kindLabel: 'Document',
    description: 'Fully executed NDA needs to be countersigned and returned within 5 business days.',
    action: 'DueSoon',
    reason: 'Both',
    modifiedOn: daysFromNow(-2),
  },
  {
    entityType: 'sprk_todo',
    entityId: TODO_ENGAGEMENT_LETTER_ID,
    name: 'Send signature-ready engagement letter',
    highPriority: false,
    monitor: true,
    kindLabel: 'To Do',
    description: "Client requested the engagement letter be finalized before Friday's kickoff call.",
    action: 'Recent',
    reason: 'Monitor',
    modifiedOn: daysFromNow(-0.2),
  },
];

// ---------------------------------------------------------------------------
// TL;DR — grounded in facts that trace back to the channels/high-priority
// items above (mirrors the "grounding round-trip" principle from the
// task-016 corpus design intent).
// ---------------------------------------------------------------------------

const TLDR: TldrFixture = {
  summary:
    'You have 9 open items across 5 channels today, including 2 overdue tasks and 4 high-priority records flagged for attention. Smith v. Jones remains the most active matter, with activity on both the litigation and document fronts.',
  keyTakeaways: [
    '2 overdue tasks need immediate action: the motion to compel in Smith v. Jones and the engagement letter for Bright Horizons LLC.',
    'Opposing counsel filed an Amended Complaint in Smith v. Jones — review before your next status call.',
    "Bright Horizons LLC's Series B NDA is fully executed and awaiting countersignature within 5 business days.",
    'A new matter, Cole Family Trust — Estate Administration, was opened and has no tasks assigned yet.',
  ],
  topAction: "File the motion to compel in Smith v. Jones — it's now 3 days overdue.",
  categoryCount: CHANNEL_NARRATIVES.length,
  priorityItemCount: HIGH_PRIORITY_ITEMS.length,
};

// ---------------------------------------------------------------------------
// Public factory
// ---------------------------------------------------------------------------

/**
 * Build the mocked `NarrateResponse` payload for the Daily Briefing
 * `/api/ai/daily-briefing/render` route mock. Pass the result to the
 * harness's `installMocks({ auth: { routes: { '/api/ai/daily-briefing/render': () => ... } } } )`
 * (see `projects/daily-briefing-r5-uat/src/main.tsx`).
 */
export function makeDailyBriefingMixedItemFixture(): NarrateResponseFixture {
  return {
    tldr: TLDR,
    channelNarratives: CHANNEL_NARRATIVES,
    generatedAtUtc: new Date().toISOString(),
    highPriorityItems: HIGH_PRIORITY_ITEMS,
  };
}
