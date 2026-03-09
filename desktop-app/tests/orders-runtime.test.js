const test = require("node:test");
const assert = require("node:assert/strict");
const runtime = require("../../ops-admin-web/dist/orders-runtime.js");

test("buildListPath omits filter for all", () => {
  assert.equal(runtime.buildListPath("all"), "/v1/admin/service-todos");
});

test("buildListPath includes status query for filtered list", () => {
  assert.equal(runtime.buildListPath("processing"), "/v1/admin/service-todos?status=processing");
});

test("buildUpdatePayload trims operator inputs", () => {
  assert.deepEqual(runtime.buildUpdatePayload("completed", " 客服A ", " 已联系客户 "), {
    status: "completed",
    assignedTo: "客服A",
    processedNote: "已联系客户"
  });
});

test("formatCurrency keeps two decimals", () => {
  assert.equal(runtime.formatCurrency(99), "¥99.00");
});

test("formatTime returns placeholder for invalid timestamps", () => {
  assert.equal(runtime.formatTime(0), "--");
});
