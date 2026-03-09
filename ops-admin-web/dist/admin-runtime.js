(function () {
  const helpers = window.AdminRuntimeHelpers;
  const root = document.getElementById("root");
  const DEFAULT_BACKEND_URL = "http://127.0.0.1:3100";
  const DEFAULT_NOTE = "publish from desktop admin";

  const state = {
    backendUrl: DEFAULT_BACKEND_URL,
    config: createDefaultConfig(),
    currentVersionId: "",
    versions: [],
    statusText: "正在初始化页面...",
    loading: true,
    draggingCardId: "",
    errorText: ""
  };

  function createDefaultConfig() {
    return {
      schemaVersion: "1.0.0",
      configVersion: "local-draft",
      updatedAt: new Date("2026-03-07T00:00:00.000Z").toISOString(),
      theme: {
        primaryColor: "#2563eb",
        bgColor: "#ffffff",
        textColor: "#1f2937",
        textSecondary: "#6b7280",
        borderColor: "#e5e7eb",
        cardRadiusRpx: 16,
        cardPaddingRpx: 24
      },
      header: {
        title: "AI智能体服务平台",
        subtitle: "拖拽卡片并发布到小程序首页"
      },
      cards: [
        {
          id: "text-to-image",
          title: "文生图",
          description: "通过文字描述生成精美图片",
          imageUrl: "https://image-cq.oss-cn-beijing.aliyuncs.com/文生图.png",
          route: "/pages/text-to-image/text-to-image",
          enabled: true,
          sort: 1
        },
        {
          id: "customer-service",
          title: "智能客服",
          description: "24小时智能客服解决方案",
          imageUrl: "https://image-cq.oss-cn-beijing.aliyuncs.com/智能客服智能体.png",
          route: "/pages/customer-service/customer-service",
          enabled: true,
          sort: 2
        }
      ],
      serviceButton: {
        enabled: true,
        text: "客服",
        route: "/pages/customer-service/customer-service"
      },
      footer: {
        brandName: "星瀚云链",
        brandDesc: "专注AI智能体开发",
        groups: [],
        copyright: "© 星瀚云链数字科技（重庆）有限公司 版权所有"
      },
      share: {
        appMessageTitle: "AI智能体",
        timelineTitle: "AI智能体",
        imageUrl: "https://image-cq.oss-cn-beijing.aliyuncs.com/文生图.png"
      }
    };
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

  async function requestJson(pathname, options = {}) {
    const response = await fetch(`${state.backendUrl}${pathname}`, {
      method: options.method || "GET",
      headers: {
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

  async function loadAdminState() {
    state.loading = true;
    state.errorText = "";
    render();

    try {
      const status = await callDesktopStatus();
      if (status && status.backendUrl) {
        state.backendUrl = status.backendUrl;
      }

      let currentPayload = null;
      let versionsPayload = [];
      try {
        currentPayload = await requestJson("/v1/admin/config/homepage/current");
        versionsPayload = await requestJson("/v1/admin/config/homepage/versions?limit=10");
      } catch (error) {
        state.statusText = `后端不可用，已加载本地兜底界面：${error instanceof Error ? error.message : String(error)}`;
        state.config = helpers.normalizeHomepageConfigForAdmin(createDefaultConfig());
        state.versions = [];
        state.currentVersionId = "";
        state.loading = false;
        render();
        return;
      }

      const incomingConfig = currentPayload && currentPayload.config ? currentPayload.config : currentPayload;
      state.config = helpers.normalizeHomepageConfigForAdmin(incomingConfig || createDefaultConfig());
      state.versions = Array.isArray(versionsPayload) ? versionsPayload : [];
      state.currentVersionId = currentPayload && currentPayload.versionId ? currentPayload.versionId : "";
      state.statusText = `已连接后端：${state.backendUrl}`;
    } catch (error) {
      state.errorText = error instanceof Error ? error.message : String(error);
    } finally {
      state.loading = false;
      render();
    }
  }

  function patchConfig(mutator) {
    const nextConfig = structuredCloneCompat(state.config);
    mutator(nextConfig);
    state.config = helpers.normalizeHomepageConfigForAdmin(nextConfig);
    render();
  }

  function structuredCloneCompat(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function updateField(path, value) {
    patchConfig((nextConfig) => {
      let cursor = nextConfig;
      for (let index = 0; index < path.length - 1; index += 1) {
        cursor = cursor[path[index]];
      }
      cursor[path[path.length - 1]] = value;
    });
  }

  function addCard() {
    patchConfig((nextConfig) => {
      nextConfig.cards = Array.isArray(nextConfig.cards) ? nextConfig.cards : [];
      nextConfig.cards.push({
        id: `new-card-${Date.now()}`,
        title: "",
        description: "",
        imageUrl: "",
        route: "/pages/index/index",
        enabled: true,
        sort: nextConfig.cards.length + 1
      });
    });
  }

  function deleteCard(index) {
    patchConfig((nextConfig) => {
      nextConfig.cards.splice(index, 1);
    });
  }

  async function publishConfig() {
    try {
      state.statusText = "正在发布配置...";
      render();
      const payload = helpers.buildPublishConfig(state.config);
      await requestJson("/v1/admin/config/homepage/publish", {
        method: "PUT",
        body: {
          config: payload,
          publishNote: DEFAULT_NOTE
        }
      });
      state.statusText = "发布成功";
      await loadAdminState();
    } catch (error) {
      state.statusText = `发布失败：${error instanceof Error ? error.message : String(error)}`;
      render();
    }
  }

  async function rollbackVersion(versionId) {
    try {
      state.statusText = `正在回滚到 ${versionId}...`;
      render();
      await requestJson("/v1/admin/config/homepage/rollback", {
        method: "POST",
        body: {
          versionId,
          reason: "rollback from desktop admin"
        }
      });
      state.statusText = `已回滚到 ${versionId}`;
      await loadAdminState();
    } catch (error) {
      state.statusText = `回滚失败：${error instanceof Error ? error.message : String(error)}`;
      render();
    }
  }

  function bindFormEvents() {
    root.querySelectorAll("[data-field-path]").forEach((node) => {
      const path = node.dataset.fieldPath.split(".");
      const type = node.type;
      node.addEventListener("input", () => {
        if (type === "checkbox") {
          updateField(path, node.checked);
          return;
        }
        updateField(path, node.value);
      });
      if (type === "checkbox") {
        node.addEventListener("change", () => {
          updateField(path, node.checked);
        });
      }
    });

    root.querySelector("[data-action='refresh']")?.addEventListener("click", () => {
      loadAdminState();
    });
    root.querySelector("[data-action='publish']")?.addEventListener("click", () => {
      publishConfig();
    });
    root.querySelector("[data-action='add-card']")?.addEventListener("click", () => {
      addCard();
    });

    root.querySelectorAll("[data-action='delete-card']").forEach((node) => {
      node.addEventListener("click", () => {
        deleteCard(Number(node.dataset.cardIndex));
      });
    });

    root.querySelectorAll("[data-action='rollback']").forEach((node) => {
      node.addEventListener("click", () => {
        rollbackVersion(node.dataset.versionId);
      });
    });

    const list = root.querySelector("[data-testid='homepage-card-list']");
    if (list) {
      list.querySelectorAll("[data-card-id]").forEach((node) => {
        node.addEventListener("dragstart", () => {
          state.draggingCardId = node.dataset.cardId;
          node.classList.add("dragging");
        });
        node.addEventListener("dragend", () => {
          state.draggingCardId = "";
          node.classList.remove("dragging");
          root.querySelectorAll(".drop-target").forEach((target) => target.classList.remove("drop-target"));
        });
        node.addEventListener("dragover", (event) => {
          event.preventDefault();
          if (!state.draggingCardId || state.draggingCardId === node.dataset.cardId) {
            return;
          }
          root.querySelectorAll(".drop-target").forEach((target) => target.classList.remove("drop-target"));
          node.classList.add("drop-target");
        });
        node.addEventListener("drop", (event) => {
          event.preventDefault();
          const fromIndex = Number(list.querySelector(`[data-card-id="${state.draggingCardId}"]`)?.dataset.cardIndex);
          const toIndex = Number(node.dataset.cardIndex);
          patchConfig((nextConfig) => {
            nextConfig.cards = helpers.moveCard(nextConfig.cards, fromIndex, toIndex);
          });
        });
      });
    }
  }

  function renderVersionList() {
    if (!Array.isArray(state.versions) || state.versions.length === 0) {
      return `<div class="empty">当前没有可用的历史版本。</div>`;
    }

    return `<div class="version-list">${state.versions
      .map((item) => {
        const isCurrent = item.versionId === state.currentVersionId || item.isCurrent;
        return `
          <div class="version-item ${isCurrent ? "version-item-current" : ""}">
            <div><strong>${escapeHtml(item.versionId || "unknown")}</strong></div>
            <div class="version-meta">发布时间：${escapeHtml(formatTime(item.createdAt || item.publishedAt))}</div>
            <div class="version-meta">备注：${escapeHtml(item.publishNote || "-")}</div>
            ${isCurrent ? '<div class="version-meta">当前生效版本</div>' : `<div class="version-meta"><button class="btn" data-action="rollback" data-version-id="${escapeAttribute(item.versionId)}">回滚到此版本</button></div>`}
          </div>
        `;
      })
      .join("")}</div>`;
  }

  function renderCards() {
    const cards = Array.isArray(state.config.cards) ? state.config.cards : [];
    if (cards.length === 0) {
      return `<div class="empty">暂无卡片，点击“新增卡片”开始配置。</div>`;
    }

    return `<div class="card-list" data-testid="homepage-card-list">${cards
      .map((card, index) => {
        return `
          <section class="card-item" draggable="true" data-card-id="${escapeAttribute(card.id)}" data-card-index="${index}">
            <div class="card-head">
              <div class="card-head-left">
                <div class="drag-handle" title="拖拽排序">⋮⋮</div>
                <div>
                  <div><strong>${escapeHtml(card.title || `卡片 ${index + 1}`)}</strong></div>
                  <div class="card-index">位置 ${index + 1}</div>
                </div>
              </div>
              <button class="btn btn-danger" data-action="delete-card" data-card-index="${index}">删除</button>
            </div>
            <div class="card-body">
              <div class="field-grid">
                <div class="field">
                  <label>卡片 ID</label>
                  <input value="${escapeAttribute(card.id)}" data-field-path="cards.${index}.id" />
                </div>
                <div class="field">
                  <label>标题</label>
                  <input value="${escapeAttribute(card.title || "")}" data-field-path="cards.${index}.title" />
                </div>
                <div class="field field-wide">
                  <label>描述</label>
                  <textarea data-field-path="cards.${index}.description">${escapeHtml(card.description || "")}</textarea>
                </div>
                <div class="field field-wide">
                  <label>图片地址</label>
                  <input value="${escapeAttribute(card.imageUrl || "")}" data-field-path="cards.${index}.imageUrl" />
                </div>
                <div class="field field-wide">
                  <label>跳转路由</label>
                  <input value="${escapeAttribute(card.route || "")}" data-field-path="cards.${index}.route" />
                </div>
              </div>
              <label class="switch-row">
                <input type="checkbox" ${card.enabled ? "checked" : ""} data-field-path="cards.${index}.enabled" />
                启用这张卡片
              </label>
            </div>
          </section>
        `;
      })
      .join("")}</div>`;
  }

  function render() {
    root.innerHTML = `
      <div class="admin-shell">
        <section class="panel">
          <div class="panel-head">
            <div>
              <h1 class="panel-title">首页卡片管理</h1>
              <p class="panel-subtitle">统一卡片列表，支持拖拽排序，发布后同步到 Electron 本地后端。</p>
            </div>
            <div class="actions">
              <button class="btn" data-action="refresh">刷新</button>
              <a class="btn" href="/ops-admin/orders">订单管理</a>
              <button class="btn" data-action="add-card">新增卡片</button>
              <button class="btn btn-primary" data-action="publish">发布配置</button>
            </div>
          </div>
          <div class="panel-body">
            <div class="status-bar">${escapeHtml(state.statusText)}</div>
            ${state.errorText ? `<div class="status-bar">错误：${escapeHtml(state.errorText)}</div>` : ""}
            <div class="field-grid">
              <div class="field">
                <label>顶部标题</label>
                <input value="${escapeAttribute(state.config.header.title || "")}" data-field-path="header.title" />
              </div>
              <div class="field">
                <label>顶部副标题</label>
                <input value="${escapeAttribute(state.config.header.subtitle || "")}" data-field-path="header.subtitle" />
              </div>
              <div class="field">
                <label>分享标题（会话）</label>
                <input value="${escapeAttribute(state.config.share.appMessageTitle || "")}" data-field-path="share.appMessageTitle" />
              </div>
              <div class="field">
                <label>分享标题（朋友圈）</label>
                <input value="${escapeAttribute(state.config.share.timelineTitle || "")}" data-field-path="share.timelineTitle" />
              </div>
              <div class="field field-wide">
                <label>分享图片</label>
                <input value="${escapeAttribute(state.config.share.imageUrl || "")}" data-field-path="share.imageUrl" />
              </div>
              <div class="field">
                <label>客服按钮文案</label>
                <input value="${escapeAttribute(state.config.serviceButton.text || "")}" data-field-path="serviceButton.text" />
              </div>
              <div class="field">
                <label>客服按钮路由</label>
                <input value="${escapeAttribute(state.config.serviceButton.route || "")}" data-field-path="serviceButton.route" />
              </div>
            </div>
            <label class="switch-row">
              <input type="checkbox" ${state.config.serviceButton.enabled ? "checked" : ""} data-field-path="serviceButton.enabled" />
              首页显示客服浮动按钮
            </label>
            <div class="panel-head" style="padding-left:0;padding-right:0;border-bottom:none;padding-bottom:10px;">
              <div>
                <h2 class="panel-title" style="font-size:18px;">卡片列表</h2>
                <p class="panel-subtitle">拖拽左侧手柄即可调整卡片顺序。</p>
              </div>
            </div>
            ${renderCards()}
          </div>
        </section>

        <aside class="side-stack">
          <section class="side-card">
            <div class="panel-head">
              <div>
                <h2 class="panel-title" style="font-size:20px;">预览摘要</h2>
                <p class="panel-subtitle">当前这份草稿会被发布为 flat cards 结构。</p>
              </div>
            </div>
            <div class="panel-body">
              <div class="inline-note">卡片总数：${state.config.cards.length}</div>
              <div class="inline-note">当前版本：${escapeHtml(state.currentVersionId || "draft")}</div>
              <div class="inline-note">后端地址：${escapeHtml(state.backendUrl)}</div>
            </div>
          </section>

          <section class="side-card">
            <div class="panel-head">
              <div>
                <h2 class="panel-title" style="font-size:20px;">版本与回滚</h2>
                <p class="panel-subtitle">支持回滚到历史发布版本。</p>
              </div>
            </div>
            <div class="panel-body">
              ${renderVersionList()}
            </div>
          </section>
        </aside>
      </div>
    `;

    bindFormEvents();
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/'/g, "&#39;");
  }

  function formatTime(value) {
    if (!value) {
      return "-";
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return date.toLocaleString();
  }

  render();
  loadAdminState();
})();
