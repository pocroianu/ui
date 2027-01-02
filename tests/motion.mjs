import { chromium, firefox, webkit } from "playwright-core";
import assert from "node:assert/strict";
import test from "node:test";

// Runs against the built playground, the only page that ships the Motion springs.
const ROOT = "https://localhost/ui/";

async function open(browser, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options });
  page.setDefaultTimeout(5000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.route("**/*", (route) => {
    const { host, pathname } = new URL(route.request().url());
    if (host !== "localhost") return route.abort();
    return route.fulfill({ path: "demo/dist/" + (pathname.slice(4) || "index.html") });
  });
  await page.goto(ROOT);
  await page.getByRole("tab").first().waitFor();
  return page;
}

// Records how far the indicator is from the selected option on every frame around an action.
async function drift(page, { group, option, indicator }, act) {
  await page.evaluate(
    ([group, option, indicator]) => {
      const root = document.querySelector(group);
      const first = root.querySelector(option);
      const samples = (window.samples = []);
      window.sampling = true;
      (function frame() {
        const active = root.querySelector(option);
        const mark = active?.querySelector(indicator);
        if (active !== first && mark) {
          const a = active.getBoundingClientRect();
          const b = mark.getBoundingClientRect();
          samples.push(Math.abs(a.left - b.left) + Math.abs(a.width - b.width));
        }
        if (window.sampling) requestAnimationFrame(frame);
      })();
    },
    [group, option, indicator],
  );
  await act();
  await page.waitForTimeout(600);
  return page.evaluate(() => {
    window.sampling = false;
    return { max: Math.max(...window.samples), end: window.samples.at(-1) };
  });
}

const TABS = {
  group: "#controls .pui-tabs-list",
  option: '[data-state="active"]',
  indicator: ".pui-tab-indicator",
};
const SEGMENTS = {
  group: "#controls .pui-segments",
  option: '[data-active="true"]',
  indicator: ".pui-segment-pill",
};
const THEMES = {
  group: ".pui-theme-toggle",
  option: '[data-active="true"]',
  indicator: ".pui-theme-pill",
};

