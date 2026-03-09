(function (globalScope) {
  function getTodoStatusMeta(status) {
    switch (status) {
      case "processing":
        return { label: "处理中", tone: "processing" };
      case "completed":
        return { label: "已完成", tone: "completed" };
      default:
        return { label: "待处理", tone: "pending" };
    }
  }

  function buildCustomerSummary(customer) {
    const payload = customer && typeof customer === "object" ? customer : {};
    const parts = [];
    if (typeof payload.name === "string" && payload.name.trim()) {
      parts.push(payload.name.trim());
    }
    if (typeof payload.phone === "string" && payload.phone.trim()) {
      parts.push(payload.phone.trim());
    }
    if (typeof payload.company === "string" && payload.company.trim()) {
      parts.push(payload.company.trim());
    }
    if (typeof payload.wechatNo === "string" && payload.wechatNo.trim()) {
      parts.push(`微信号: ${payload.wechatNo.trim()}`);
    }
    return parts.length > 0 ? parts.join(" / ") : "未补充客户信息";
  }

  const api = {
    buildCustomerSummary,
    getTodoStatusMeta
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  globalScope.OrderRuntimeHelpers = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
