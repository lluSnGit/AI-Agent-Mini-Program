const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const miniprogramDir = path.resolve(
  __dirname,
  "..",
  "..",
  "AI\u667a\u80fd\u4f53",
  "miniprogram"
);
const homepageConfigPath = path.join(miniprogramDir, "utils", "homepage-config.js");
const appJsonPath = path.join(miniprogramDir, "app.json");

test("enabled homepage cards point to registered pages with source files", async () => {
  delete require.cache[homepageConfigPath];
  const { LOCAL_HOMEPAGE_CONFIG } = require(homepageConfigPath);
  const appJson = JSON.parse(await fs.readFile(appJsonPath, "utf8"));
  const registeredPages = new Set(appJson.pages);
  const enabledCards = LOCAL_HOMEPAGE_CONFIG.cards.filter(
    (item) => item.enabled && typeof item.route === "string" && item.route.startsWith("/pages/")
  );

  for (const card of enabledCards) {
    const routePath = card.route.slice(1);
    assert.ok(registeredPages.has(routePath), `${card.id} route is not registered: ${card.route}`);

    const pageBasePath = path.join(miniprogramDir, routePath);
    await fs.access(`${pageBasePath}.json`);
    await fs.access(`${pageBasePath}.wxml`);
    await fs.access(`${pageBasePath}.wxss`);

    const hasTs = await fs.access(`${pageBasePath}.ts`).then(() => true).catch(() => false);
    const hasJs = await fs.access(`${pageBasePath}.js`).then(() => true).catch(() => false);
    assert.ok(hasTs || hasJs, `${card.id} page script is missing: ${card.route}`);
  }
});
