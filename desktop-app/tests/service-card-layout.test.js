const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const serviceCardWxmlPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI\u667a\u80fd\u4f53",
  "miniprogram",
  "components",
  "service-card",
  "service-card.wxml"
);
const serviceCardWxssPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI\u667a\u80fd\u4f53",
  "miniprogram",
  "components",
  "service-card",
  "service-card.wxss"
);

test("homepage service cards keep equal height without pushing descriptions to the bottom", async () => {
  const [wxml, wxss] = await Promise.all([
    fs.readFile(serviceCardWxmlPath, "utf8"),
    fs.readFile(serviceCardWxssPath, "utf8")
  ]);

  assert.match(wxml, /<view class="card-image-wrap">\s*<image class="card-image" src="\{\{image\}\}" mode="aspectFill" \/>/);
  assert.match(wxss, /\.card\s*\{[^}]*display:\s*flex/);
  assert.match(wxss, /\.card\s*\{[^}]*flex-direction:\s*column/);
  assert.match(wxss, /\.card\s*\{[^}]*min-height:\s*100%/);
  assert.match(wxss, /\.card-image-wrap\s*\{[^}]*padding-top:\s*66\.6667%/);
  assert.match(wxss, /\.card-image-wrap\s*\{[^}]*overflow:\s*hidden/);
  assert.match(wxss, /\.card-image\s*\{[^}]*position:\s*absolute/);
  assert.match(wxss, /\.card-image\s*\{[^}]*height:\s*100%/);
  assert.doesNotMatch(wxss, /\.card-content\s*\{[^}]*flex:\s*1/);
  assert.doesNotMatch(wxss, /\.card-content\s*\{[^}]*justify-content:\s*flex-end/);
  assert.doesNotMatch(wxss, /\.card-desc\s*\{[^}]*margin-top:\s*auto/);
  assert.match(wxss, /\.card-title\s*\{[^}]*margin-bottom:\s*8rpx/);
});
