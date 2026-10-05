// Scripted walkthrough of the v3 decision wizard (Playwright, real Chrome). No local Playwright install in this project —
// point PLAYWRIGHT_PATH at any node_modules/playwright on the machine. Needs `npm run dev` running.
//   node scripts/walk-wizard.cjs [outDir]
const PLAYWRIGHT = process.env.PLAYWRIGHT_PATH || "C:/code_files/spaarke-wt-email-communication-intelligence-r2/node_modules/playwright";
const BASE = process.env.CONSOLE_URL || "http://localhost:5176/";
const { chromium } = require(PLAYWRIGHT);
const path = require("path");
const OUT = process.argv[2] || path.join(require("os").tmpdir(), "console-shots");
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
  const step = async (label, fn) => { try { await fn(); console.log("ok  ", label); } catch (e) { failed++; console.log("FAIL", label, "-", e.message.split("\n")[0]); } };
  const dlg = () => page.getByRole("dialog");
  const next = () => dlg().getByRole("button", { name: "Next", exact: true }).click();
  const skip = () => dlg().getByRole("button", { name: "Skip", exact: true }).click();
  const heading = (t) => dlg().getByRole("heading", { name: t, exact: true }).waitFor();
  const stepper = () => dlg().getByRole("navigation", { name: "Wizard steps" });
  // Explicit dismiss: Escape does nothing; the header × closes.
  const closeX = async () => { await page.keyboard.press("Escape"); await dlg().waitFor(); await dlg().getByRole("button", { name: "Close", exact: true }).first().click(); await dlg().waitFor({ state: "detached" }); };

  await page.goto(BASE);
  await page.getByText("issues to decide").first().waitFor();
  await shot("v3-01-list");

  await step("start review opens the wizard on step 1", async () => {
    await page.getByRole("button", { name: "Start review" }).click();
    await heading("What was found");
    await dlg().getByText("1 of 5").waitFor();
    await shot("v3-02-what-was-found");
  });

  await step("action step 1: send budget inquiry (rule's recommendation)", async () => {
    await next();
    await heading("Send budget inquiry");
    await dlg().getByText("Rule's recommendation").waitFor();
    await shot("v3-03-action-inquiry");
  });

  await step("action step 2: revise budget — Next disabled until filled, then Skip", async () => {
    await next();
    await heading("Revise budget");
    const disabled = await dlg().getByRole("button", { name: "Next", exact: true }).isDisabled();
    if (!disabled) throw new Error("Next should be disabled with no amount");
    await shot("v3-04-action-revise");
    await skip();
    await heading("Next steps");
  });

  await step("next steps: pick two cards → two steps appear before Confirm", async () => {
    await dlg().getByRole("checkbox", { name: /Add To Do/ }).click();
    await dlg().getByRole("checkbox", { name: /Send Notification Email/ }).click();
    const text = await stepper().innerText();
    if (!/Next steps[\s\S]*Add To Do[\s\S]*Send Notification Email[\s\S]*Confirm/.test(text)) throw new Error("follow-on steps not inserted before Confirm: " + text);
    if (!/Revise budget[\s\S]*Skipped/.test(text)) throw new Error("Revise budget not shown as skipped");
    await shot("v3-05-next-steps");
  });

  await step("follow-on steps carry Assistant drafts written from earlier steps", async () => {
    await next();
    await heading("Add To Do");
    await shot("v3-06-followon-todo");
    await next();
    await heading("Send Notification Email");
    const body = await dlg().getByRole("textbox", { name: /Message/ }).inputValue();
    if (!/budget inquiry/.test(body)) throw new Error("drafted message doesn't mention the inquiry: " + body);
    await shot("v3-07-followon-email");
  });

  await step("confirm: summary of taken / skipped, record preview", async () => {
    await next();
    await heading("Confirm");
    await dlg().getByRole("list", { name: "What recording does" }).waitFor();
    await shot("v3-08-confirm");
    await dlg().getByRole("button", { name: "Preview the Decision Record entry" }).click();
    await dlg().getByLabel("Decision DR-0108").scrollIntoViewIfNeeded();
    await shot("v3-09-confirm-preview");
  });

  await step("record → same wizard, decided, with a status bar", async () => {
    await dlg().getByRole("button", { name: "Record decision" }).click();
    await dlg().getByText("Recorded", { exact: true }).waitFor();
    await dlg().getByText(/Send budget inquiry · DR-0108/).waitFor();
    await heading("Decision record");
    const focused = await page.evaluate(() => document.activeElement?.textContent ?? "");
    if (!focused.startsWith("Recorded")) throw new Error("focus is not on the status bar: " + focused.slice(0, 60));
    await shot("v3-10-recorded");
  });

  await step("next open issue: approving the variance takes 'Revise budget' out", async () => {
    await dlg().getByRole("button", { name: "Next open issue" }).click();
    await dlg().getByText("2 of 5").waitFor();
    await heading("What was found");
    await next();
    await heading("Approve variance");
    await shot("v3-11-action-variance");
    await next();
    await heading("Send budget inquiry");
    const text = await stepper().innerText();
    if (/Revise budget/.test(text)) throw new Error("Revise budget should have dropped out: " + text);
    await shot("v3-12-variance-drops-revise");
    await skip();
    await next(); // Next steps, none chosen
    await heading("Confirm");
    await dlg().getByRole("button", { name: "Record decision" }).click();
    await dlg().getByText(/Approve variance · DR-0109/).waitFor();
  });

  await step("drafts survive browsing away and back", async () => {
    await dlg().getByRole("button", { name: "Next open issue" }).click(); // 3 of 5 — Halvorsen
    await dlg().getByText("3 of 5").waitFor();
    await next();
    await heading("Send budget inquiry");
    await dlg().getByRole("textbox", { name: "Subject" }).fill("Halvorsen — revised estimate please");
    await dlg().getByRole("button", { name: "Next issue" }).click();
    await dlg().getByText("4 of 5").waitFor();
    await dlg().getByRole("button", { name: "Previous issue" }).click();
    await dlg().getByText("3 of 5").waitFor();
    await heading("Send budget inquiry");
    const v = await dlg().getByRole("textbox", { name: "Subject" }).inputValue();
    if (v !== "Halvorsen — revised estimate please") throw new Error("draft lost: " + v);
  });

  await step("skip every action → Confirm becomes a dismissal with a reason", async () => {
    await skip(); // inquiry
    await skip(); // revise budget
    await next(); // next steps
    await heading("Confirm");
    await dlg().getByRole("radio", { name: "Already approved offline" }).check();
    await shot("v3-13-confirm-dismiss");
    await dlg().getByRole("button", { name: "Dismiss & record" }).click();
    await dlg().getByText("Dismissal recorded", { exact: true }).waitFor();
    await shot("v3-14-dismissed");
  });

  await step("header ‹ back to a decided item → read-only action step", async () => {
    await dlg().getByRole("button", { name: "Previous issue" }).click();
    await dlg().getByRole("button", { name: "Previous issue" }).click();
    await dlg().getByText("1 of 5").waitFor();
    await dlg().getByText("Decided", { exact: true }).waitFor();
    await dlg().getByRole("button", { name: "Back", exact: true }).click(); // Next steps
    await dlg().getByRole("button", { name: "Back", exact: true }).click(); // Revise budget (skipped)
    await dlg().getByRole("button", { name: "Back", exact: true }).click(); // Send budget inquiry (done)
    await heading("Send budget inquiry");
    await shot("v3-15-decided-action-readonly");
    await closeX();
  });

  await step("decided items from 'Closed earlier' open in the same wizard", async () => {
    await page.getByRole("button", { name: /Closed earlier/ }).click();
    await page.getByRole("button", { name: /Review: Email classified as scope \/ budget change, 24 Sep/ }).click();
    await dlg().getByText("Decided", { exact: true }).waitFor();
    await shot("v3-16-closed-earlier-acted");
    await dlg().getByRole("button", { name: "Previous issue" }).click(); // closed lists now hold both lanes; Orion's cleared issue sits before Bayfield
    await dlg().getByText("Cleared on its own").waitFor();
    await shot("v3-17-cleared-on-its-own");
    await closeX();
  });

  await step("dark mode", async () => {
    await page.getByRole("switch", { name: "Dark mode" }).click();
    await page.getByRole("button", { name: "Start review" }).click();
    await heading("What was found");
    await next();
    await shot("v3-18-dark-action");
    await closeX();
    await page.getByRole("switch", { name: "Dark mode" }).click();
  });

  await step("kit page: wizard, plans, next steps, status bar", async () => {
    await page.getByRole("button", { name: "Prototype" }).click();
    await page.getByRole("menuitem", { name: /Component kit/ }).click();
    await page.getByRole("heading", { name: "Console component kit" }).waitFor();
    await shot("v3-19-kit");
    await page.getByRole("region", { name: "DecisionWizard" }).evaluate((el) => el.scrollIntoView({ block: "start" }));
    await shot("v3-20-kit-wizard-plans");
    await page.getByRole("region", { name: "StatusBar" }).evaluate((el) => el.scrollIntoView({ block: "end" }));
    await shot("v3-21-kit-nextsteps-statusbar");
  });

  console.log(errors.length ? `\n${errors.length} console messages:\n${errors.join("\n")}` : "\n0 console errors or warnings");
  console.log(failed ? `${failed} step(s) failed` : "all steps passed");
  await browser.close();
  process.exit(failed || errors.length ? 1 : 0);
})();
