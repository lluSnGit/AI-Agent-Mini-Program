const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const geoPageDir = path.resolve(
  __dirname,
  "..",
  "..",
  "AI\u667a\u80fd\u4f53",
  "miniprogram",
  "pages",
  "geo-agent"
);

test("geo-agent footer description uses block text centering", async () => {
  const geoWxmlPath = path.join(geoPageDir, "geo-agent.wxml");
  const geoWxssPath = path.join(geoPageDir, "geo-agent.wxss");

  const [geoWxml, geoWxss] = await Promise.all([
    fs.readFile(geoWxmlPath, "utf8"),
    fs.readFile(geoWxssPath, "utf8")
  ]);

  assert.match(geoWxml, /<text class="footer-brand-desc">[^<]+<\/text>/);
  assert.doesNotMatch(geoWxml, /<view class="footer-brand-desc">/);
  assert.match(geoWxss, /\.footer-brand-desc\s*\{[^}]*display:\s*block/);
  assert.doesNotMatch(geoWxss, /\.footer-brand-desc\s*\{[^}]*display:\s*flex/);
  assert.match(geoWxss, /\.footer-brand-desc\s*\{[^}]*text-align:\s*center/);
});
