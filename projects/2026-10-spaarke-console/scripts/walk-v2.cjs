// Scripted walkthrough (Playwright, real Chrome). No local Playwright install in this project — point
// PLAYWRIGHT_PATH at any node_modules/playwright on the machine. Needs `npm run dev` running.
//   node scripts/<this file> [outDir]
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
  // v3 (the wizard) is the default now; this walkthrough covers the v2 in-pane review.
  await page.addInitScript(() => { try { localStorage.setItem("spaarke-console-proto-prefs.v3", JSON.stringify({ layout: "v2" })); } catch { /* ignore */ } });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`[${m.type()}] ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
  const shot = async (name) => { await page.mouse.move(2, 600); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, `${name}.png`) }); console.log("shot", name); };
  const step = async (label, fn) => { try { await fn(); console.log("ok  ", label); } catch (e) { console.log("FAIL", label, "-", e.message.split("\n")[0]); } };

  await page.goto(BASE);
  await page.getByText("issues to decide").first().waitFor();
  await shot("v2-01-list");

  await step("narrative off", async () => {
    await page.getByRole("switch", { name: "Narrative" }).click();
    await shot("v2-02-list-no-narrative");
    await page.getByRole("switch", { name: "Narrative" }).click();
  });

  await step("start review", async () => {
    await page.getByRole("button", { name: "Start review" }).click();
    await page.getByText("What was found").waitFor();
    await shot("v2-03-review-step1");
  });

  await step("how this was determined", async () => {
    await page.getByRole("button", { name: "How this was determined" }).click();
    await page.getByText("Sentence check").scrollIntoViewIfNeeded();
    await shot("v2-04-how-determined");
    await page.getByRole("button", { name: "How this was determined" }).click();
  });

  await step("choose outcome", async () => {
    await page.getByRole("radio", { name: /Send budget inquiry/ }).check();
    await page.getByText("What will happen when you confirm").scrollIntoViewIfNeeded();
    await shot("v2-05-outcome-chosen");
  });

  await step("confirm → next", async () => {
    await page.getByRole("button", { name: "Send budget inquiry & record" }).click();
    await page.getByText(/Recorded DR-0108/).waitFor();
    await shot("v2-06-next-after-confirm");
  });

  await step("dismiss with reason", async () => {
    await page.getByRole("radio", { name: /^Dismiss/ }).check();
    await page.getByRole("radio", { name: "Already approved offline" }).check();
    await page.getByRole("button", { name: "Dismiss & record" }).scrollIntoViewIfNeeded();
    await shot("v2-07-dismiss");
    await page.getByRole("button", { name: "Dismiss & record" }).click();
    await page.getByText(/Recorded DR-0109/).waitFor();
  });

  await step("decide later", async () => {
    await page.getByRole("button", { name: "Decide later" }).click();
    await page.waitForTimeout(300);
    await shot("v2-08-sla-item");
  });

  await step("back to list", async () => {
    await page.getByRole("button", { name: "All issues" }).click();
    await page.getByRole("button", { name: /Closed today/ }).click();
    await shot("v2-09-list-progress");
  });

  await step("assistant proposal → review", async () => {
    await page.getByRole("button", { name: "Prepare my decisions" }).first().click();
    await page.getByRole("button", { name: "Review" }).first().waitFor();
    await page.getByRole("button", { name: "Review" }).first().click();
    await page.getByText("What was found").waitFor();
    await shot("v2-10-assistant-to-review");
  });

  await step("context decisions", async () => {
    await page.getByRole("tab", { name: /^Decisions/ }).click();
    await shot("v2-11-context-decisions");
  });

  await step("component kit", async () => {
    await page.getByRole("button", { name: "Prototype" }).click();
    await page.getByRole("menuitem", { name: "Component kit" }).click();
    await page.getByText("One shape per verb").waitFor();
    await shot("v2-12-kit-top");
    await page.getByRole("heading", { name: "Superseded by the wizard" }).scrollIntoViewIfNeeded(); // v2 components are listed there since v3
    await shot("v2-13-kit-superseded");
    await page.getByRole("button", { name: "Back to the Console" }).click();
  });

  await step("dark", async () => {
    await page.getByRole("switch", { name: "Dark mode" }).click();
    await shot("v2-14-dark-review");
    await page.getByRole("button", { name: "All issues" }).click();
    await shot("v2-15-dark-list");
  });

  await step("v1 still available", async () => {
    await page.getByRole("button", { name: "Prototype" }).click();
    await page.getByRole("menuitemradio", { name: /v1/ }).click();
    await page.keyboard.press("Escape");
    await page.getByText("decisions waiting").first().waitFor();
    console.log("v1 renders");
    await page.getByRole("button", { name: "Prototype" }).click();
    await page.getByRole("menuitemradio", { name: /v2/ }).click();
    await page.keyboard.press("Escape");
  });

  console.log("\nCONSOLE/PAGE ERRORS:", errors.length ? "\n" + [...new Set(errors)].join("\n") : "none");
  await browser.close();
})().catch((e) => { console.error("SCRIPT ERROR", e); process.exit(1); });
