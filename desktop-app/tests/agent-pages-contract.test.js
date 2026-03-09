const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const homepageConfigPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "utils",
  "homepage-config.js"
);
const appJsonPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "app.json"
);
const geoPageDir = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "pages",
  "geo-agent"
);
const marketPageDir = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "pages",
  "market-insight-agent"
);

test("homepage config exposes GEO and market insight cards", () => {
  delete require.cache[homepageConfigPath];
  const { LOCAL_HOMEPAGE_CONFIG } = require(homepageConfigPath);

  const geoCard = LOCAL_HOMEPAGE_CONFIG.cards.find((item) => item.id === "geo-agent");
  const marketCard = LOCAL_HOMEPAGE_CONFIG.cards.find(
    (item) => item.id === "market-insight-agent"
  );

  assert.ok(geoCard);
  assert.equal(geoCard.route, "/pages/geo-agent/geo-agent");
  assert.match(geoCard.imageUrl, /GEO智能体\.jpeg/);

  assert.ok(marketCard);
  assert.equal(marketCard.route, "/pages/market-insight-agent/market-insight-agent");
  assert.match(marketCard.imageUrl, /市场洞察分析智能体\.jpg/);
});

test("app.json registers GEO and market insight routes", async () => {
  const appJson = JSON.parse(await fs.readFile(appJsonPath, "utf8"));

  assert.ok(appJson.pages.includes("pages/geo-agent/geo-agent"));
  assert.ok(appJson.pages.includes("pages/market-insight-agent/market-insight-agent"));
});

test("geo and market insight pages exist with native interaction hooks", async () => {
  const geoTsPath = path.join(geoPageDir, "geo-agent.ts");
  const geoWxmlPath = path.join(geoPageDir, "geo-agent.wxml");
  const geoWxssPath = path.join(geoPageDir, "geo-agent.wxss");
  const marketTsPath = path.join(marketPageDir, "market-insight-agent.ts");
  const marketWxmlPath = path.join(marketPageDir, "market-insight-agent.wxml");
  const marketWxssPath = path.join(marketPageDir, "market-insight-agent.wxss");

  const [geoTs, geoWxml, geoWxss, marketTs, marketWxml, marketWxss] = await Promise.all([
    fs.readFile(geoTsPath, "utf8"),
    fs.readFile(geoWxmlPath, "utf8"),
    fs.readFile(geoWxssPath, "utf8"),
    fs.readFile(marketTsPath, "utf8"),
    fs.readFile(marketWxmlPath, "utf8"),
    fs.readFile(marketWxssPath, "utf8")
  ]);

  assert.match(geoTs, /openPayment/);
  assert.match(geoTs, /selectPaymentMethod/);
  assert.match(geoTs, /confirmPay/);
  assert.match(geoTs, /onShareAppMessage/);
  assert.match(geoWxml, /payment-modal/);
  assert.match(geoWxml, /为什么GEO比SEO更紧迫/);
  assert.match(geoWxml, /qr-modal/);
  assert.match(geoWxss, /bottom-bar/);
  assert.match(geoWxss, /card-white/);
  assert.match(geoWxss, /price-highlight/);
  assert.match(geoWxss, /solution-highlight/);
  assert.match(geoWxss, /compare-card/);
  assert.match(geoWxss, /\.primary-button\s*\{[^}]*display:\s*flex/);
  assert.match(geoWxss, /\.primary-button\s*\{[^}]*align-items:\s*center/);
  assert.match(geoWxss, /\.primary-button\s*\{[^}]*justify-content:\s*center/);
  assert.match(geoWxml, /<text class="footer-brand-desc">[^<]+<\/text>/);
  assert.doesNotMatch(geoWxml, /<view class="footer-brand-desc">/);
  assert.match(geoWxss, /\.footer-brand-desc\s*\{[^}]*display:\s*block/);
  assert.match(geoWxss, /\.footer-brand-desc\s*\{[^}]*text-align:\s*center/);
  assert.doesNotMatch(geoWxss, /\.footer-brand-desc\s*\{[^}]*display:\s*flex/);

  assert.match(marketTs, /switchPainTab/);
  assert.match(marketTs, /openOrderModal/);
  assert.match(marketTs, /submitOrder/);
  assert.match(marketTs, /onShareAppMessage/);
  assert.match(marketWxml, /success-toast/);
  assert.match(marketWxml, /data-tab="traditional"/);
  assert.match(marketWxml, /order-modal/);
  assert.match(marketWxss, /text-gradient/);
  assert.match(marketWxss, /glass-strong/);
  assert.match(marketWxss, /price-tag/);
  assert.match(marketWxss, /tab-content/);
  assert.match(marketWxss, /\.hero-section\s*\{[^}]*justify-content:\s*flex-start/);
  assert.doesNotMatch(marketWxss, /\.hero-section\s*\{[^}]*min-height:\s*100vh/);
  assert.doesNotMatch(marketWxss, /\.hero-content\s*\{[^}]*margin-top:\s*120rpx/);
  assert.match(marketWxss, /\.price-buy-button\s*\{[^}]*display:\s*flex/);
  assert.match(marketWxss, /\.price-buy-button\s*\{[^}]*align-items:\s*center/);
  assert.match(marketWxss, /\.price-buy-button\s*\{[^}]*justify-content:\s*center/);
  assert.match(marketWxss, /\.pain-tab\s*\{[^}]*display:\s*flex/);
  assert.match(marketWxss, /\.pain-tab\s*\{[^}]*align-items:\s*center/);
  assert.match(marketWxss, /\.pain-tab\s*\{[^}]*justify-content:\s*center/);
});
