const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const pageDir = path.resolve(
  __dirname,
  "..",
  "..",
  "AI\u667a\u80fd\u4f53",
  "miniprogram",
  "pages",
  "openclaw-assistant"
);

test("openclaw assistant page keeps the landing page flow and visual constraints", async () => {
  const tsPath = path.join(pageDir, "openclaw-assistant.ts");
  const wxmlPath = path.join(pageDir, "openclaw-assistant.wxml");
  const wxssPath = path.join(pageDir, "openclaw-assistant.wxss");
  const jsonPath = path.join(pageDir, "openclaw-assistant.json");

  const [ts, wxml, wxss, json] = await Promise.all([
    fs.readFile(tsPath, "utf8"),
    fs.readFile(wxmlPath, "utf8"),
    fs.readFile(wxssPath, "utf8"),
    fs.readFile(jsonPath, "utf8")
  ]);

  assert.match(wxml, /plan-icon-image/);
  assert.match(wxml, /payment-modal/);
  assert.match(wxml, /qr-modal/);
  assert.doesNotMatch(wxml, /footer-consult-btn/);
  assert.doesNotMatch(wxml, /footer-brand-desc/);
  assert.doesNotMatch(wxml, /微信咨询/);
  assert.doesNotMatch(wxml, /chat-messages/);

  assert.match(ts, /iconUrl/);
  assert.match(ts, /openclaw-cloud\.svg/);
  assert.match(ts, /openclaw-desktop\.svg/);
  assert.match(ts, /openPayment/);
  assert.match(ts, /selectPaymentMethod/);
  assert.match(ts, /confirmPay/);
  assert.doesNotMatch(ts, /openWechat/);
  assert.doesNotMatch(ts, /showWechatModal/);
  assert.doesNotMatch(ts, /sendMessageToOpenClawStream/);

  assert.match(json, /"navigationBarBackgroundColor":\s*"#ffffff"/);
  assert.match(json, /"navigationBarTextStyle":\s*"black"/);

  assert.match(wxss, /\.plan-grid\s*\{[^}]*margin-bottom:\s*72rpx/);
  assert.match(wxss, /\.plan-icon-image\s*\{/);
  assert.match(wxss, /\.section-title-row\s*\{[^}]*margin-bottom:\s*34rpx/);
  assert.doesNotMatch(wxss, /\.footer-consult-btn\s*\{/);
  assert.doesNotMatch(wxss, /\.wechat-close-btn\s*\{/);
  assert.match(wxss, /\.payment-modal\s*\{/);
  assert.match(wxss, /\.qr-card/);
});
