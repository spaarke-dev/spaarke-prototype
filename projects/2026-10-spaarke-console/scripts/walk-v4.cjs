// Scripted walkthrough of round 3 (Playwright, real Chrome): the Do lane in the same wizard (record class), the discard
// check on close, Email Review in the wizard pattern, and Ontology admin. Needs `npm run dev` running.
//   node scripts/walk-v4.cjs [outDir]
const PLAYWRIGHT = process.env.PLAYWRIGHT_PATH || "C:/code_files/spaarke-wt-email-communication-intelligence-r2/node_modules/playwright";
const BASE = process.env.CONSOLE_URL || "http://localhost:5176/";
const { chromium } = require(PLAYWRIGHT);
const path = require("path");
const OUT = process.argv[2] || path.join(require("os").tmpdir(), "console-shots-v4");
require("fs").mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`[${m.type()}] ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
  const shot = async (name) => { await page.mouse.move(2, 600); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, `${name}.png`) }); console.log("shot", name); };
  let failed = 0;
  const step = async (label, fn) => { try { await fn(); console.log("ok  ", label); } catch (e) {
    failed++; console.log("FAIL", label, "-", e.message.split(/\r?\n/).filter((l) => /intercept|waiting for|Timeout|locator/.test(l)).slice(0, 6).join(" / "));
  } };
  const dlg = () => page.getByRole("dialog");
  const btn = (name) => dlg().getByRole("button", { name, exact: true });
  const next = () => btn("Next").click();
  const skip = () => btn("Skip").click();
  const heading = (t) => dlg().getByRole("heading", { name: t, exact: true }).waitFor();
  const stepper = () => dlg().getByRole("navigation", { name: "Wizard steps" });
  const x = () => dlg().getByRole("button", { name: "Close", exact: true }).first();

  await page.goto(BASE);
  await page.getByText("issues to decide").first().waitFor();

  await step("worklist: Decide above Do, each with its own count cards, and the email aggregate", async () => {
    await page.getByRole("region", { name: "Do lane" }).waitFor();
    await page.getByRole("button", { name: /Eight emails await a match confirmation/ }).waitFor();
    await page.getByRole("region", { name: "Do lane" }).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await shot("v4-01-do-lane");
  });

  await step("Do item: same wizard — Mark complete takes Reschedule and Reassign out; recorded as Routine", async () => {
    await page.getByRole("button", { name: /Review: “Draft deposition outline — Whitfield” was due 26 Sep/ }).click();
    await heading("What was found");
    await dlg().getByText("1 of 7").waitFor();
    await shot("v4-02-do-found");
    await next();
    await heading("Mark complete");
    await dlg().getByRole("textbox", { name: "Completion note" }).fill("Sent to J. Whitfield on Monday.");
    await shot("v4-03-do-complete");
    await next();
    await heading("Next steps");
    const text = await stepper().innerText();
    if (/Reschedule|Reassign/.test(text)) throw new Error("Reschedule/Reassign should have dropped: " + text);
    await next();
    await heading("Confirm");
    await dlg().getByText(/Routine — your own work, done/).waitFor();
    await shot("v4-04-do-confirm-routine");
    await btn("Record decision").click();
    await dlg().getByText(/Mark complete · DR-0108 · Routine/).waitFor();
    await shot("v4-05-do-recorded");
  });

  await step("Do item: reschedule + a Next step → Judgement", async () => {
    await btn("Next open item").click();
    await dlg().getByText("2 of 7").waitFor();
    await next();
    await heading("Mark complete");
    await skip();
    await heading("Reschedule");
    await dlg().getByRole("textbox", { name: "Reason" }).fill("Acme IT needs another week");
    await next();
    await heading("Reassign");
    await skip();
    await dlg().getByRole("checkbox", { name: /Add To Do/ }).click();
    await next();
    await heading("Add To Do");
    await next();
    await heading("Confirm");
    await dlg().getByText(/Judgement — a choice the rule asked for/).waitFor();
    await shot("v4-06-do-confirm-judgement");
    await btn("Record decision").click();
    await dlg().getByText(/Reschedule · DR-0109 · Judgement/).waitFor();
  });

  await step("work assignment: Send a reminder is drafted; closing with a choice made asks first", async () => {
    await btn("Next open item").click();
    await dlg().getByText("3 of 7").waitFor();
    await next();
    await heading("Send a reminder");
    await shot("v4-07-wa-reminder");
    await dlg().getByRole("textbox", { name: "Subject" }).fill("Cost estimate — please send today");
    await x().click();
    await page.getByRole("alertdialog").getByText("Discard what you haven't recorded?").waitFor();
    await shot("v4-08-discard-confirm");
    await page.getByRole("alertdialog").getByRole("button", { name: "Keep deciding" }).click();
    await heading("Send a reminder");
    await x().click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Discard and close" }).click();
    await dlg().waitFor({ state: "detached" });
  });

  await step("Do lane count card filters the lane only", async () => {
    await page.getByRole("button", { name: /Chase a response/ }).first().click();
    await page.getByText("Showing 2 of 5 — Chase a response.").waitFor();
    await shot("v4-09-do-filter");
    await page.getByRole("region", { name: "Do lane" }).getByRole("button", { name: "Show all" }).click();
  });

  await step("Email Review tab: count cards, calm rows", async () => {
    await page.getByRole("button", { name: /Eight emails await a match confirmation/ }).click();
    await page.getByRole("heading", { name: "8 emails to review" }).waitFor();
    await shot("v4-10-email-list");
  });

  await step("email wizard: Related to (preselected strong match), reader beside every step", async () => {
    await page.getByRole("button", { name: /Review email: Northgate — additional work/ }).click();
    await heading("Related to");
    await dlg().getByText("8 of 8").waitFor();
    await shot("v4-11-email-related");
    await next();
    await heading("Field updates");
    await dlg().getByRole("radiogroup", { name: "Expected close date: what to do" }).getByRole("radio", { name: "Apply" }).check();
    await dlg().getByText("Not a field update").waitFor();
    await shot("v4-12-email-fields");
    await next();
    await heading("Tasks");
    await dlg().getByRole("radio", { name: "Create" }).check();
    await shot("v4-13-email-tasks");
    await next();
    await heading("Next steps");
    await dlg().getByRole("checkbox", { name: /Reply to sender/ }).click();
    await next();
    await heading("Reply to sender");
    await next();
    await heading("Confirm");
    await dlg().getByText("A rule reads this email once it's filed").waitFor();
    await shot("v4-14-email-confirm");
  });

  await step("record: one Decision Record; filing makes the rule true → a new Decide issue", async () => {
    await btn("File & record").click();
    await dlg().getByText("A rule now holds").waitFor();
    await dlg().getByText(/Filed to Northgate panel review · 1 field update applied · 1 task created · DR-0110 · Judgement/).waitFor();
    await shot("v4-15-email-recorded");
    await dlg().getByRole("button", { name: /See it on the worklist/ }).click();
    await dlg().waitFor({ state: "detached" });
    await page.getByText("Six issues to decide").waitFor();
    await page.getByRole("group", { name: /Northgate panel review/ }).first().scrollIntoViewIfNeeded();
    await shot("v4-16-worklist-new-issue");
  });

  await step("email: Not matter work, with a reason — a Dismissal that never counts toward suppression", async () => {
    await page.getByRole("tab", { name: /Email Review/ }).click();
    await page.getByRole("button", { name: /Review email: Lunch & learn/ }).click();
    await heading("Related to");
    await dlg().getByRole("radio", { name: /Not matter work/ }).check();
    await dlg().getByRole("radio", { name: "Marketing or event" }).check();
    await shot("v4-17-email-not-matter");
    await next();
    await heading("Confirm");
    await btn("Record — not matter work").click();
    await dlg().getByText(/DR-0111 · Dismissal/).waitFor();
    await shot("v4-18-email-dismissed");
    await x().click();
    await dlg().waitFor({ state: "detached" });
  });

  await step("email with no match: look up or mark not matter work", async () => {
    await page.getByRole("button", { name: /Review email: Signed engagement letter/ }).click();
    await heading("Related to");
    await dlg().getByText("The association engine found nothing it trusts.", { exact: false }).waitFor();
    await dlg().getByRole("radio", { name: /Another record/ }).check();
    await shot("v4-19-email-no-match");
    await x().click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Discard and close" }).click();
    await dlg().waitFor({ state: "detached" });
  });

  await step("Decision Record: filtered on read by record class", async () => {
    await page.getByRole("tab", { name: "Decision Record" }).click();
    await page.getByRole("tab", { name: /Routine/ }).click();
    await page.getByText(/Routine — your own work, done/).waitFor();
    await shot("v4-20-record-routine");
    await page.getByRole("tab", { name: /^All/ }).click();
    await shot("v4-21-record-all");
  });

  await step("Admin: rules list", async () => {
    await page.getByRole("button", { name: "Admin" }).click();
    await page.getByRole("heading", { name: "Ontology admin" }).waitFor();
    await shot("v4-22-admin-rules");
  });

  await step("Admin: a rule's page", async () => {
    await page.getByRole("button", { name: "Spend threshold", exact: true }).click();
    await page.getByRole("region", { name: "Decision plan" }).waitFor();
    await shot("v4-23-admin-rule");
  });

  await step("rule wizard: new version — condition, §0.3 wording check, test, publish", async () => {
    await page.getByRole("button", { name: "New version" }).click();
    await heading("New version of “Spend threshold”");
    await next();
    await heading("Condition");
    await dlg().getByRole("textbox", { name: "Limit" }).fill("0.95");
    await shot("v4-24-rule-condition");
    await next();
    await heading("Wording");
    const sentence = dlg().getByRole("textbox", { name: "Sentence" });
    const original = await sentence.inputValue();
    await sentence.fill(original + " The budget is {budget.amount}.");
    await dlg().getByText(/The condition doesn't read \{budget.amount\}/).waitFor();
    if (!(await btn("Next").isDisabled())) throw new Error("Next should be disabled while the wording claims an unread field");
    await shot("v4-25-rule-wording-lint");
    await sentence.fill(original);
    await next();
    await heading("Actions");
    await shot("v4-26-rule-actions");
    await next();
    await heading("Scope & noise");
    await next();
    await heading("Test");
    await btn("Run against current data").click();
    await dlg().getByText("Would raise on 3 now").waitFor();
    await shot("v4-27-rule-test");
    await next();
    await heading("Save");
    await shot("v4-28-rule-save");
    await btn("Publish v3").click();
    await dlg().waitFor({ state: "detached" });
    await page.getByText(/v3 · .* · in force|v3 · 1 Oct 2026 – in force/).first().waitFor();
    await shot("v4-29-rule-published");
  });

  await step("rule wizard: a new rule saves off", async () => {
    await page.getByRole("button", { name: "All rules" }).click();
    await page.getByRole("button", { name: "New rule" }).click();
    await dlg().getByRole("heading", { name: "New rule", level: 2 }).waitFor();
    await dlg().getByRole("textbox", { name: "Name" }).fill("Matter opened with no budget after 5 days");
    await dlg().getByRole("textbox", { name: "Short label" }).fill("No budget set");
    await dlg().getByRole("textbox", { name: "Code" }).fill("POL-NO-BUDGET");
    await shot("v4-30-rule-new-basics");
    await next();
    await dlg().getByRole("radio", { name: "Threshold" }).check();
    await dlg().getByRole("combobox", { name: "Measure" }).selectOption("Days since opened with no budget");
    await dlg().getByRole("textbox", { name: "Limit" }).fill("5");
    await next();
    await dlg().getByRole("textbox", { name: "Short headline" }).fill("No budget set on {matter.name}");
    await dlg().getByRole("textbox", { name: "Sentence" }).fill("{matter.name} was opened more than 5 days ago and has no budget.");
    await next();
    await dlg().getByRole("combobox", { name: "Recommended action" }).selectOption({ label: "Revise budget" });
    await next();
    await next();
    await btn("Run against current data").click();
    await next();
    await heading("Save");
    await btn("Save rule").click();
    await dlg().waitFor({ state: "detached" });
    await page.getByRole("heading", { name: "No budget set" }).waitFor();
    await shot("v4-31-rule-new-saved-off");
  });

  await step("Admin: classification, actions, suppression, health, access", async () => {
    await page.getByRole("tab", { name: "Classification" }).click();
    await page.getByRole("heading", { name: "Classification categories" }).waitFor();
    await shot("v4-32-admin-categories");
    await page.getByRole("button", { name: "Edit Scope / budget change" }).click();
    await heading("Category — Scope / budget change");
    await shot("v4-33-admin-category-edit");
    await btn("Cancel").click();
    await page.getByRole("tab", { name: "Actions" }).click();
    await page.getByRole("heading", { name: "Actions" }).waitFor();
    await shot("v4-34-admin-actions");
    await page.getByRole("tab", { name: "Suppression" }).click();
    await shot("v4-35-admin-suppression");
    await page.getByRole("tab", { name: "Health" }).click();
    await page.getByRole("region", { name: "Action rate" }).waitFor();
    await shot("v4-36-admin-health");
    await page.getByRole("tab", { name: "Access & audit" }).click();
    await shot("v4-37-admin-access");
  });

  await step("dark mode: admin and the email wizard", async () => {
    await page.getByRole("switch", { name: "Dark mode" }).click();
    await page.getByRole("tab", { name: "Rules" }).click();
    await shot("v4-38-dark-admin");
    await page.getByRole("button", { name: "Back to the Console" }).click();
    await page.getByRole("tab", { name: /Email Review/ }).click();
    await page.getByRole("button", { name: /Review email: Tenant estoppel/ }).click();
    await heading("Related to");
    await shot("v4-39-dark-email");
    await x().click();
    await dlg().waitFor({ state: "detached" });
    await page.getByRole("switch", { name: "Dark mode" }).click();
  });

  console.log(errors.length ? `\n${errors.length} console messages:\n${errors.join("\n")}` : "\n0 console errors or warnings");
  console.log(failed ? `${failed} step(s) failed` : "all steps passed");
  await browser.close();
  process.exit(failed || errors.length ? 1 : 0);
})();
