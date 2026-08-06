# External Access — Module-Host SPA — 2026-08

Mode-1 standalone UX experiment (spaarke-prototype). The interactive **north-star
base** for the External Access Platform R2 P0 phase. Tasks 003 / 004 extend this
experiment (Legal Front Door intake, admin grant/revoke) — keep the folder and
component names stable.

## Hypothesis

R1's single Outside-Counsel SPA generalizes into **one shell** whose home is an
entitlement-gated **card launcher** (only entitled modules shown) plus a browser
**realm chooser** — validated against the shared component library, in light,
dark, and Teams themes, before any production code is written (spec FR-01/02/03,
ux-brief §1).

## Surfaces (ux-brief §3)

| Surface | What it shows | Shared components (real, not hand-rolled) |
|---|---|---|
| **Shell chrome** | Header (logo mark, `ThemeToggle`, user menu) + breadcrumb light-nav; reproduces R1 `AppHeader`/`NavigationBar` look. Teams-embedded hides redundant chrome. | `ThemeToggle` (`@spaarke/ui-components`) |
| **Card launcher** | M365-waffle grid of entitlement-gated module cards; loading / empty / error states. | `ActionCardRow` + `ActionCard` (`@spaarke/ui-components`) |
| **Realm chooser** | Browser sign-in: explicit "My organization / Partner". Teams host = silent SSO, chooser suppressed. | Fluent v9 `Button`/`Card` |

The three real production primitives are consumed via **narrow source-path Vite
aliases** (`vite.config.ts`) that point at this worktree's
`Spaarke.UI.Components/src`, deliberately avoiding the heavy bare barrel.

## Legal Front Door surfaces (task 003 — ux-brief §3)

Reached by launching the **Legal Front Door** card on the home launcher (or the
"Legal Front Door (module)" surface toggle). All four Front Door surfaces live in
`src/components/frontdoor/` and every dialog is a **real `SprkModal` preset**
(ADR-050) — aliased the same narrow way as the launcher primitives; nothing is
hand-rolled.

| Surface | Interaction | SprkModal preset used |
|---|---|---|
| **Typed intake** | Multi-step: pick type → typed form → review → confirmation. NDA submit routes through a confirmation. | **`WizardModal`** (+ **`ConfirmModal`** on NDA submit) |
| **Single-step intake** | Quick P&P request — one form, no wizard. | **`FormModal`** |
| **My requests** | `DataGrid` + status `Badge`; row → read-only detail with the NDA/P&P **status timeline** + document preview. Filtered `requester == caller` (FR-17). | **`PreviewModal`** (submitted doc) |
| **Document upload** | Inline drop/pick → explicit progress → success/error (induced-failure toggle). Reproduces the R1 `DocumentUploadPage` look. | **`BrowseModal`** (pick existing library doc) |
| **NDA workflow status** | Read-only timeline Submitted → In review → Approved → **Ready for signature**. STOPS there — e-sign deferred (FR-15). | — (presentational) |

**Data**: mirrors the task-002 seed shapes (`_infra/seed/factories/sprk_servicerequest.ts`
+ `presets/external-access-r2-personas.ts`) locally in `src/frontDoorData.ts` —
same field names + GUIDs. See that file's header for why it mirrors rather than
imports (Vite `fs.allow`/root isolation for a throwaway prototype). Sam Rivera
owns 3 requests, Priya Nair owns 1; the **requester == caller** filter makes
Priya's row invisible to Sam and vice-versa.

**Front Door state toggles** (left rail, shown when the Front Door surface is
active): caller persona (Sam / Priya — proves FR-17 isolation) · screen (My
requests / Upload) · my-requests data state (ready / loading / empty / error) ·
unentitled-denied · induce-upload-failure. Dark / Teams theme / narrow width /
keyboard are driven by the existing global toggles and apply to the modals too.

## R2 Scope Amendment — five new surfaces (FR-23–27) — what the owner should look at