for (const name of (process.env.BROWSERS || "chrome").split(",")) {
  test(name + " motion", async (t) => {
    const browser = await (name === "chrome" ? chromium : { firefox, webkit }[name]).launch(
      name === "chrome" ? { channel: "chrome" } : {},
    );
    const run = (title, options, fn) =>
      t.test(title, async () => {
        const page = await open(browser, options);
        try {
          await fn(page);
          assert.deepEqual(page.errors, []);
        } finally {
          await page.close();
        }
      });
    try {
      for (const colorScheme of ["light", "dark"])
        await run("engraving and hero figure follow the slider, " + colorScheme, { colorScheme }, async (page) => {
          const stage = page.locator(".stage");
          await stage.getByRole("slider").focus();
          for (const [key, share, net] of [
            ["End", 1, "17.550"],
            ["Home", 0, "2.340"],
          ]) {
            await page.keyboard.press(key);
            const now = await stage.evaluate(
              (el) =>
                new Promise((done) =>
                  requestAnimationFrame(() => {
                    const panel = el.querySelector(".pui-result");
                    done({
                      rotate: parseFloat(getComputedStyle(panel, "::after").rotate) || 0,
                      share: Number(panel.style.getPropertyValue("--pui-share")),
                      value: panel.querySelector(".pui-result-value").textContent,
                    });
                  }),
                ),
            );
            assert.equal(now.share, share);
            assert.ok(Math.abs(now.rotate - share * 60) < 0.1, "Engraving lags at " + now.rotate);
            assert.ok(now.value.startsWith(net), "Figure lags at " + now.value);
          }
        });

      await run("keyboard selection is immediate and pointer selection glides", {}, async (page) => {
        const tab = (label) => page.getByRole("tab", { name: label });
        const byPointer = await drift(page, TABS, () => tab("Annual view").click());
        assert.ok(byPointer.max > 5, "Pointer feedback missing");
        assert.ok(byPointer.end < 1);
        const byKey = await drift(page, TABS, () => page.keyboard.press("ArrowLeft"));
        assert.ok(byKey.max < 1, "Tab indicator trails the keyboard by " + byKey.max);
        assert.equal(await tab("Monthly view").getAttribute("aria-selected"), "true");
        await tab("Annual view").focus();
        const byEnter = await drift(page, TABS, () => page.keyboard.press("Enter"));
        assert.ok(byEnter.max < 1, "Enter glides by " + byEnter.max);

        const segments = page.locator(SEGMENTS.group);
        const clicked = await drift(page, SEGMENTS, () => segments.getByText("English").click());
        assert.ok(clicked.max > 5 && clicked.end < 1);
        const arrowed = await drift(page, SEGMENTS, () => page.keyboard.press("ArrowLeft"));
        assert.ok(arrowed.max < 1, "Segment pill trails the keyboard by " + arrowed.max);

        await page.getByRole("radio", { name: "Dark", exact: true }).focus();
        const themed = await drift(page, THEMES, () => page.keyboard.press("Enter"));
        assert.ok(themed.max < 1, "Theme pill trails the keyboard by " + themed.max);
      });

      await run("keyboard takes over a gliding indicator", {}, async (page) => {
        await page.getByRole("tab", { name: "Annual view" }).click();
        const result = await drift(page, TABS, () => page.keyboard.press("ArrowLeft"));
        assert.ok(result.max < 1 && result.end < 1, "Jumped by " + result.max);
      });

      await run("indicators ignore layout shifts above them", {}, async (page) => {
        await page.evaluate(() => {
          window.offsets = [];
          const list = document.querySelector("#charts .pui-segments");
          (function frame() {
            const option = list.querySelector('[data-active="true"]').getBoundingClientRect();
            const mark = list.querySelector(".pui-segment-pill").getBoundingClientRect();
            window.offsets.push(option.bottom - mark.bottom);
            requestAnimationFrame(frame);
          })();
        });
        const before = await page.locator("#charts").boundingBox();
        await page.locator("#controls").getByText("Pin result").click();
        await page.waitForTimeout(400);
        const after = await page.locator("#charts").boundingBox();
        assert.notEqual(before.y, after.y);
        const offsets = await page.evaluate(() => window.offsets);
        assert.ok(Math.max(...offsets) - Math.min(...offsets) < 1, "Indicator left its option");
      });

      await run("switch thumb is immediate from the keyboard", {}, async (page) => {
        const toggle = page.locator("#controls").getByRole("switch");
        const travel = async (act) => {
          await page.evaluate(() => {
            const thumb = document.querySelector("#controls .pui-switch-thumb");
            const start = thumb.getBoundingClientRect().left;
            window.steps = new Set();
            const stop = performance.now() + 500;
            (function frame() {
              const left = Math.round(thumb.getBoundingClientRect().left - start);
              window.steps.add(left);
              if (performance.now() < stop) requestAnimationFrame(frame);
            })();
          });
          await act();
          await page.waitForTimeout(550);
          return page.evaluate(() => [...window.steps].filter((n) => n && Math.abs(n) < 17).length);
        };
        assert.ok((await travel(() => toggle.click())) > 0, "Pointer feedback missing");
        assert.equal(await travel(() => page.keyboard.press("Space")), 0);
      });

      await run("tooltip grows from its trigger", {}, async (page) => {
        const trigger = page.getByRole("button", { name: "Explain tax rate" });
        const origin = () =>
          page.evaluate(() => {
            const tip = document.querySelector('[role="tooltip"]');
            const [x, y] = getComputedStyle(tip).transformOrigin.split(" ").map(parseFloat);
            const root = tip.offsetParent.getBoundingClientRect();
            const box = document.querySelector(".pui-tip-trigger").getBoundingClientRect();
            return {
              x: root.left + tip.offsetLeft + x - (box.left + box.width / 2),
              y: root.top + tip.offsetTop + y - box.top,
            };
          });
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 800 });
          await trigger.scrollIntoViewIfNeeded();
          await trigger.hover();
          await page.getByRole("tooltip").waitFor();
          const { x, y } = await origin();
          assert.ok(Math.abs(x) < 1.5 && Math.abs(y) < 1.5, "Origin is off by " + [x, y]);
          const box = await page.getByRole("tooltip").boundingBox();
          assert.ok(box.x >= 0 && box.x + box.width <= width, "Tooltip leaves the screen");
          await page.mouse.move(0, 0);
          await page.getByRole("tooltip").waitFor({ state: "detached" });
        }
      });

      await run("focus shows help without animating", {}, async (page) => {
        await page.getByRole("button", { name: "Reset", exact: true }).focus();
        await page.evaluate(() => {
          window.opacities = [];
          (function frame() {
            const tip = document.querySelector('[role="tooltip"]');
            if (tip) window.opacities.push(Number(getComputedStyle(tip).opacity));
            requestAnimationFrame(frame);
          })();
        });
        // Safari skips buttons on Tab unless Option is held.
        await page.keyboard.press(name === "webkit" ? "Alt+Tab" : "Tab");
        await page.getByRole("tooltip").waitFor();
        await page.waitForFunction(() => window.opacities.length > 5);
        assert.equal(await page.evaluate(() => Math.min(...window.opacities)), 1);
        await page.keyboard.press("Escape");
        await page.getByRole("tooltip").waitFor({ state: "detached" });
      });

      await run("dialog can be closed while it opens and restores focus", {}, async (page) => {
        const opener = page.getByRole("button", { name: "Open dialog" });
        await opener.focus();
        await opener.click();
        const inside = await page.evaluate(() =>
          Boolean(document.activeElement?.closest("dialog.pui-dialog")),
        );
        assert.equal(inside, true, "Focus did not move into the dialog");
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        const restored = await opener.evaluate((el) => document.activeElement === el);
        assert.equal(restored, true, "Focus did not return to the dialog trigger");
      });

      await run("result change receipt updates without shifting panel height", {}, async (page) => {
        const panel = page.locator(".stage .pui-result");
        const before = (await panel.boundingBox()).height;
        await panel.getByRole("button", { name: "Pin baseline" }).click();
        await page.locator(".stage .pui-chip").nth(2).click();
        assert.match(await panel.locator(".pui-result-delta").innerText(), /^\+3\.510/);
        const after = (await panel.boundingBox()).height;
        assert.ok(Math.abs(after - before) < 1, "Panel height shifted by " + (after - before));
      });

      await run(
        "taps open help and select a slice",
        { hasTouch: true, viewport: { width: 390, height: 800 } },
        async (page) => {
          const trigger = page.getByRole("button", { name: "Explain tax rate" });
          await trigger.tap();
          await page.waitForTimeout(300);
          assert.equal(await page.getByRole("tooltip").count(), 1, "Help closed on the same tap");
          await trigger.tap();
          await page.getByRole("tooltip").waitFor({ state: "detached" });
          const slice = page.locator("#breakdowns .pui-legend").nth(1);
          await slice.tap();
          await page.waitForTimeout(100);
          assert.equal(await slice.getAttribute("aria-pressed"), "true");
          await slice.tap();
          await page.waitForTimeout(100);
          assert.equal(await slice.getAttribute("aria-pressed"), "false");
        },
      );

      // Only Chrome emulates a device without hover.
      if (name === "chrome")
        await run(
          "a tapped chip does not keep its hover color",
          { hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } },
          async (page) => {
            const chips = page.locator(".stage .pui-chip");
            const border = (i) => chips.nth(i).evaluate((el) => getComputedStyle(el).borderColor);
            await chips.nth(0).tap();
            await page.waitForTimeout(250);
            assert.equal(await border(0), await border(1));
          },
        );

      await run("reduced motion keeps every change still", { reducedMotion: "reduce" }, async (page) => {
        const tabs = await drift(page, TABS, () =>
          page.getByRole("tab", { name: "Annual view" }).click(),
        );
        assert.ok(tabs.max < 1, "Tab indicator moves by " + tabs.max);
        await page.locator(".stage").getByRole("slider").press("End");
        const rotate = await page.evaluate(
          () => getComputedStyle(document.querySelector(".stage .pui-result"), "::after").rotate,
        );
        assert.equal(rotate, "none");
        await page.getByRole("button", { name: "Explain tax rate" }).hover();
        const tip = page.getByRole("tooltip");
        await tip.waitFor();
        // Motion needs one frame to apply the final state.
        const transform = await tip.evaluate(
          (el) =>
            new Promise((done) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => done(getComputedStyle(el).transform)),
              ),
            ),
        );
        assert.match(transform, /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
      });
    } finally {
      // Windows Firefox can fail while closing its last context.
      await browser.close().catch((error) => {
        if (name !== "firefox" || process.platform !== "win32") throw error;
      });
    }
  });
}
