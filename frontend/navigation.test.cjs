// After npm run build, run with node navigation.test.cjs and jsdom on NODE_PATH.
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { JSDOM } = require("jsdom");

test("Continue opens Timeline even when scrollTo returns a Promise", async (t) => {
  const dist = join(__dirname, "dist");
  const { window } = new JSDOM(readFileSync(join(dist, "index.html")), {
    url: "http://localhost/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  t.after(() => window.close());
  window.scrollTo = async () => {};
  window.fetch = async () =>
    Response.json({ demo: false, items: [], reminders: [] });
  const script = window.document.querySelector('script[type="module"]');
  window.eval(readFileSync(join(dist, script.getAttribute("src")), "utf8"));

  async function button(label) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const match = [...window.document.querySelectorAll("button")].find(
        (b) =>
          b.textContent.trim() === label ||
          b.getAttribute("aria-label") === label,
      );
      if (match) return match;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error("Missing button " + label);
  }

  (await button("Continue with manual paste")).click();
  (await button("Paste invite")).click();
  await button("Save");
});