The owner approved five additional R2 capabilities (`review-additions-analysis.md`;
spec FR-23–FR-27). Each is built into this prototype for the **task-004 visual
gate**. All are reachable from the home launcher (new cards) **and** as direct
surface toggles in the left rail. Every dialog is a real `SprkModal` preset; the
messaging surface mounts the **real** shared `ConversationView`.

| # | Surface (launcher card / rail) | What to look at | Shared component (real, not hand-rolled) |
|---|---|---|---|
| **1. NDA auto-fill (FR-23)** | Legal Front Door → **New request** → pick NDA | **Reordered flow**: type → **upload document** → **"AI analyzing document…"** → **details PRE-FILLED** with a **per-field confidence badge** (`Auto-filled · 94%`), every field **editable** (edit flips the badge to "Edited by you"). Flip **"NDA wizard: low-confidence AI"** in the rail → the **manual-fallback `MessageBar`** ("couldn't auto-fill — complete manually") + empty editable fields. Mirrors `MatterPreFillService` → `PreFillResponse {fields, confidence, prefilledFields[]}`. | **`WizardModal`** + **`ConfirmModal`** |
| **2. Feedback loop (FR-24)** | Legal Front Door → My requests → open **"NDA — Fabrikam design partnership" (SR-1019)** | **"Legal's response"** section: decision **`Badge`** (Approved / Needs info / Rejected), response text, **downloadable response documents** (distinct from the submitted doc) opened in a `PreviewModal`, and a **"📧 Emailed to you"** indicator. Isolation intact — it's Sam's row; switch caller to Priya and it disappears (FR-17). | **`PreviewModal`** |
| **3. Policy library (FR-25 "both")** | **Policy Library** card / rail | **Browse** a list of mock `sprk_policy` records (title / category / version / effective date / status) → **read** a policy's full content in an in-surface reader. **AND** the existing **request** path is kept — **"Request a policy"** opens the shared `FormModal`. Rail toggles: data state (ready/loading/empty/error) + unentitled. | Fluent v9 `Card` list + **`FormModal`** (request) |
| **4. Q&A assistant (FR-26)** | **Ask Legal** card / rail | Chat: ask a question → a **grounded answer** with a **citation chip** to a real P&P policy (opens it in a `PreviewModal`) and a **"Submit NDA request" chip** that **launches the intake `WizardModal`**. Suggested-prompt chips on the empty state; **"Induce error answer"** rail toggle for the error state. **⚠️ APPROXIMATION** — see Decisions below. | approximated chat + **`PreviewModal`** + **`WizardModal`** |
| **5. Cross-boundary messaging (FR-27)** | **Messages** card / rail | The **real shared `ConversationView`** over a **mixed-participant thread**: an internal MDA user (`systemuser`, right-aligned bubbles) **and** the external workspace user (`contact`, left-aligned) in **one governed thread**. Type + send (the real send path via a mock BFF); rail toggles ready / empty / error. | **`ConversationView`** (`@spaarke/ui-components`) |

**Required-states sweep for the new surfaces**: the left rail exposes the applicable
ux-brief §4 states per surface (loading / empty / error / unentitled + the FR-23
low-confidence and FR-26 error inducers). Dark mode, Teams theme, narrow width, and
keyboard-only are driven by the existing global toggles and apply to all five.

## State toggles (ux-brief §4 required-states checklist)

The left **Prototype controls** rail (prototype scaffolding, not a production
surface) flips every applicable state:

- **Surface**: Home (shell + launcher) · Launcher only · Realm chooser
- **Entitlement scenario**: `A + B` (module C absent) · all · none → **empty-state** · **loading** · **error**
- **Theme family**: Web · **Teams** · **Teams high-contrast** (light/dark comes from the header `ThemeToggle`)
- **Teams host**: hides redundant chrome + suppresses the realm chooser (silent SSO)
- **Narrow**: Teams personal-tab width (reflow, no horizontal overflow)
- **Keyboard-only**: Tab through — visible focus rings on cards, buttons, toggle
- **Dark mode**: the header `ThemeToggle` (sun/moon)

All surfaces use Fluent v9 semantic tokens only — **zero hardcoded hex/RGB**
(ADR-021).

