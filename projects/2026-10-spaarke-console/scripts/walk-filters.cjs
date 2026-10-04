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
  const card = (name) => page.getByRole("group", { name: "Filter by what has to be done" }).getByRole("button", { name: new RegExp(name) });

  await page.goto(BASE);
  await page.getByText("issues to decide").first().waitFor();
  await shot("v21-01-cards");

  await step("filter: ask outside counsel", async () => {
    await card("Ask outside counsel").click();
    await page.getByText(/Showing 3 of 5/).waitFor();
    await page.getByText(/not in this filter/).waitFor();
    if ((await card("Ask outside counsel").getAttribute("aria-pressed")) !== "true") throw new Error("card not pressed");
    await shot("v21-02-filtered");
  });

  await step("review these 3 → confirm all three", async () => {
    await page.getByRole("button", { name: "Review these 3" }).click();
    await page.getByText(/3 open issues in “Ask outside counsel”/).waitFor();
    await shot("v21-03-review-filtered");
    for (let i = 0; i < 3; i++) {
      await page.getByRole("radio", { name: /Send budget inquiry/ }).check();
      await page.getByRole("button", { name: "Send budget inquiry & record" }).click();
      await page.waitForTimeout(300);
    }
    await page.getByText(/Every “Ask outside counsel” issue is decided/).waitFor();
    await shot("v21-04-filter-done");
  });

  await step("review the other 2", async () => {
    await page.getByRole("button", { name: /Review the other 2/ }).click();
    await page.getByText("What was found").waitFor();
    await page.getByRole("button", { name: "All issues" }).click();
    await page.getByText(/3 of 5 decided today/).waitFor();
    await shot("v21-05-after");
  });

  await step("toggle off by clicking again", async () => {
    await card("Chase a reply").click();
    await page.getByText(/Showing 1 of 2/).waitFor();
    await card("Chase a reply").click();
    if (await page.getByText(/Showing/).count()) throw new Error("filter still on");
  });

  await step("empty card disabled", async () => {
    if (!(await card("Ask outside counsel").isDisabled())) throw new Error("empty card should be disabled");
  });

  await step("dark", async () => {
    await page.getByRole("switch", { name: "Dark mode" }).click();
    await card("Approve or rebudget").click();
    await shot("v21-06-dark-filtered");
  });

  await step("kit section", async () => {
    await page.getByRole("button", { name: "Prototype" }).click();
    await page.getByRole("menuitem", { name: "Component kit" }).click();
    await page.getByRole("heading", { name: "CountFilters" }).scrollIntoViewIfNeeded();
    await shot("v21-07-kit");
  });

  console.log("\nCONSOLE/PAGE ERRORS:", errors.length ? "\n" + [...new Set(errors)].join("\n") : "none");
  await browser.close();
})().catch((e) => { console.error("SCRIPT ERROR", e); process.exit(1); });
