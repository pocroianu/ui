import { build } from "vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";
import assert from "node:assert/strict";
import test from "node:test";
const [{ output }] = await build({
  configFile: false,
  logLevel: "error",
  build: { write: false, lib: { entry: "tests/preact.mjs", formats: ["es"] } },
});
const chunk = output.find((x) => x.type === "chunk");
// The framework-free entries must not pull in any runtime.
const plain = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    lib: {
      entry: ["chart", "compare", "dom", "format"].map((name) =>
        fileURLToPath(import.meta.resolve("@pocroianu/ui/" + name)),
      ),
      formats: ["es"],
    },
  },
});
for (const { modules } of plain[0].output)
  for (const name of Object.keys(modules ?? {}))
    assert.doesNotMatch(name.replaceAll("\\", "/"), /node_modules/);
for (const name of Object.keys(chunk.modules))
  assert.doesNotMatch(
    name.replaceAll("\\", "/"),
    /node_modules\/(react|react-dom|motion|framer-motion)\//,
  );
for (const name of (process.env.BROWSERS || "chrome").split(",")) {
  test(name + " React playground and Preact bundle", async () => {
    const browser = await (name === "chrome" ? chromium : { firefox, webkit }[name]).launch(
      name === "chrome" ? { channel: "chrome" } : {},
    );
    try {
      const p = await browser.newPage({
        viewport: { width: 360, height: 800 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(4000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.host !== "localhost") return route.abort();
        const path = url.pathname;
        if (path === "/")
          return route.fulfill({
            contentType: "text/html",
            body: '<!doctype html><link rel="stylesheet" href="/styles.css"><body><script type="module" src="/example.js"></script>',
          });
        if (path === "/example.js")
          return route.fulfill({ contentType: "text/javascript", body: chunk.code });
        if (path === "/styles.css")
          return route.fulfill({ contentType: "text/css", body: readFileSync("dist/styles.css") });
        return route.fulfill({ path: "demo/dist/" + (path.slice(4) || "index.html") });
      });
      await p.goto("https://localhost/");
      const input = p.getByRole("textbox", { name: "Amount" });
      await input.fill("12.5");
      await input.press("Enter");
      assert.equal(await p.innerText("#value"), "12,5");
      await input.fill("12abc3");
      assert.equal(await input.getAttribute("aria-invalid"), "true");
      await input.press("Escape");
      await input.press("Tab");
      assert.equal(await input.inputValue(), "12,5");
      await p.getByRole("slider", { name: "Amount slider" }).press("ArrowRight");
      assert.equal(await p.innerText("#value"), "13");
      await p.getByText("Pin result").click();
      await p.getByRole("switch").press("Space");
      assert.equal(await p.locator("dd").last().innerText(), "+10");
      await p.getByText("Clear comparison").click();
      assert.equal(await p.locator("dd").count(), 0);
      // The same data components run on Preact.
      const trend = p.getByRole("slider", { name: "Trend" });
      await trend.press("ArrowLeft");
      assert.equal(await trend.getAttribute("aria-valuetext"), "2024: Pay 100");
      await p.getByRole("button", { name: "Increase" }).click();
      await p.getByRole("combobox", { name: "Start" }).selectOption("2030");
      await trend.press("End");
      assert.equal(await trend.getAttribute("aria-valuetext"), "2032: Pay 300");
      const totals = p.getByRole("slider", { name: "Totals" });
      const { width: plotWidth } = await totals.boundingBox();
      await totals.hover({ position: { x: plotWidth / 2 + 10, y: 60 } });
      assert.match(
        await p.getByRole("slider", { name: "Totals" }).getAttribute("aria-valuetext"),
        /^2031/,
      );
      const named = p.getByRole("textbox", { name: "Name" });
      assert.equal(await named.getAttribute("aria-invalid"), "true");
      await named.fill("Ana");
      assert.equal(await named.getAttribute("aria-invalid"), null);
      assert.equal(await p.locator(".pui-scenarios .pui-delta").innerText(), "+50");
      await p.getByRole("button", { name: "Person" }).click();
      assert.equal(await p.locator("[aria-sort=ascending]").count(), 1);
      assert.equal(await p.locator("tbody tr").last().innerText(), "Bo");
      await p.goto("https://localhost/ui/#controls");
      const controls = p.locator("#controls");
      await controls.getByText("Pin result").click();
      await controls.getByRole("button", { name: "18.000 RON" }).click();
      assert.match(await controls.locator("dd").last().innerText(), /3\.510/);
      await controls.getByText("English", { exact: true }).click();
      assert.equal(await controls.getByRole("textbox").inputValue(), "18,000");
      await controls.getByRole("tab", { name: "Annual view" }).click();
      assert.match(await controls.locator("dd").last().innerText(), /42,120/);
      const chart = p.locator("#charts").getByRole("slider");
      await chart.press("Home");
      assert.match(await chart.getAttribute("aria-valuetext"), /^Year 1: /);
      await p.locator("#charts").getByText("Yearly growth", { exact: true }).click();
      await p.locator("#charts").getByRole("button", { name: "One year more" }).click();
      assert.equal(await chart.getAttribute("aria-valuemax"), "13");
      await p.locator("#charts .pui-plot-data summary").click();
      assert.equal(await p.locator("#charts tbody tr").count(), 13);
      await p.locator("#charts .pui-plot-data summary").click();
      const scenarios = p.locator("#scenarios");
      await scenarios.getByRole("combobox").selectOption("With a raise");
      assert.match(await scenarios.locator("tbody tr").first().innerText(), /-878/);
      const email = p.getByRole("textbox", { name: "Email" });
      assert.equal(await email.getAttribute("aria-invalid"), "true");
      await email.fill("ana@example.com");
      assert.equal(await email.getAttribute("aria-invalid"), null);
      for (const width of [320, 390, 1280]) {
        await p.setViewportSize({ width, height: 800 });
        assert.ok(
          await p
            .locator(".pui-header-actions")
            .evaluate((el) => el.getBoundingClientRect().right <= innerWidth),
          "Header overflow at " + width,
        );
        assert.ok(
          await controls
            .locator(".pg-preview")
            .evaluate(
              (el) =>
                el.getBoundingClientRect().right <= innerWidth + 1 &&
                el.scrollWidth <= el.clientWidth + 1,
            ),
          "Controls overflow at " + width,
        );
        for (const id of ["charts", "tables", "scenarios", "forms"]) {
          assert.ok(
            await p
              .locator("#" + id + " .pg-preview")
              .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
            id + " overflow at " + width,
          );
        }
        // Rows stack on phones and stay a grid on wide screens. Table roles survive both.
        const row = p.locator("#tables tbody tr").first();
        const display = await row.evaluate((el) => getComputedStyle(el).display);
        assert.equal(display, width < 480 ? "block" : "table-row");
        assert.equal(await p.locator("#tables").getByRole("cell").count(), 18);
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
