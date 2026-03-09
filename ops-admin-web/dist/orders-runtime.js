(function (globalScope) {
  const isBrowser = typeof document !== "undefined";
  const root = isBrowser ? document.getElementById("orders-root") : null;
  const helpers = globalScope.OrderRuntimeHelpers || {};
  const DEFAULT_BACKEND_URL = "http://127.0.0.1:3100";
  const FILTERS = [
    { key: "all", label: "全部" },
    { key: "pending", label: "待处理" },
    { key: "processing", label: "处理中" },
    { key: "completed", label: "已完成" }
  ];

  const state = {
    backendUrl: DEFAULT_BACKEND_URL,
    statusFilter: "all",
    statusText: "正在加载订单...",
    errorText: "",
    todos: [],
    selectedTodoId: "",
    detail: null,
    saving: false
  };

  function getTodoStatusMeta(status) {
    if (helpers.getTodoStatusMeta) {
      return helpers.getTodoStatusMeta(status);
    }

    if (status === "processing") {
      return { label: "处理中", tone: "processing" };
    }
    if (status === "completed") {
      return { label: "已完成", tone: "completed" };
    }
    return { label: "待处理", tone: "pending" };
  }

  function buildCustomerSummary(customer) {
    if (helpers.buildCustomerSummary) {
      return helpers.buildCustomerSummary(customer);
    }

    return "暂无客户信息";
  }

  function formatCurrency(amount) {
    const value = Number.isFinite(Number(amount)) ? Number(amount) : 0;
    return `¥${value.toFixed(2)}`;
  }

  function formatTime(timestamp) {
    const value = Number(timestamp);
    if (!Number.isFinite(value) || value <= 0) {
      return "--";
    }

    return new Date(value).toLocaleString("zh-CN", {
      hour12: false
    });
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttribute(value) {
    return escapeHtml(value);
  }

  function buildListPath(statusFilter) {
    return statusFilter && statusFilter !== "all"
      ? `/v1/admin/service-todos?status=${encodeURIComponent(statusFilter)}`
      : "/v1/admin/service-todos";
  }

  function buildUpdatePayload(status, assignedTo, processedNote) {
    return {
      status,
      assignedTo: assignedTo ? assignedTo.trim() : "",
      processedNote: processedNote ? processedNote.trim() : ""
    };
  }

  async function requestJson(pathname, options = {}) {
    const response = await fetch(`${state.backendUrl}${pathname}`, {
      method: options.method || "GET",
      headers: {
        ...(options.headers || {}),
        ...(options.body ? { "Content-Type": "application/json" } : {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  }

  async function callDesktopStatus() {
    if (!window.desktopApp || typeof window.desktopApp.getStatus !== "function") {
      return null;
    }

    try {
      return await window.desktopApp.getStatus();
    } catch {
      return null;
    }
  }

  async function loadOrders() {
    state.errorText = "";
    state.statusText = "正在加载订单...";
    render();

    try {
      const desktopStatus = await callDesktopStatus();
      if (desktopStatus && desktopStatus.backendUrl) {
        state.backendUrl = desktopStatus.backendUrl;
      }

      const todos = await requestJson(buildListPath(state.statusFilter));
      state.todos = Array.isArray(todos) ? todos : [];

      if (!state.selectedTodoId && state.todos.length > 0) {
        state.selectedTodoId = state.todos[0].id;
      } else if (state.selectedTodoId) {
        const exists = state.todos.some((item) => item.id === state.selectedTodoId);
        if (!exists) {
          state.selectedTodoId = state.todos[0] ? state.todos[0].id : "";
        }
      }

      if (state.selectedTodoId) {
        await loadTodoDetail(state.selectedTodoId, false);
      } else {
        state.detail = null;
      }

      state.statusText = `已连接后端 ${state.backendUrl}，当前 ${state.todos.length} 条订单`;
    } catch (error) {
      state.errorText = error instanceof Error ? error.message : String(error);
      state.statusText = "加载订单失败";
    }

    render();
  }

  async function loadTodoDetail(todoId, shouldRender = true) {
    if (!todoId) {
      state.detail = null;
      if (shouldRender) {
        render();
      }
      return;
    }

    state.selectedTodoId = todoId;

    try {
      state.detail = await requestJson(`/v1/admin/service-todos/${encodeURIComponent(todoId)}`);
    } catch (error) {
      state.errorText = error instanceof Error ? error.message : String(error);
    }

    if (shouldRender) {
      render();
    }
  }

  function setFilter(statusFilter) {
    if (state.statusFilter === statusFilter) {
      return;
    }

    state.statusFilter = statusFilter;
    state.selectedTodoId = "";
    state.detail = null;
    loadOrders();
  }

  async function saveCurrentTodo() {
    if (!state.detail || state.saving) {
      return;
    }

    const statusNode = root.querySelector("[data-field='status']");
    const assignedToNode = root.querySelector("[data-field='assigned-to']");
    const noteNode = root.querySelector("[data-field='processed-note']");
    const actorNode = root.querySelector("[data-field='actor-id']");
    const payload = buildUpdatePayload(
      statusNode ? statusNode.value : state.detail.status,
      assignedToNode ? assignedToNode.value : state.detail.assignedTo,
      noteNode ? noteNode.value : state.detail.processedNote
    );

    state.saving = true;
    state.statusText = `正在更新工单 ${state.detail.orderNo || state.detail.id}...`;
    render();

    try {
      const updated = await requestJson(`/v1/admin/service-todos/${encodeURIComponent(state.detail.id)}`, {
        method: "PATCH",
        headers: actorNode && actorNode.value.trim()
          ? { "X-Admin-User": actorNode.value.trim() }
          : {},
        body: payload
      });

      state.detail = updated;
      state.statusText = `工单 ${updated.orderNo || updated.id} 已更新`;

      const index = state.todos.findIndex((item) => item.id === updated.id);
      if (index >= 0) {
        state.todos.splice(index, 1, updated);
      }

      if (state.statusFilter !== "all" && updated.status !== state.statusFilter) {
        await loadOrders();
        return;
      }
    } catch (error) {
      state.errorText = error instanceof Error ? error.message : String(error);
      state.statusText = "工单更新失败";
    } finally {
      state.saving = false;
      render();
    }
  }

  function renderList() {
    if (!state.todos.length) {
      return `<div class="empty-state">当前筛选下没有订单工单。</div>`;
    }

    return `<div class="todo-list">${state.todos.map((todo) => {
      const statusMeta = getTodoStatusMeta(todo.status);
      const activeClass = todo.id === state.selectedTodoId ? " todo-card-active" : "";
      return `
        <article class="todo-card${activeClass}" data-action="select-todo" data-todo-id="${escapeAttribute(todo.id)}">
          <div class="todo-card-head">
            <div>
              <h3 class="todo-title">${escapeHtml(todo.productName || todo.title || "未命名工单")}</h3>
              <p class="todo-subtitle">${escapeHtml(todo.orderNo || todo.id)} · ${escapeHtml(todo.source || "--")}</p>
            </div>
            <span class="status-pill status-pill-${escapeAttribute(statusMeta.tone)}">${escapeHtml(statusMeta.label)}</span>
          </div>
          <div class="todo-meta">
            <div class="meta-item">
              <span class="meta-label">客户信息</span>
              <span class="meta-value">${escapeHtml(buildCustomerSummary(todo.customer))}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">订单金额</span>
              <span class="meta-value">${escapeHtml(formatCurrency(todo.amount))}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">创建时间</span>
              <span class="meta-value">${escapeHtml(formatTime(todo.createdAt))}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">当前处理人</span>
              <span class="meta-value">${escapeHtml(todo.assignedTo || "--")}</span>
            </div>
          </div>
        </article>
      `;
    }).join("")}</div>`;
  }

  function renderDetail() {
    if (!state.detail) {
      return `<div class="empty-state">选择左侧订单后，在这里查看详情和处理进度。</div>`;
    }

    const detail = state.detail;
    const statusMeta = getTodoStatusMeta(detail.status);
    return `
      <div class="panel-head">
        <div>
          <h2 class="panel-title">订单详情</h2>
          <p class="panel-subtitle">${escapeHtml(detail.orderNo || detail.id)}</p>
        </div>
        <span class="status-pill status-pill-${escapeAttribute(statusMeta.tone)}">${escapeHtml(statusMeta.label)}</span>
      </div>
      <div class="panel-body">
        <div class="detail-grid">
          <div class="meta-item">
            <span class="meta-label">商品名称</span>
            <span class="meta-value">${escapeHtml(detail.productName || "--")}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">支付金额</span>
            <span class="meta-value">${escapeHtml(formatCurrency(detail.amount))}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">订单来源</span>
            <span class="meta-value">${escapeHtml(detail.source || "--")}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">客户 OpenID</span>
            <span class="meta-value">${escapeHtml(detail.customerOpenId || "--")}</span>
          </div>
          <div class="meta-item meta-item-wide">
            <span class="meta-label">客户资料</span>
            <span class="meta-value">${escapeHtml(buildCustomerSummary(detail.customer))}</span>
          </div>
          <div class="meta-item meta-item-wide">
            <span class="meta-label">工单描述</span>
            <span class="meta-value">${escapeHtml(detail.description || "--")}</span>
          </div>
        </div>
        <div class="detail-form">
          <div class="field">
            <label for="actor-id">操作人</label>
            <input id="actor-id" data-field="actor-id" value="${escapeAttribute(detail.assignedTo || "")}" placeholder="例如：客服-01" />
          </div>
          <div class="field">
            <label for="assigned-to">当前处理人</label>
            <input id="assigned-to" data-field="assigned-to" value="${escapeAttribute(detail.assignedTo || "")}" placeholder="例如：张三" />
          </div>
          <div class="field">
            <label for="status">工单状态</label>
            <select id="status" data-field="status">
              <option value="pending" ${detail.status === "pending" ? "selected" : ""}>待处理</option>
              <option value="processing" ${detail.status === "processing" ? "selected" : ""}>处理中</option>
              <option value="completed" ${detail.status === "completed" ? "selected" : ""}>已完成</option>
            </select>
          </div>
          <div class="field">
            <label for="processed-note">处理备注</label>
            <textarea id="processed-note" data-field="processed-note" placeholder="记录联系情况、处理结果、补充说明">${escapeHtml(detail.processedNote || "")}</textarea>
          </div>
          <div class="actions">
            <button class="btn btn-primary" data-action="save-todo" ${state.saving ? "disabled" : ""}>保存处理结果</button>
            <button class="btn" data-action="reload-detail">重新加载详情</button>
          </div>
          <div class="panel-subtitle">最近更新时间：${escapeHtml(formatTime(detail.updatedAt))}，处理完成时间：${escapeHtml(formatTime(detail.processedAt))}</div>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    root.querySelector("[data-action='refresh-orders']")?.addEventListener("click", () => {
      loadOrders();
    });

    root.querySelectorAll("[data-action='set-filter']").forEach((node) => {
      node.addEventListener("click", () => {
        setFilter(node.dataset.statusFilter || "all");
      });
    });

    root.querySelectorAll("[data-action='select-todo']").forEach((node) => {
      node.addEventListener("click", () => {
        loadTodoDetail(node.dataset.todoId || "");
      });
    });

    root.querySelector("[data-action='reload-detail']")?.addEventListener("click", () => {
      loadTodoDetail(state.selectedTodoId);
    });

    root.querySelector("[data-action='save-todo']")?.addEventListener("click", () => {
      saveCurrentTodo();
    });
  }

  function render() {
    root.innerHTML = `
      <div class="orders-shell">
        <section class="panel">
          <div class="panel-head">
            <div>
              <h1 class="panel-title">订单管理</h1>
              <p class="panel-subtitle">查看支付后生成的内部工单，按状态筛选并处理客户需求。</p>
            </div>
            <div class="orders-toolbar">
              <a class="btn btn-link" href="/ops-admin/">返回卡片管理</a>
              <button class="btn btn-primary" data-action="refresh-orders">刷新订单</button>
            </div>
          </div>
          <div class="panel-body">
            <div class="status-bar">${escapeHtml(state.statusText)}</div>
            ${state.errorText ? `<div class="status-bar">${escapeHtml(state.errorText)}</div>` : ""}
            <div class="filter-group">
              ${FILTERS.map((item) => `
                <button class="filter-chip${item.key === state.statusFilter ? " filter-chip-active" : ""}" data-action="set-filter" data-status-filter="${escapeAttribute(item.key)}">${escapeHtml(item.label)}</button>
              `).join("")}
            </div>
            ${renderList()}
          </div>
        </section>
        <section class="panel">
          ${renderDetail()}
        </section>
      </div>
    `;

    bindEvents();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      buildListPath,
      buildUpdatePayload,
      formatCurrency,
      formatTime
    };
  }

  if (isBrowser && root) {
    render();
    loadOrders();
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
