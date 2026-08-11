/**
 * email-communication-intelligence-r2-uat — Pillar E reconciliation flow (v4).
 *
 * v4 feedback pass (owner, 2026-08-05):
 *  1  drop the confusing "normalized reader" tag
 *  2  reader looks like an EMAIL (address block → subject → body)
 *  3  attachment looks like a DOCUMENT (page card)
 *  4  "Open original" .eml + file links → overlay preview modal
 *  5  more breathing room in field cards
 *  6  fields are manually editable (override the matched value)
 *  7  tasks add Status + Completed date (create AND complete in one session)
 *  8  tasks have an editable Description
 *  9  Assigned-to is a lookup (dropdown)
 *  10 "+ New task" → overlay create-task form (ad hoc)
 *  11 "Save & confirm" → explicit saved confirmation
 *  12 "Undo changes" before save (e.g. un-associate, leave on the list)
 *  13 partial reconciliation stays on the list with a "what's left" indicator
 *
 * v5 layout pass (owner, 2026-08-10) — see notes/pillar-e-reconciliation-ux-requirements.md §A:
 *  A4 larger modal (more real estate for email + attachments)
 *  A5 modern thin scrollbar (reader + tab panels)
 *  A6 50/50 left/right with a horizontal manual drag-resize splitter
 *  A1 standard modal · A2 shared UI components · A3 Fluent-compliant (production build)
 *
 * v6 UAT round-2 pass (owner, 2026-08-11) — see notes/pillar-e-reconciliation-ux-requirements.md §E:
 *  E1a  Related-to: rename "Create new & link" → "New record"
 *  E1b  Related-to: "New record" → Quick Start modal → mock wizard → new candidate added to the list, confirmable (modal-on-modal)
 *  E2a  Fields: rename "Accept & write" → "Accept"
 *  E2b  Fields: editable control matches the field type (date picker / lookup affordance / text)
 *  E2c  Fields: full-width "Update other fields" → mock record-form modal for the confirmed record (modal-on-modal)
 *  E3a  Tasks: rename proposal "Confirm & create" → "Create"
 *  E3b  Tasks: Assigned-to build-note only (OOB advanced-find side-pane in production; not mocked)
 *
 * Production still swaps: shell → SprkModal/BrowseModal (size xl/full) · reader → TipTap +
 * CitationResolver · Related-to → EmailConnectionsReview · split → PanelSplitter · scroll → ModalScrollArea.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import * as React from "react";
import {
  makeStyles, tokens, webLightTheme, Title3, Caption1, Body1, Badge, Button, Divider,
  Dialog, DialogSurface, TabList, Tab, Field, Input, Textarea, Dropdown, Option,
  MessageBar, MessageBarBody, Link,
} from "@fluentui/react-components";
import {
  PersonQuestionMark20Regular, CheckmarkCircle20Filled, ChevronLeft20Regular, ChevronRight20Regular,
  Dismiss20Regular, ArrowExpand20Regular, DocumentText16Regular, Attach16Regular, Open16Regular, Add16Regular,
  Search16Regular,
} from "@fluentui/react-icons";
import { DataGrid } from "@spaarke/ui-components/DataGrid";
import { FormModal } from "@spaarke/ui-components/FormModal";
import { WizardModal } from "@spaarke/ui-components/WizardModal";

const STATUS: Record<number, { label: string; color: "success" | "warning" | "danger" | "informative" }> = {
  100000000: { label: "Resolved", color: "success" }, 100000001: { label: "Pending review", color: "warning" },
  100000003: { label: "Suggested", color: "informative" }, 100000004: { label: "Ambiguous", color: "danger" },
};
const USERS = ["J. Marlowe", "R. Okoye", "P. Anand", "S. Okoye", "Unassigned"];
const TASK_STATUS = ["Not started", "In progress", "Completed"];
// (E1b) Quick Start wizard choices — each synthesizes a candidate of the given entity type.
const WIZARD_CHOICES = [
  { label: "Create Matter", typeLabel: "Matter", entity: "sprk_matter" },
  { label: "Create Project", typeLabel: "Project", entity: "sprk_project" },
  { label: "Create Service Request", typeLabel: "Service Request", entity: "sprk_servicerequest" },
];

interface Citation { source: string; para: number; quoted: string; label: string }
const slug = (x: string) => x.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
const anchorId = (c: Pick<Citation, "source" | "para">) => c.source === "body" ? `read-body-${c.para}` : `read-att-${slug(c.source)}-${c.para}`;

interface Candidate { name: string; entity: string; confidence: number }
function candidatesFor(item: any): Candidate[] {
  try {
    const doc = JSON.parse(item?.sprk_associationprovenance ?? "null");
    const cands: Candidate[] = (doc?.candidates ?? []).filter((c: any) => c?.targetName)
      .map((c: any) => ({ name: c.targetName, entity: c.targetEntity, confidence: c.reinforcedConfidence ?? 0 }));
    const byName = new Map<string, Candidate>();
    for (const c of cands) if (!byName.has(c.name) || byName.get(c.name)!.confidence < c.confidence) byName.set(c.name, c);
    return [...byName.values()].sort((a, b) => b.confidence - a.confidence).slice(0, 3);
  } catch { return []; }
}

interface Attachment { name: string; paras: string[] }
interface FieldProp { field: string; current: string; proposed: string; confidence: number; cite: Citation }
interface TaskForm { name: string; description: string; baseDate: string; dueDate: string; finalDueDate: string; assignedTo: string; status: string; completedDate: string }
interface TaskProp extends TaskForm { confidence: number; cite: Citation }
interface Doc { triage: string; from: string; to: string; cc: string; bodyParas: string[]; attachments: Attachment[]; fields: FieldProp[]; tasks: TaskProp[] }
const emptyTask = (): TaskForm => ({ name: "", description: "", baseDate: "", dueDate: "", finalDueDate: "", assignedTo: "Unassigned", status: "Not started", completedDate: "" });

function docFor(item: any): Doc {
  const subj = String(item?.sprk_subject ?? "").toLowerCase();
  const base = { from: item?.sprk_from ?? "", to: item?.sprk_to ?? "intake@spaarke.com", cc: "" };
  if (subj.includes("nda") || subj.includes("acquisition")) {
    const att = "Henderson-NDA-v3.docx";
    return { ...base, cc: "paralegal@spaarke.com",
      triage: "High priority · Deal correspondence · long negotiation thread with four attachments; proposes attorney + stage updates and an NDA follow-up.",
      // (scroll demo) long threaded reply chain — body ¶1 keeps the cited "final negotiation of terms"
      bodyParas: [
        "Hi team,",
        "Following our call, we've moved into final negotiation of terms on the Henderson acquisition. Please see the revised NDA attached and let me know if the redlines look right.",
        "A few specifics from opposing counsel's markup are worth flagging before we respond — the full thread and all four attachments are below.",
        "Best,",
        "Dana",
        "",
        "— — — — — — — — — — — — — — — — — — — — — —",
        "On Aug 3, 2026, at 9:14 AM, Counsel <counsel@hendersonlaw.com> wrote:",
        "> Thanks Dana. Attaching our redline of the mutual NDA (v3), the two schedules, and the signature packet.",
        "> Two substantive points: (1) we've narrowed the definition of Confidential Information in §1; (2) the term is now three years rather than five.",
        "> Please route all filings to Jordan Marlowe going forward — our prior contact has left the matter.",
        "> We'd like the revised NDA back to opposing counsel this week if at all possible.",
        "",
        "> On Aug 1, 2026, at 4:52 PM, Dana Alvarez <dana@spaarke.com> wrote:",
        ">> Understood. We'll turn the redlines around quickly. Can you confirm the governing-law clause stays Delaware?",
        ">> Also flagging that diligence checklist item 7 (IP assignment) is still open on our side.",
        "",
        ">> On Jul 30, 2026, at 11:03 AM, Counsel <counsel@hendersonlaw.com> wrote:",
        ">>> Governing law stays Delaware. On item 7, we'll send the IP assignment schedule under separate cover.",
        ">>> Attaching the first-pass NDA and the diligence index for your review.",
        "",
        ">>> On Jul 28, 2026, at 8:20 AM, Dana Alvarez <dana@spaarke.com> wrote:",
        ">>>> Kicking off the NDA exchange for the Henderson acquisition. Standard mutual terms; we'll send our paper by end of day.",
        ">>>> Looping in the paralegal team for filing and calendaring. Thanks all.",
      ],
      // (scroll demo) four attachments; first doc keeps paras 0–3 so the field/task citations still resolve
      attachments: [
        { name: att, paras: [
          "MUTUAL NON-DISCLOSURE AGREEMENT",
          "This Agreement is entered into as of the date of last signature by the parties.",
          "For administrative efficiency, please route all filings to Jordan Marlowe going forward.",
          "The parties intend to get the revised NDA back to opposing counsel this week.",
          "1. CONFIDENTIAL INFORMATION. “Confidential Information” means any non-public information disclosed by one party to the other, whether orally, in writing, or by inspection, that is designated as confidential or reasonably should be understood to be confidential.",
          "2. OBLIGATIONS. The Receiving Party shall hold the Confidential Information in strict confidence and shall not disclose it to any third party without the prior written consent of the Disclosing Party.",
          "3. TERM. The obligations of this Agreement shall survive for a period of three (3) years from the date of disclosure. [redline: reduced from five (5) years.]",
          "4. GOVERNING LAW. This Agreement shall be governed by the laws of the State of Delaware, without regard to its conflict-of-laws principles.",
          "5. NO LICENSE. Nothing in this Agreement grants any license under any patent, copyright, or other intellectual property right.",
          "6. RETURN OF MATERIALS. Upon request, each party shall promptly return or destroy all Confidential Information of the other party.",
          "7. REMEDIES. The parties agree that monetary damages may be inadequate and that either party may seek injunctive relief for any breach.",
          "IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.",
        ] },
        { name: "Schedule-A-Confidential-Info.pdf", paras: [
          "SCHEDULE A — CATEGORIES OF CONFIDENTIAL INFORMATION",
          "A.1  Financial models, projections, and the diligence data-room index.",
          "A.2  Customer lists, pricing, and contract terms for the acquired entity.",
          "A.3  Source code, technical designs, and product roadmaps.",
          "A.4  Personnel records and compensation data disclosed during integration planning.",
          "A.5  Any analysis, notes, or derivatives prepared by the Receiving Party containing the foregoing.",
        ] },
        { name: "Diligence-Index-v2.pdf", paras: [
          "DILIGENCE INDEX — HENDERSON ACQUISITION (MAT-10231)",
          "Item 1 — Corporate formation documents ............ COMPLETE",
          "Item 2 — Capitalization table ..................... COMPLETE",
          "Item 3 — Material contracts (top 20 by value) ..... IN REVIEW",
          "Item 4 — Litigation and disputes summary .......... COMPLETE",
          "Item 5 — Employee benefit plans ................... IN REVIEW",
          "Item 6 — Real property and leases ................. COMPLETE",
          "Item 7 — Intellectual property assignment ......... OPEN — schedule to follow under separate cover.",
          "Item 8 — Regulatory approvals and filings ......... IN REVIEW",
        ] },
        { name: "Signature-Packet.pdf", paras: [
          "SIGNATURE PACKET",
          "Please execute where indicated and return all pages.",
          "Disclosing Party: Henderson Group, Inc.   ____________________   Date: __________",
          "Receiving Party: Spaarke Legal, LLP      ____________________   Date: __________",
          "Notary block and witness signatures appear on the following page.",
        ] },
      ],
      fields: [
        { field: "Responsible Attorney", current: "— (empty)", proposed: "J. Marlowe", confidence: 71, cite: { source: att, para: 2, quoted: "please route all filings to Jordan Marlowe going forward", label: `${att} ¶3` } },
        { field: "Deal Stage", current: "Diligence", proposed: "Negotiation", confidence: 63, cite: { source: "body", para: 1, quoted: "final negotiation of terms", label: "Email body ¶2" } },
      ],
      tasks: [{ ...emptyTask(), name: "Circulate revised NDA", description: "Send the redlined NDA to opposing counsel.", baseDate: "Aug 4, 2026", dueDate: "Aug 8, 2026", finalDueDate: "Aug 11, 2026", assignedTo: "J. Marlowe", confidence: 66, cite: { source: att, para: 3, quoted: "get the revised NDA back to opposing counsel this week", label: `${att} ¶4` } }],
    };
  }
  if (subj.includes("invoice") || subj.includes("engagement")) {
    const att = "Invoice-10044725.pdf";
    return { ...base,
      triage: "Billing · overdue-invoice notice · proposes a status change and a follow-up task.",
      bodyParas: ["Hello,", "Please find attached invoice 10044725 for the Acme engagement.", "Our records show this is now past due — kindly advise on timing."],
      attachments: [{ name: att, paras: ["INVOICE 10044725 — Acme Corporation", "This is a second notice; payment is now past due by 30 days.", "Please remit payment for the attached invoice within 5 business days."] }],
      fields: [{ field: "Invoice Status", current: "Sent", proposed: "Overdue", confidence: 58, cite: { source: att, para: 1, quoted: "payment is now past due by 30 days", label: `${att} ¶2` } }],
      tasks: [{ ...emptyTask(), name: "Follow up on overdue invoice", description: "Contact AP re: outstanding balance.", baseDate: "Aug 3, 2026", dueDate: "Aug 6, 2026", finalDueDate: "Aug 9, 2026", assignedTo: "R. Okoye", confidence: 60, cite: { source: att, para: 2, quoted: "remit payment for the attached invoice within 5 business days", label: `${att} ¶3` } }],
    };
  }
  return { ...base,
    triage: "Normal · general correspondence · a last-contact-date update.",
    bodyParas: ["Hi,", "Just following up on our conversation from earlier this week.", String(item?.sprk_body ?? "Let me know if you need anything else.")],
    attachments: [],
    fields: [{ field: "Last Contact Date", current: "Jul 28, 2026", proposed: "Aug 3, 2026", confidence: 69, cite: { source: "body", para: 1, quoted: "following up on our conversation from earlier", label: "Email body ¶2" } }],
    tasks: [],
  };
}

type Verdict = "acc" | "rej" | "hold";
const VERDICT: Record<Verdict, { label: string; color: "success" | "danger" | "warning" }> = {
  acc: { label: "Accepted", color: "success" }, rej: { label: "Rejected", color: "danger" }, hold: { label: "Held", color: "warning" },
};
function wrapQuoted(text: string, quoted?: string): React.ReactNode {
  if (!quoted) return text;
  const i = text.toLowerCase().indexOf(quoted.toLowerCase());
  if (i < 0) return text;
  return (<>{text.slice(0, i)}<mark>{text.slice(i, i + quoted.length)}</mark>{text.slice(i + quoted.length)}</>);
}

const useStyles = makeStyles({
  page: { minHeight: "100vh", backgroundColor: tokens.colorNeutralBackground2, padding: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", rowGap: tokens.spacingVerticalM },
  head: { maxWidth: "1300px", width: "100%", margin: "0 auto" },
  note: { color: tokens.colorNeutralForeground2 },
  gridFrame: { maxWidth: "1300px", width: "100%", margin: "0 auto", height: "540px", borderRadius: tokens.borderRadiusMedium, overflow: "hidden" },
  reqReview: { fontStyle: "italic", color: tokens.colorNeutralForeground3 },
  relCell: { display: "inline-flex", flexDirection: "column", rowGap: "2px" },
  relLine: { display: "inline-flex", alignItems: "center", columnGap: "4px" },
  pendHint: { fontSize: tokens.fontSizeBase200, color: tokens.colorPaletteDarkOrangeForeground1 },
  // (A4) larger modal — more real estate for the email + attachment reader
  shell: { width: "97vw", maxWidth: "1680px", height: "95vh", maxHeight: "1080px", padding: 0, display: "flex", flexDirection: "column", overflow: "hidden" },
  shellHead: { display: "flex", alignItems: "center", columnGap: tokens.spacingHorizontalS, padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalL, borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground2 },
  counter: { fontVariantNumeric: "tabular-nums", color: tokens.colorNeutralForeground2, minWidth: "64px" },
  shellTitle: { fontWeight: tokens.fontWeightSemibold, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  progress: { display: "flex", columnGap: "6px", marginRight: tokens.spacingHorizontalS },
  // (A6) 50/50 split via flex + a draggable vertical splitter
  shellBody: { flex: 1, minHeight: 0, display: "flex", position: "relative" },
  splitter: { flexShrink: 0, width: "6px", cursor: "col-resize", backgroundColor: tokens.colorNeutralStroke2, transitionProperty: "background-color", transitionDuration: tokens.durationFast, ":hover": { backgroundColor: tokens.colorBrandStroke1 }, ":active": { backgroundColor: tokens.colorBrandStroke1 } },
  // reader — (A5) modern thin scrollbar
  reading: { padding: tokens.spacingHorizontalL, overflow: "auto", backgroundColor: tokens.colorNeutralBackground3, scrollbarWidth: "thin", scrollbarColor: `${tokens.colorNeutralStroke1} transparent`, "::-webkit-scrollbar": { width: "8px", height: "8px" }, "::-webkit-scrollbar-thumb": { backgroundColor: tokens.colorNeutralStroke1, borderRadius: "4px" }, "::-webkit-scrollbar-track": { backgroundColor: "transparent" } },
  emailCard: { backgroundColor: tokens.colorNeutralBackground1, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: tokens.borderRadiusMedium, padding: tokens.spacingHorizontalL, boxShadow: tokens.shadow2 },
  emailHdr: { display: "flex", flexDirection: "column", rowGap: "2px", fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground2 },
  addrRow: { display: "flex", columnGap: "6px" },
  addrLbl: { width: "42px", color: tokens.colorNeutralForeground3 },
  subjLine: { fontSize: tokens.fontSizeBase400, fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1, margin: tokens.spacingVerticalS + " 0" },
  triage: { backgroundColor: tokens.colorNeutralBackground2, borderRadius: tokens.borderRadiusMedium, padding: tokens.spacingHorizontalM, margin: tokens.spacingVerticalS + " 0" },
  para: { margin: "0 0 6px", padding: "3px 6px", borderRadius: tokens.borderRadiusSmall, lineHeight: tokens.lineHeightBase400, scrollMarginTop: "12px" },
  paraActive: { margin: "0 0 6px", padding: "3px 6px", borderRadius: tokens.borderRadiusSmall, lineHeight: tokens.lineHeightBase400, scrollMarginTop: "12px", backgroundColor: tokens.colorPaletteYellowBackground2, outline: `2px solid ${tokens.colorPaletteYellowBorderActive}` },
  openLink: { display: "inline-flex", alignItems: "center", columnGap: "4px", fontSize: tokens.fontSizeBase200 },
  // attachment = document
  docPage: { backgroundColor: tokens.colorNeutralBackground1, border: `1px solid ${tokens.colorNeutralStroke1}`, borderRadius: tokens.borderRadiusMedium, boxShadow: tokens.shadow4, marginTop: tokens.spacingVerticalL, overflow: "hidden" },
  docHdr: { display: "flex", alignItems: "center", justifyContent: "space-between", columnGap: "6px", padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalM, backgroundColor: tokens.colorNeutralBackground2, borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase200 },
  docBody: { padding: tokens.spacingHorizontalL, fontFamily: "Georgia, 'Times New Roman', serif", color: tokens.colorNeutralForeground1 },
  // panel
  panel: { display: "flex", flexDirection: "column", minHeight: 0 },
  tabBody: { flex: 1, overflow: "auto", padding: tokens.spacingHorizontalL, display: "flex", flexDirection: "column", rowGap: tokens.spacingVerticalM, scrollbarWidth: "thin", scrollbarColor: `${tokens.colorNeutralStroke1} transparent`, "::-webkit-scrollbar": { width: "8px", height: "8px" }, "::-webkit-scrollbar-thumb": { backgroundColor: tokens.colorNeutralStroke1, borderRadius: "4px" }, "::-webkit-scrollbar-track": { backgroundColor: "transparent" } },
  footer: { display: "flex", alignItems: "center", columnGap: tokens.spacingHorizontalS, padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalL, borderTop: `1px solid ${tokens.colorNeutralStroke2}`, backgroundColor: tokens.colorNeutralBackground2 },
  spacer: { flex: 1 },
  cand: { display: "flex", alignItems: "center", justifyContent: "space-between", columnGap: tokens.spacingHorizontalM, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: tokens.borderRadiusMedium, padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalM },
  candMeta: { display: "flex", flexDirection: "column" },
  candScore: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200 },
  lookupRow: { display: "flex", columnGap: tokens.spacingHorizontalS, alignItems: "end" },
  // proposal cards (roomier)
  prop: { border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: tokens.borderRadiusMedium, padding: tokens.spacingHorizontalL, backgroundColor: tokens.colorNeutralBackground1, display: "flex", flexDirection: "column", rowGap: tokens.spacingVerticalS },
  propTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  diff: { display: "flex", alignItems: "center", columnGap: tokens.spacingHorizontalS, flexWrap: "wrap" },
  old: { textDecorationLine: "line-through", color: tokens.colorNeutralForeground3, backgroundColor: tokens.colorPaletteRedBackground1, padding: "3px 8px", borderRadius: tokens.borderRadiusSmall },
  citeBtn: { display: "inline-flex", alignItems: "center", columnGap: "5px", background: "none", border: "none", cursor: "pointer", color: tokens.colorBrandForegroundLink, fontSize: tokens.fontSizeBase200, padding: 0, alignSelf: "flex-start", ":hover": { textDecorationLine: "underline" } },
  taskGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: tokens.spacingHorizontalM },
  verdicts: { display: "flex", columnGap: tokens.spacingHorizontalS, marginTop: tokens.spacingVerticalXS },
  score: { color: tokens.colorNeutralForeground3, fontSize: tokens.fontSizeBase200 },
  overlayDoc: { width: "60vw", maxWidth: "760px", maxHeight: "80vh", overflow: "auto" },
  // (E1b) Quick Start chooser cards
  qsGrid: { display: "flex", flexDirection: "column", rowGap: tokens.spacingVerticalS, marginTop: tokens.spacingVerticalM },
  qsCard: { display: "flex", flexDirection: "column", alignItems: "flex-start", rowGap: "2px", height: "auto", justifyContent: "flex-start", padding: tokens.spacingHorizontalL, textAlign: "left" },
  // (E1c) pre-loaded .eml chip in the wizard's source-file step
  fileChip: { display: "inline-flex", alignItems: "center", columnGap: tokens.spacingHorizontalS, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: tokens.borderRadiusMedium, padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalM, backgroundColor: tokens.colorNeutralBackground2 },
  fileName: { fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
});

export interface AppProps { dvClient: any; configId: string }

export function App({ dvClient, configId }: AppProps): React.ReactElement {
  const s = useStyles();
  const [emails, setEmails] = React.useState<any[]>([]);
  const [browseIdx, setBrowseIdx] = React.useState<number | null>(null);
  const [tab, setTab] = React.useState<string>("related");
  const [confirmed, setConfirmed] = React.useState<Record<string, string>>({});
  const [saved, setSaved] = React.useState<Record<string, boolean>>({});
  const [decisions, setDecisions] = React.useState<Record<string, Verdict>>({});
  const [fieldVals, setFieldVals] = React.useState<Record<string, string>>({});   // (6) editable field values
  const [taskVals, setTaskVals] = React.useState<Record<string, TaskForm>>({});    // (7,8,9) editable task forms
  const [adhoc, setAdhoc] = React.useState<Record<string, TaskForm[]>>({});        // (10) ad-hoc tasks
  const [lookup, setLookup] = React.useState("");
  const [activeAnchor, setActiveAnchor] = React.useState<string | null>(null);
  const [activeQuote, setActiveQuote] = React.useState<string | null>(null);
  const [savedMsg, setSavedMsg] = React.useState<string | null>(null);            // (11)
  const [preview, setPreview] = React.useState<{ title: string; lines: string[] } | null>(null); // (4)
  const [newTask, setNewTask] = React.useState<TaskForm | null>(null);             // (10)
  // (E1b) records created via the Quick Start wizard, merged into the Related-to candidate list per email
  const [createdCandidates, setCreatedCandidates] = React.useState<Record<string, Candidate[]>>({});
  const [quickStartOpen, setQuickStartOpen] = React.useState(false);               // (E1b) Quick Start chooser
  const [wizard, setWizard] = React.useState<{ entity: string; typeLabel: string; name: string } | null>(null); // (E1b) mock wizard
  const [updateFieldsOpen, setUpdateFieldsOpen] = React.useState(false);           // (E2c) record-form modal
  const [otherFields, setOtherFields] = React.useState({ status: "Active", owner: "", reference: "", reviewDate: "" }); // (E2c) mock record fields
  const readerRef = React.useRef<HTMLDivElement>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [leftFrac, setLeftFrac] = React.useState(0.5); // (A6) 50/50 default, drag-resizable
  const startSplitDrag = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const rect = bodyRef.current?.getBoundingClientRect();
    if (!rect) return;
    const onMove = (ev: MouseEvent) => setLeftFrac(Math.max(0.25, Math.min(0.75, (ev.clientX - rect.left) / rect.width)));
    const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); document.body.style.userSelect = ""; };
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, []);

  React.useEffect(() => {
    let alive = true;
    dvClient.retrieveMultipleRecords("sprk_communication", "").then((r: any) => {
      if (alive) setEmails((r.entities ?? []).filter((e: any) => e.sprk_communicationtype === 100000000));
    });
    return () => { alive = false; };
  }, [dvClient]);

  const openBrowse = React.useCallback((id: string, startTab = "related") => {
    const i = emails.findIndex((e) => String(e.sprk_communicationid) === String(id));
    if (i >= 0) { setBrowseIdx(i); setTab(startTab); setLookup(""); setActiveAnchor(null); setSavedMsg(null); }
  }, [emails]);

  const current = browseIdx != null ? emails[browseIdx] : null;
  const curId = current ? String(current.sprk_communicationid) : "";
  const chosen = current ? (confirmed[curId] ?? current.sprk_regardingrecordname ?? "") : "";
  const doc = current ? docFor(current) : null;
  const allTasks: TaskProp[] = doc ? [...doc.tasks, ...((adhoc[curId] ?? []).map((t) => ({ ...t, confidence: 0, cite: { source: "body", para: 0, quoted: "", label: "user-added" } })))] : [];

  const decide = (key: string, v: Verdict) => setDecisions((d) => ({ ...d, [key]: v }));
  const step = (delta: number) => { setBrowseIdx((i) => (i == null ? i : Math.max(0, Math.min(emails.length - 1, i + delta)))); setSavedMsg(null); setActiveAnchor(null); };
  const confirmRecord = (name: string) => { if (current) { setConfirmed((c) => ({ ...c, [curId]: name })); setSaved((v) => ({ ...v, [curId]: false })); setLookup(""); setTab("fields"); } };
  const jump = (c: Citation) => { setActiveAnchor(anchorId(c)); setActiveQuote(c.quoted); };

  // (12) undo unsaved changes for this email — clears association + decisions, leaves it on the list.
  const undo = () => { setConfirmed((c) => { const n = { ...c }; delete n[curId]; return n; }); setSaved((v) => { const n = { ...v }; delete n[curId]; return n; }); setDecisions((d) => Object.fromEntries(Object.entries(d).filter(([k]) => !k.startsWith(curId + ":")))); setAdhoc((a) => { const n = { ...a }; delete n[curId]; return n; }); setSavedMsg(null); setTab("related"); };

  // (11) save & confirm
  const saveConfirm = () => { setSaved((v) => ({ ...v, [curId]: true })); setSavedMsg(`Saved — “${chosen}” reconciled and written to the system.`); };

  React.useEffect(() => {
    if (!activeAnchor) return;
    const el = readerRef.current?.querySelector(`#${CSS.escape(activeAnchor)}`);
    (el as HTMLElement | null)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [activeAnchor, tab, browseIdx]);

  // (13) per-email reconciliation status for the grid cell
  const reconStatus = (item: any) => {
    const id = String(item.sprk_communicationid);
    const rel = confirmed[id] ?? (item.sprk_regardingrecordname ?? "");
    const d = docFor(item);
    const fieldsLeft = rel ? d.fields.filter((_f, i) => !decisions[`${id}:field:${i}`]).length : d.fields.length;
    const tasksLeft = rel ? d.tasks.filter((_t, i) => !decisions[`${id}:task:${i}`]).length : d.tasks.length;
    return { rel, saved: !!saved[id], fieldsLeft, tasksLeft };
  };

  const overrides = React.useMemo(() => ({
    columnRenderers: {
      sprk_associationstatus: (value: any) => {
        const m = STATUS[Number(value)] ?? { label: String(value ?? "—"), color: "informative" as const };
        return <Badge appearance="tint" color={m.color}>{m.label}</Badge>;
      },
      sprk_regardingrecordname: (value: any, item: any) => {
        const id = String(item?.sprk_communicationid);
        const st = reconStatus(item);
        if (!st.rel) return <Button size="small" appearance="subtle" icon={<PersonQuestionMark20Regular />} className={s.reqReview} onClick={() => openBrowse(id, "related")}>Requires review</Button>;
        const left: string[] = [];
        if (st.fieldsLeft) left.push(`${st.fieldsLeft} field${st.fieldsLeft > 1 ? "s" : ""}`);
        if (st.tasksLeft) left.push(`${st.tasksLeft} task${st.tasksLeft > 1 ? "s" : ""}`);
        return (
          <span className={s.relCell}>
            <span className={s.relLine}><CheckmarkCircle20Filled primaryFill={st.saved ? tokens.colorPaletteGreenForeground1 : tokens.colorNeutralForeground3} /> <Link onClick={() => openBrowse(id, "related")}>{st.rel}</Link></span>
            {st.saved ? <span className={s.candScore}>Reconciled</span> : <span className={s.pendHint}>Needs: {left.length ? left.join(" · ") : "save & confirm"}</span>}
          </span>
        );
      },
    },
  }), [confirmed, saved, decisions, openBrowse]); // eslint-disable-line react-hooks/exhaustive-deps

  // (E1b) engine candidates + any records created via the Quick Start wizard for this email
  const cands = current ? [...candidatesFor(current), ...(createdCandidates[curId] ?? [])] : [];
  const gated = !chosen;

  // (E1b) synthesize the wizard's new record as a confirmable candidate on the current email
  const finishWizard = () => {
    if (wizard && current) {
      const cand: Candidate = { name: wizard.name || `New ${wizard.typeLabel}`, entity: wizard.entity, confidence: 1 };
      setCreatedCandidates((m) => ({ ...m, [curId]: [...(m[curId] ?? []), cand] }));
    }
    setWizard(null); // review (browse-shell) Dialog stays open — this only closes the stacked wizard
  };

  // (E2b) render the editable field control to match the field's real type (mock heuristic on the field name).
  // Production renders type-correct controls — a real date picker, option-set dropdown, and the OOB
  // advanced-lookup side pane for lookup columns — driven by the attribute metadata, not a name heuristic.
  const toISO = (x: string) => { const d = new Date(x); return isNaN(+d) ? "" : d.toISOString().slice(0, 10); };
  const renderFieldControl = (f: FieldProp, key: string) => {
    if (/date/i.test(f.field)) {
      const dv = fieldVals[key] ?? toISO(f.proposed);
      return <Field label="New value (editable)"><Input type="date" value={dv} onChange={(_e, d) => setFieldVals((m) => ({ ...m, [key]: d.value }))} /></Field>;
    }
    if (/(attorney|responsible|owner|assigned)/i.test(f.field)) {
      const val = fieldVals[key] ?? f.proposed;
      return (<>
        <div className={s.lookupRow}>
          <Field label="New value (editable)" style={{ flex: 1 }}><Input value={val} onChange={(_e, d) => setFieldVals((m) => ({ ...m, [key]: d.value }))} /></Field>
          {/* non-functional in the mock — production opens the OOB advanced-lookup side pane */}
          <Button icon={<Search16Regular />} disabled>Look up</Button>
        </div>
        <Caption1 className={s.note}>(uses the advanced-lookup side pane in production)</Caption1>
      </>);
    }
    const val = fieldVals[key] ?? f.proposed;
    return <Field label="New value (editable)"><Input value={val} onChange={(_e, d) => setFieldVals((m) => ({ ...m, [key]: d.value }))} /></Field>;
  };
  const CiteLink = ({ cite }: { cite: Citation }) => cite.quoted ? <button className={s.citeBtn} onClick={() => jump(cite)}><DocumentText16Regular /> Source: {cite.label}</button> : null;

  const taskFormFor = (key: string, seed: TaskForm): TaskForm => taskVals[key] ?? seed;
  const setTaskField = (key: string, patch: Partial<TaskForm>, seed: TaskForm) => setTaskVals((m) => ({ ...m, [key]: { ...(m[key] ?? seed), ...patch } }));

  const renderTaskForm = (form: TaskForm, onChange: (p: Partial<TaskForm>) => void) => (
    <>
      <Field label="Name"><Input value={form.name} onChange={(_e, d) => onChange({ name: d.value })} /></Field>
      <Field label="Description"><Textarea value={form.description} onChange={(_e, d) => onChange({ description: d.value })} rows={2} /></Field>
      <div className={s.taskGrid}>
        <Field label="Base date"><Input value={form.baseDate} onChange={(_e, d) => onChange({ baseDate: d.value })} /></Field>
        <Field label="Due date"><Input value={form.dueDate} onChange={(_e, d) => onChange({ dueDate: d.value })} /></Field>
        <Field label="Final due date"><Input value={form.finalDueDate} onChange={(_e, d) => onChange({ finalDueDate: d.value })} /></Field>
      </div>
      <div className={s.taskGrid}>
        {/* (E3b) build-note only — NOT mocked here. Production replaces this dropdown with the standard
            OOB advanced-find side-pane lookup (systemuser / team) for Assigned-to. */}
        <Field label="Assigned to"><Dropdown value={form.assignedTo} selectedOptions={[form.assignedTo]} onOptionSelect={(_e, d) => onChange({ assignedTo: String(d.optionValue) })}>{USERS.map((u) => <Option key={u} value={u}>{u}</Option>)}</Dropdown></Field>
        <Field label="Status"><Dropdown value={form.status} selectedOptions={[form.status]} onOptionSelect={(_e, d) => onChange({ status: String(d.optionValue) })}>{TASK_STATUS.map((u) => <Option key={u} value={u}>{u}</Option>)}</Dropdown></Field>
        <Field label="Completed date"><Input value={form.completedDate} onChange={(_e, d) => onChange({ completedDate: d.value })} placeholder="—" /></Field>
      </div>
    </>
  );

  return (
    <div className={s.page}>
      <div className={s.head}>
        <Title3>Email Reconciliation Grid — R2 Pillar E</Title3>
        <Caption1 block className={s.note}>Open an email → reconcile Related-to · Fields · Tasks. Partially-done items stay on the list with a “Needs:” hint.</Caption1>
      </div>

      <div className={s.gridFrame}>
        <DataGrid configId={configId} dataverseClient={dvClient} overrides={overrides as any} theme={webLightTheme} onRecordOpen={(id: string) => openBrowse(id, "related")} />
      </div>

      {/* ── BROWSE SHELL ── */}
      <Dialog open={browseIdx != null} onOpenChange={(_e, d) => { if (!d.open) setBrowseIdx(null); }}>
        <DialogSurface className={s.shell}>
          {current && doc && (
            <>
              <div className={s.shellHead}>
                <Button appearance="subtle" icon={<ChevronLeft20Regular />} disabled={browseIdx === 0} onClick={() => step(-1)} aria-label="Previous" />
                <span className={s.counter}>{(browseIdx ?? 0) + 1} of {emails.length}</span>
                <Button appearance="subtle" icon={<ChevronRight20Regular />} disabled={browseIdx === emails.length - 1} onClick={() => step(1)} aria-label="Next" />
                <span className={s.shellTitle}>{current.sprk_subject}</span>
                <span className={s.progress}>
                  <Badge appearance={chosen ? "filled" : "outline"} color={chosen ? "success" : "informative"}>Related {chosen ? "✓" : "•"}</Badge>
                  <Badge appearance="outline">Fields {doc.fields.filter((_f, i) => decisions[`${curId}:field:${i}`]).length}/{doc.fields.length}</Badge>
                  <Badge appearance="outline">Tasks {doc.tasks.filter((_t, i) => decisions[`${curId}:task:${i}`]).length}/{doc.tasks.length}</Badge>
                </span>
                <Button appearance="subtle" icon={<ArrowExpand20Regular />} aria-label="Expand" />
                <Button appearance="subtle" icon={<Dismiss20Regular />} onClick={() => setBrowseIdx(null)} aria-label="Close" />
              </div>

              <div className={s.shellBody} ref={bodyRef}>
                {/* ── left: email + document reader ── */}
                <div className={s.reading} ref={readerRef} style={{ flex: `0 0 ${leftFrac * 100}%`, minWidth: 0 }}>
                  {/* (2) looks like an email */}
                  <div className={s.emailCard}>
                    <div className={s.emailHdr}>
                      <div className={s.addrRow}><span className={s.addrLbl}>From</span><span>{doc.from}</span></div>
                      <div className={s.addrRow}><span className={s.addrLbl}>To</span><span>{doc.to}</span></div>
                      {doc.cc && <div className={s.addrRow}><span className={s.addrLbl}>Cc</span><span>{doc.cc}</span></div>}
                      <div className={s.addrRow}><span className={s.addrLbl}>Date</span><span>{new Date(current.sprk_receiveddate).toLocaleString()}</span></div>
                    </div>
                    <div className={s.subjLine}>{current.sprk_subject}</div>
                    {/* (4) open original .eml */}
                    <Link className={s.openLink} onClick={() => setPreview({ title: `${current.sprk_subject} — original .eml`, lines: [`From: ${doc.from}`, `To: ${doc.to}`, doc.cc ? `Cc: ${doc.cc}` : "", `Subject: ${current.sprk_subject}`, "", ...doc.bodyParas] })}><Open16Regular /> Open original email (.eml)</Link>
                    <div className={s.triage}><Caption1 block className={s.note}>TRIAGE</Caption1><Body1 block>{doc.triage}</Body1></div>
                    <Divider />
                    <div style={{ marginTop: 8 }}>
                      {doc.bodyParas.map((p, i) => { const id = `read-body-${i}`; const active = activeAnchor === id; return <p key={id} id={id} className={active ? s.paraActive : s.para}>{wrapQuoted(p, active ? activeQuote ?? undefined : undefined)}</p>; })}
                    </div>
                  </div>

                  {/* (3) attachment looks like a document */}
                  {doc.attachments.map((att) => (
                    <div key={att.name} className={s.docPage}>
                      <div className={s.docHdr}><span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Attach16Regular /> {att.name}</span>
                        <Link className={s.openLink} onClick={() => setPreview({ title: att.name, lines: att.paras })}><Open16Regular /> Open file</Link>
                      </div>
                      <div className={s.docBody}>
                        {att.paras.map((p, i) => { const id = `read-att-${slug(att.name)}-${i}`; const active = activeAnchor === id; return <p key={id} id={id} className={active ? s.paraActive : s.para}>{wrapQuoted(p, active ? activeQuote ?? undefined : undefined)}</p>; })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* (A6) draggable vertical splitter — manual horizontal resize */}
                <div className={s.splitter} onMouseDown={startSplitDrag} role="separator" aria-orientation="vertical" aria-label="Resize reader and panel" />

                {/* ── right: tabs + footer ── */}
                <div className={s.panel} style={{ flex: 1, minWidth: 0 }}>
                  <TabList selectedValue={tab} onTabSelect={(_e, d) => setTab(d.value as string)} style={{ paddingLeft: tokens.spacingHorizontalM, paddingTop: tokens.spacingVerticalS }}>
                    <Tab value="related">Related to {chosen ? "✓" : "•"}</Tab>
                    <Tab value="fields">Fields ({doc.fields.length})</Tab>
                    <Tab value="tasks">Tasks ({allTasks.length})</Tab>
                  </TabList>

                  <div className={s.tabBody}>
                    {savedMsg && <MessageBar intent="success"><MessageBarBody>{savedMsg}</MessageBarBody></MessageBar>}

                    {tab === "related" && (<>
                      {chosen && <MessageBar intent="success"><MessageBarBody>Filed to <strong>{chosen}</strong>. Move to Fields / Tasks, or Undo below.</MessageBarBody></MessageBar>}
                      {cands.length === 0 && !chosen && <Body1 block>No engine candidates — use manual lookup or create a new record.</Body1>}
                      {cands.map((c) => (<div key={c.name} className={s.cand}><div className={s.candMeta}><span>{c.name}</span><span className={s.candScore}>{c.entity} · {Math.round(c.confidence * 100)}% match</span></div><Button appearance="primary" size="small" onClick={() => confirmRecord(c.name)}>Confirm</Button></div>))}
                      <div className={s.lookupRow}><Field label="Look up another record" style={{ flex: 1 }}><Input value={lookup} onChange={(_e, d) => setLookup(d.value)} placeholder="Matter / Project / Service Request…" /></Field><Button disabled={!lookup} onClick={() => confirmRecord(lookup)}>Use</Button></div>
                      {/* (E1a/E1b) New record → Quick Start chooser → mock wizard → new candidate on this list.
                          Icon matches the "+ New task" button for create/add-button consistency. */}
                      <Button appearance="secondary" icon={<Add16Regular />} onClick={() => setQuickStartOpen(true)}>New record</Button>
                    </>)}

                    {tab === "fields" && (gated ? <GateMsg /> : <>
                      {doc.fields.length === 0 ? <Caption1 className={s.note}>No field proposals.</Caption1> : doc.fields.map((f, i) => {
                        const key = `${curId}:field:${i}`; const v = decisions[key];
                        return (<div key={key} className={s.prop}>
                          <div className={s.propTop}><strong>{f.field}</strong>{v ? <Badge appearance="tint" color={VERDICT[v].color}>{VERDICT[v].label}</Badge> : <span className={s.score}>confidence {f.confidence / 100}</span>}</div>
                          <div className={s.diff}><span className={s.old}>{f.current}</span><span>→</span></div>
                          {/* (6) editable value — (E2b) control matches the field's real type */}
                          {renderFieldControl(f, key)}
                          <CiteLink cite={f.cite} />
                          {!v && <div className={s.verdicts}><Button size="small" appearance="primary" onClick={() => decide(key, "acc")}>Accept</Button><Button size="small" onClick={() => decide(key, "rej")}>Reject</Button><Button size="small" onClick={() => decide(key, "hold")}>Hold</Button></div>}
                        </div>);
                      })}
                      {/* (E2c) edit other fields on the confirmed record — production opens the real record form
                          (OOB navigateTo form or a record modal) for the confirmed regarding. */}
                      <Button appearance="secondary" icon={<Add16Regular />} style={{ width: "100%" }} disabled={!chosen} onClick={() => setUpdateFieldsOpen(true)}>Update other fields</Button>
                    </>)}

                    {tab === "tasks" && (gated ? <GateMsg /> : <>
                      {allTasks.map((t, i) => {
                        const key = `${curId}:task:${i}`; const v = decisions[key]; const form = taskFormFor(key, t);
                        return (<div key={key} className={s.prop}>
                          <div className={s.propTop}><strong>{form.name || "(new task)"}</strong>{v ? <Badge appearance="tint" color={VERDICT[v].color}>{VERDICT[v].label}</Badge> : t.confidence ? <span className={s.score}>confidence {t.confidence / 100}</span> : <Badge appearance="outline">ad hoc</Badge>}</div>
                          {renderTaskForm(form, (patch) => setTaskField(key, patch, t))}
                          <CiteLink cite={t.cite} />
                          {!v && <div className={s.verdicts}><Button size="small" appearance="primary" onClick={() => decide(key, "acc")}>Create</Button><Button size="small" onClick={() => decide(key, "rej")}>Reject</Button><Button size="small" onClick={() => decide(key, "hold")}>Hold</Button></div>}
                        </div>);
                      })}
                      {/* (10) + New task */}
                      <Button appearance="secondary" icon={<Add16Regular />} onClick={() => setNewTask(emptyTask())}>New task</Button>
                    </>)}
                  </div>

                  {/* footer: (11) Save & confirm + (12) Undo */}
                  <div className={s.footer}>
                    <Button appearance="subtle" onClick={undo} disabled={!chosen}>Undo changes</Button>
                    <span className={s.spacer} />
                    <Button appearance="primary" onClick={saveConfirm} disabled={!chosen}>Save &amp; confirm</Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogSurface>
      </Dialog>

      {/* (4) original source preview overlay */}
      <Dialog open={!!preview} onOpenChange={(_e, d) => { if (!d.open) setPreview(null); }}>
        <DialogSurface className={s.overlayDoc}>
          <div className={s.docHdr} style={{ marginBottom: 12 }}><span>{preview?.title}</span><Button appearance="subtle" icon={<Dismiss20Regular />} onClick={() => setPreview(null)} aria-label="Close" /></div>
          <div className={s.docBody}>{preview?.lines.map((l, i) => <p key={i} className={s.para}>{l || " "}</p>)}</div>
        </DialogSurface>
      </Dialog>

      {/* (10) new ad-hoc task create overlay — standard FormModal (ADR-050).
          PRODUCTION: FormModal preset (shipped in TaskReconcileTab 056); OR the CreateTodoWizard surface — build decision. */}
      <FormModal
        open={!!newTask}
        onClose={() => setNewTask(null)}
        onSubmit={() => { if (newTask) setAdhoc((a) => ({ ...a, [curId]: [...(a[curId] ?? []), newTask] })); setNewTask(null); }}
        title="New task"
        submitLabel="Add task"
        cancelLabel="Cancel"
        submitDisabled={!newTask?.name}
      >
        {newTask && renderTaskForm(newTask, (patch) => setNewTask((t) => ({ ...(t as TaskForm), ...patch })))}
      </FormModal>

      {/* (E1b) Quick Start chooser — stacks on the open review modal; picking a card opens the mock wizard.
          Rendered in the shared FormModal preset (SprkModal + Fluent only) so the mock chrome matches the
          design system. Attempting to import the real QuickStartModal here fails the lightweight prototype
          build (it drags @spaarke/ai-widgets → @spaarke/ai-outputs); the plan already routes production to it.
          PRODUCTION: opens the real QuickStartModal (src/solutions/SpaarkeAi/src/components/conversation/QuickStartModal.tsx); this mock chooser stands in for review. */}
      <FormModal
        open={quickStartOpen}
        onClose={() => setQuickStartOpen(false)}
        onSubmit={() => setQuickStartOpen(false)}
        title="Quick Start"
        submitLabel="Close"
        cancelLabel="Cancel"
      >
        <Body1 block>Choose what to create. The new record is added to the Related-to list, ready to confirm.</Body1>
        <div className={s.qsGrid}>
          {WIZARD_CHOICES.map((w) => (
            <Button key={w.entity} className={s.qsCard} onClick={() => { setQuickStartOpen(false); setWizard({ entity: w.entity, typeLabel: w.typeLabel, name: "" }); }}>
              <strong>{w.label}</strong>
              <Caption1 className={s.note}>{w.entity}</Caption1>
            </Button>
          ))}
        </div>
      </FormModal>

      {/* (E1b) simplified mock wizard — one short step; Finish synthesizes the candidate on the current email.
          Rendered in the shared WizardModal preset (stepper sidebar + Back/Finish footer) for a realistic
          wizard shell that matches the design system.
          PRODUCTION: launches the real Create*Wizard code page (src/solutions/CreateMatterWizard etc.) via the Assistant surface-launch mechanism (docs/architecture/ASSISTANT-SURFACE-LAUNCH-MECHANISM.md). */}
      <WizardModal
        open={!!wizard}
        onClose={() => setWizard(null)}
        title={`Quick Start — ${wizard?.typeLabel ?? ""}`}
        steps={["Details"]}
        active={0}
        onBack={() => setWizard(null)}
        onNext={finishWizard}
      >
        {wizard && (<>
          <Field label="Name / Number"><Input value={wizard.name} onChange={(_e, d) => setWizard((w) => (w ? { ...w, name: d.value } : w))} placeholder={`${wizard.typeLabel} name…`} /></Field>
          <Field label="Type"><Input value={wizard.typeLabel} disabled /></Field>
          {/* (E1c) Source file — the Create*Wizard has an upload step that seeds AI pre-populate. Launched
              from reconciliation, it arrives with the reconciled email's .eml already loaded (in context).
              PRODUCTION: the .eml rides the existing Assistant pass-through — QuickStartModal fileCtx.fileIds →
              launchSurface → SurfaceHandoffEnvelope.fileIds (SPE reference, never inline binary); the wizard
              fetches content for AI pre-populate. Reconciliation supplies the reconciled email's .eml fileId only. */}
          <Field label="Source file (seeds AI pre-populate)">
            <div className={s.fileChip}>
              <Attach16Regular />
              <span className={s.fileName}>{`${String(current?.sprk_subject ?? "email").replace(/[\\/:*?"<>|]+/g, "_").trim()}.eml`}</span>
            </div>
            <Caption1 className={s.note}>Loaded from the email you&apos;re reconciling</Caption1>
          </Field>
        </>)}
      </WizardModal>

      {/* (E2c) mock record-form modal for the confirmed Related-to record. Kept as a FormModal preset here.
          PRODUCTION: opens the confirmed record's real form via OOB Xrm.Navigation.navigateTo / RecordNavigationModalShell (docs/standards/MODAL-DECISION-CRITERIA.md). */}
      <FormModal
        open={updateFieldsOpen}
        onClose={() => setUpdateFieldsOpen(false)}
        onSubmit={() => setUpdateFieldsOpen(false)}
        title={`Update ${chosen}`}
        submitLabel="Save"
        cancelLabel="Cancel"
      >
        <Field label="Status"><Dropdown value={otherFields.status} selectedOptions={[otherFields.status]} onOptionSelect={(_e, d) => setOtherFields((o) => ({ ...o, status: String(d.optionValue) }))}>{["Active", "On hold", "Closed"].map((x) => <Option key={x} value={x}>{x}</Option>)}</Dropdown></Field>
        <Field label="Owner"><Input value={otherFields.owner} onChange={(_e, d) => setOtherFields((o) => ({ ...o, owner: d.value }))} placeholder="e.g. J. Marlowe" /></Field>
        <Field label="Reference"><Input value={otherFields.reference} onChange={(_e, d) => setOtherFields((o) => ({ ...o, reference: d.value }))} /></Field>
        <Field label="Review date"><Input type="date" value={otherFields.reviewDate} onChange={(_e, d) => setOtherFields((o) => ({ ...o, reviewDate: d.value }))} /></Field>
      </FormModal>
    </div>
  );

  function GateMsg() { return <MessageBar intent="warning"><MessageBarBody>Confirm a <strong>Related to</strong> record first — proposals apply to that record (NFR-10).</MessageBarBody></MessageBar>; }
}
