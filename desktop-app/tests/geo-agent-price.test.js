const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const geoPageDir = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "pages",
  "geo-agent"
);

test("geo-agent uses 0.01 yuan test price consistently", async () => {
  const geoTsPath = path.join(geoPageDir, "geo-agent.ts");
  const geoWxmlPath = path.join(geoPageDir, "geo-agent.wxml");

  const [geoTs, geoWxml] = await Promise.all([
    fs.readFile(geoTsPath, "utf8"),
    fs.readFile(geoWxmlPath, "utf8")
  ]);

  assert.match(geoTs, /price:\s*0\.01,/);
  assert.match(geoWxml, /<text class="bottom-button-text white-text">\{\{price\}\} 元<\/text>/);
  assert.doesNotMatch(geoWxml, />399 元</);
});
