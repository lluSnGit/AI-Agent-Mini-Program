const { contextBridge, ipcRenderer } = require("electron");

function readArgToken() {
  const entry = process.argv.find((item) => item.startsWith("--desktop-token="));
  if (!entry) {
    return null;
  }
  return entry.slice("--desktop-token=".length);
}

const desktopApi = {
  getStatus: () => ipcRenderer.invoke("desktop:get-status"),
  selectProjectDir: () => ipcRenderer.invoke("desktop:select-project-dir"),
  applyConfig: () => ipcRenderer.invoke("desktop:apply-config"),
  rollbackLast: (backupId) => ipcRenderer.invoke("desktop:rollback-last", backupId),
  setSecret: (key, value) => ipcRenderer.invoke("desktop:secret-set", key, value),
  getSecret: (key) => ipcRenderer.invoke("desktop:secret-get", key),
  uploadWxci: (payload) => ipcRenderer.invoke("desktop:wxci-upload", payload),
  configureOss: (payload) => ipcRenderer.invoke("desktop:configure-oss", payload)
};

contextBridge.exposeInMainWorld("desktopApp", desktopApi);

const earlyToken = readArgToken();
if (earlyToken) {
  try {
    localStorage.setItem("ops_admin_access_token", earlyToken);
  } catch {
    // ignore early injection failures and retry after DOMContentLoaded
  }
}