> Note: the shared `ThemeToggle` uses the production `applyMdaTheme` behavior,
> which appends a dark-mode URL flag and reloads once when toggling. Harness
> selections are persisted to `sessionStorage`, so they survive that reload.

## How to run

```bash
cd c:/code_files/spaarke-prototype/projects/2026-08-external-access-module-host
npm install --legacy-peer-deps --no-audit --no-fund
npm run dev      # → http://localhost:5175
```

Build check: `npm run build`.

The `@spaarke/*` aliases are pinned to
`c:/code_files/spaarke-wt-SPA-external-access-platform-r2` in `vite.config.ts`
and `tsconfig.json`; no `SPAARKE_REPO_ROOT` env var is needed.

## Status

- [x] Initial scaffold
- [x] Design draft v1 (shell + launcher + realm chooser, all §4 states)
- [ ] Stakeholder review
- [ ] Signed off as visual contract for production implementation (P1/P3)
- [ ] Production code merged

## Decisions

- **Consume real shared primitives** (`ActionCard`/`ActionCardRow`/`ThemeToggle`)
  via narrow aliases rather than hand-rolling — §11 shared-library mandate.
- **One "Teams host" flag** drives three behaviors at once: chrome hiding,
  realm-chooser suppression, and (with Theme family = Teams) theme parity.
- **Entitlement-honest launcher**: module C (E-Billing) is never rendered for a
  caller entitled only to A+B — no disabled teasers (ux-brief §1.5 / FR-02).
- **All Front Door dialogs are real `SprkModal` presets** (WizardModal /
  FormModal / ConfirmModal / PreviewModal / BrowseModal), aliased narrowly — no
  hand-rolled modal/stepper (ADR-050, §11). The upload **dropzone** is composed
  from Fluent primitives (styled div + Button + ProgressBar + MessageBar), which
  is not a dialog/modal — it reproduces the R1 `DocumentUploadPage` look without
  importing its MSAL/BFF-bound route.
- **Seed mirrored, not imported**: `src/frontDoorData.ts` copies the task-002
  field names + GUIDs so the `requester == caller` demo is faithful while keeping
  the module graph inside this experiment's Vite root (throwaway prototype).
- **Messages mounts the REAL `ConversationView`** (FR-27), not an approximation:
  it is context-agnostic (ADR-012/ADR-028) — all I/O flows through an injected
  `authenticatedFetch` + `bffBaseUrl`, so `src/messagesMock.ts` supplies a mock
  BFF (`/messages`, `/unread-count`, `/send`, `DELETE`) with wire shapes mirroring
  the BFF `ThreadMessageDto`/`ThreadReadResult` records field-for-field. One narrow
  dep was added — **`dompurify`** (the shared `MessageBubble` → `sanitizeEmailHtml`
  imports it); a `dompurify` Vite alias pins the shared source's bare import to this
  project's copy. Viewer perspective is the internal `systemuser` so both sides
  render as proper bubbles (a `contact` has no `systemuserid` → never "mine",
  faithful to FR-02/FR-18).
- **Assistant is an APPROXIMATION** (FR-26) — the ONE §11-sanctioned substitution.
  The real shared `SprkChat` needs a live session-create round-trip + SSE streaming
  (`useSseStream`) + a large subcomponent graph, disproportionate for a throwaway
  visual-gate prototype; the task explicitly permits approximating it. `AssistantPanel.tsx`
  reproduces the UX that matters for the gate (grounded answer + citation chip +
  submit-request chip) with lightweight Fluent v9 primitives, and reuses the **real**
  `PreviewModal` (citation) + `WizardModal` (NDA action). Everything else in this
  prototype mounts real shared components.

## Reference

- Started from: blank Mode-1 scaffold (via `prototype-experiment-init`)
- North-star: `spaarke-SPA-external-access-platform-r2/notes/ux-brief.md`
- R1 look reproduced from `external-spa` `AppHeader.tsx` / `NavigationBar.tsx`
- Production target: R2 P1/P3 frontend (to be filled in when it graduates to Mode 2)
```
