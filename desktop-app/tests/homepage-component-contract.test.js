const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

const indexWxmlPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "pages",
  "index",
  "index.wxml"
);
const footerTsPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "components",
  "footer",
  "footer.ts"
);
const footerWxmlPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "components",
  "footer",
  "footer.wxml"
);
const floatingCsTsPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "components",
  "floating-cs",
  "floating-cs.ts"
);
const floatingCsWxmlPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "components",
  "floating-cs",
  "floating-cs.wxml"
);

test("homepage page and components accept synced footer and service button config", async () => {
  const [indexWxml, footerTs, footerWxml, floatingCsTs, floatingCsWxml] = await Promise.all([
    fs.readFile(indexWxmlPath, "utf8"),
    fs.readFile(footerTsPath, "utf8"),
    fs.readFile(footerWxmlPath, "utf8"),
    fs.readFile(floatingCsTsPath, "utf8"),
    fs.readFile(floatingCsWxmlPath, "utf8")
  ]);

  assert.match(indexWxml, /<footer[^>]+footer=/);
  assert.match(indexWxml, /<floating-cs[^>]+serviceButton=/);
  assert.match(indexWxml, /wx:for="{{cards}}"/);
  assert.doesNotMatch(indexWxml, /imageVideoServices/);
  assert.doesNotMatch(indexWxml, /aiServices/);
  assert.match(footerTs, /properties/);
  assert.match(footerTs, /footer/);
  assert.match(footerWxml, /wx:for=/);
  assert.match(floatingCsTs, /serviceButton/);
  assert.match(floatingCsTs, /serviceButton\?\.route/);
  assert.match(floatingCsWxml, /💬/);
  assert.match(floatingCsWxml, /✕/);
  assert.match(floatingCsWxml, /🤖/);
  assert.match(floatingCsWxml, /📱/);
  assert.match(floatingCsWxml, /扫码添加微信/);
  assert.match(floatingCsWxml, /长按识别二维码添加好友/);
  assert.match(floatingCsWxml, /serviceButton\.text/);
});
