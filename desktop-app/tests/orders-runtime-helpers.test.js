const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const helperPath = path.resolve(
  __dirname,
  "..",
  "..",
  "ops-admin-web",
  "dist",
  "orders-runtime-helpers.js"
);

function loadHelpers() {
  delete require.cache[helperPath];
  return require(helperPath);
}

test("getTodoStatusMeta returns label and tone for supported statuses", () => {
  const { getTodoStatusMeta } = loadHelpers();

  assert.deepEqual(getTodoStatusMeta("pending"), { label: "待处理", tone: "pending" });
  assert.deepEqual(getTodoStatusMeta("processing"), { label: "处理中", tone: "processing" });
  assert.deepEqual(getTodoStatusMeta("completed"), { label: "已完成", tone: "completed" });
});

test("buildCustomerSummary joins available fields and skips blanks", () => {
  const { buildCustomerSummary } = loadHelpers();

  assert.equal(
    buildCustomerSummary({
      name: "张三",
      phone: "13800000000",
      company: "星云科技",
      wechatNo: "starcloud-service"
    }),
    "张三 / 13800000000 / 星云科技 / 微信号: starcloud-service"
  );

  assert.equal(buildCustomerSummary({}), "未补充客户信息");
});