async function mountDesktopToolbar() {
  const rootId = "__desktop_toolbar__";
  if (document.getElementById(rootId)) {
    return;
  }

  const toolbar = document.createElement("div");
  toolbar.id = rootId;
  toolbar.innerHTML = `
    <div class="desktop-toolbar-left">
      <button id="desktop-bind-dir" class="desktop-btn">绑定项目目录</button>
      <button id="desktop-apply" class="desktop-btn desktop-btn-primary">应用到小程序</button>
      <button id="desktop-rollback" class="desktop-btn">回滚上次备份</button>
      <button id="desktop-config-oss" class="desktop-btn">配置OSS</button>
      <button id="desktop-config-ci" class="desktop-btn">配置CI凭据</button>
      <button id="desktop-upload" class="desktop-btn">上传小程序</button>
    </div>
    <div id="desktop-status" class="desktop-toolbar-status">桌面模式加载中...</div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    #__desktop_toolbar__ {
      position: fixed;
      z-index: 9999;
      left: 0;
      top: 0;
      width: 100%;
      height: 48px;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12px;
      box-sizing: border-box;
      font-family: "Microsoft YaHei", sans-serif;
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);
    }
    #__desktop_toolbar__ .desktop-toolbar-left {
      display: flex;
      gap: 8px;
    }
    #__desktop_toolbar__ .desktop-btn {
      border: 1px solid rgba(255, 255, 255, 0.3);
      background: transparent;
      color: #f8fafc;
      border-radius: 6px;
      padding: 4px 10px;
      cursor: pointer;
      font-size: 12px;
    }
    #__desktop_toolbar__ .desktop-btn-primary {
      background: #22c55e;
      border-color: #22c55e;
      color: #052e16;
      font-weight: 600;
    }
    #__desktop_toolbar__ .desktop-btn:hover {
      opacity: 0.9;
    }
    #__desktop_toolbar__ .desktop-toolbar-status {
      font-size: 12px;
      opacity: 0.9;
      margin-left: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 58%;
    }
    body {
      padding-top: 48px !important;
      box-sizing: border-box;
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(toolbar);

  const statusNode = document.getElementById("desktop-status");
  const setStatus = (text) => {
    if (statusNode) {
      statusNode.textContent = text;
    }
  };

  const refreshStatus = async () => {
    try {
      const status = await desktopApi.getStatus();
      const dirText = status.selectedProjectDir ? `已绑定: ${status.selectedProjectDir}` : "未绑定小程序目录";
      setStatus(`${dirText} | 后端: ${status.backendUrl || "未就绪"}`);
    } catch (error) {
      setStatus(`状态读取失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  document.getElementById("desktop-bind-dir")?.addEventListener("click", async () => {
    try {
      const result = await desktopApi.selectProjectDir();
      if (result?.selectedProjectDir) {
        setStatus(`已绑定: ${result.selectedProjectDir}`);
      }
      await refreshStatus();
    } catch (error) {
      alert(`绑定目录失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  document.getElementById("desktop-apply")?.addEventListener("click", async () => {
    try {
      setStatus("正在应用配置...");
      const result = await desktopApi.applyConfig();
      alert(`应用成功\n备份ID: ${result.backupId}\n写入文件数: ${result.changedFiles.length}`);
      await refreshStatus();
    } catch (error) {
      alert(`应用失败: ${error instanceof Error ? error.message : String(error)}`);
      await refreshStatus();
    }
  });

  document.getElementById("desktop-rollback")?.addEventListener("click", async () => {
    try {
      setStatus("正在回滚...");
      const result = await desktopApi.rollbackLast();
      alert(`回滚成功\n备份ID: ${result.backupId}`);
      await refreshStatus();
    } catch (error) {
      alert(`回滚失败: ${error instanceof Error ? error.message : String(error)}`);
      await refreshStatus();
    }
  });

  document.getElementById("desktop-upload")?.addEventListener("click", async () => {
    try {
      const version = prompt("请输入上传版本号（例如 1.0.1）", "1.0.0");
      if (!version) {
        return;
      }
      const desc = prompt("请输入上传描述", "upload from desktop admin") || "upload from desktop admin";
      setStatus("正在上传微信小程序...");
      await desktopApi.uploadWxci({ version, desc });
      alert("上传成功");
      await refreshStatus();
    } catch (error) {
      alert(`上传失败: ${error instanceof Error ? error.message : String(error)}`);
      await refreshStatus();
    }
  });

  document.getElementById("desktop-config-ci")?.addEventListener("click", async () => {
    try {
      const currentAppId = await desktopApi.getSecret("wxci_appid");
      const currentPrivateKeyPath = await desktopApi.getSecret("wxci_private_key_path");
      const appId = prompt("请输入小程序 AppID", currentAppId?.value || "");
      if (!appId) {
        return;
      }
      const privateKeyPath = prompt("请输入 CI 私钥文件绝对路径", currentPrivateKeyPath?.value || "");
      if (!privateKeyPath) {
        return;
      }
      await desktopApi.setSecret("wxci_appid", appId);
      await desktopApi.setSecret("wxci_private_key_path", privateKeyPath);
      alert("CI 凭据已保存");
    } catch (error) {
      alert(`保存凭据失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  document.getElementById("desktop-config-oss")?.addEventListener("click", async () => {
    try {
      const currentRegion = await desktopApi.getSecret("oss_region");
      const currentBucket = await desktopApi.getSecret("oss_bucket");
      const currentEndpoint = await desktopApi.getSecret("oss_endpoint");
      const currentAccessKeyId = await desktopApi.getSecret("oss_access_key_id");
      const region = prompt("OSS Region（例如 oss-cn-beijing）", currentRegion?.value || "");
      if (!region) {
        return;
      }
      const bucket = prompt("OSS Bucket", currentBucket?.value || "");
      if (!bucket) {
        return;
      }
      const endpoint = prompt("OSS Endpoint（可选）", currentEndpoint?.value || "") || "";
      const accessKeyId = prompt("OSS AccessKeyId", currentAccessKeyId?.value || "");
      if (!accessKeyId) {
        return;
      }
      const accessKeySecret = prompt("OSS AccessKeySecret", "");
      if (!accessKeySecret) {
        return;
      }
      await desktopApi.configureOss({
        region,
        bucket,
        endpoint,
        accessKeyId,
        accessKeySecret
      });
      alert("OSS 配置已保存，重启应用后生效");
    } catch (error) {
      alert(`保存 OSS 配置失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  await refreshStatus();
}

window.addEventListener("DOMContentLoaded", async () => {
  const token = readArgToken();
  if (token) {
    localStorage.setItem("ops_admin_access_token", token);
  }
  await mountDesktopToolbar();
});
