import { build } from "vite";
import { readFileSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright-core";
import assert from "node:assert/strict";
import test from "node:test";
const [{ output }] = await build({
  configFile: false,
  logLevel: "error",
  build: { write: false, lib: { entry: "tests/preact.mjs", formats: ["es"] } },
});
const chunk = output.find((x) => x.type === "chunk");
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
      const input = p.getByRole("textbox");
      await input.fill("12.5");
      await input.press("Enter");
      assert.equal(await p.innerText("#value"), "12,5");
      await input.fill("12abc3");
      assert.equal(await input.getAttribute("aria-invalid"), "true");
      await input.press("Escape");
      await input.press("Tab");
      assert.equal(await input.inputValue(), "12,5");
      await p.getByRole("slider").press("ArrowRight");
      assert.equal(await p.innerText("#value"), "13");
      await p.getByText("Pin result").click();
      await p.getByRole("switch").press("Space");
      assert.equal(await p.locator("dd").last().innerText(), "+10");
      await p.getByText("Clear comparison").click();
      assert.equal(await p.locator("dd").count(), 0);
      await p.goto("https://localhost/ui/#controls");
      const controls = p.locator("#controls");
      await controls.getByText("Pin result").click();
      await controls.getByRole("button", { name: "18.000 RON" }).click();
      assert.match(await controls.locator("dd").last().innerText(), /3\.510/);
      await controls.getByText("English", { exact: true }).click();
      assert.equal(await controls.getByRole("textbox").inputValue(), "18,000");
      await controls.getByRole("tab", { name: "Annual view" }).click();
      assert.match(await controls.locator("dd").last().innerText(), /42,120/);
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
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
