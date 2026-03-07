const path = require("node:path");
const fs = require("node:fs/promises");
const { app, BrowserWindow, dialog, ipcMain, safeStorage, shell } = require("electron");

const { startBackendProcess, stopBackendProcess, fetchCurrentConfig } = require("./services/backend-process");
const { applyConfigToProject, rollbackBackup } = require("./services/project-sync");
const { createSettingsStore } = require("./services/settings-store");
const { createSecureStore } = require("./services/secure-store");
const { uploadMiniProgram } = require("./services/wx-ci");

let mainWindow = null;
let backendState = null;
let settingsStore = null;
let secureStore = null;

const DESKTOP_PRELOAD_TOKEN = "desktop-local-trust-token";

function resolveWorkspaceRoot() {
  if (app.isPackaged) {
    return process.resourcesPath;
  }
  return path.resolve(__dirname, "..");
}

function resolveAppPaths() {
  const workspaceRoot = resolveWorkspaceRoot();
  const userDataRoot = app.getPath("userData");
  return {
    workspaceRoot,
    userDataRoot,
    runtimeRoot: path.join(userDataRoot, "runtime"),
    backupsRoot: path.join(userDataRoot, "backups"),
    settingsPath: path.join(userDataRoot, "settings.json"),
    secretsPath: path.join(userDataRoot, "secrets.json"),
    backendRoot: path.join(workspaceRoot, "ops-config-api"),
    adminHtml: path.join(workspaceRoot, "ops-admin-web", "dist", "index.html")
  };
}

async function ensureProjectDirLooksValid(projectDir) {
  const miniprogramDir = path.join(projectDir, "miniprogram");
  await fs.access(miniprogramDir);
}

async function getStatus(settings) {
  return {
    backendUrl: backendState?.baseUrl ?? null,
    selectedProjectDir: settings.selectedProjectDir ?? null,
    lastBackupId: settings.lastBackupId ?? null,
    authMode: "local_trust"
  };
}

function createMainWindow(adminHtml) {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 760,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      additionalArguments: [`--desktop-token=${DESKTOP_PRELOAD_TOKEN}`]
    }
  });

  mainWindow.loadFile(adminHtml);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

async function bootstrap() {
  const paths = resolveAppPaths();
  settingsStore = createSettingsStore(paths.settingsPath);
  secureStore = createSecureStore({
    filePath: paths.secretsPath,
    safeStorage
  });

  await fs.mkdir(paths.runtimeRoot, { recursive: true });
  await fs.mkdir(paths.backupsRoot, { recursive: true });

  const ossRegion = await secureStore.getSecret("oss_region");
  const ossBucket = await secureStore.getSecret("oss_bucket");
  const ossEndpoint = await secureStore.getSecret("oss_endpoint");
  const ossAccessKeyId = await secureStore.getSecret("oss_access_key_id");
  const ossAccessKeySecret = await secureStore.getSecret("oss_access_key_secret");
  const hasOssConfig =
    Boolean(ossRegion) &&
    Boolean(ossBucket) &&
    Boolean(ossAccessKeyId) &&
    Boolean(ossAccessKeySecret);

  backendState = await startBackendProcess({
    electronExecPath: process.execPath,
    backendRoot: paths.backendRoot,
    runtimeRoot: paths.runtimeRoot,
    port: 3100,
    extraEnv: hasOssConfig
      ? {
          OSS_ENABLED: "true",
          OSS_REGION: ossRegion,
          OSS_BUCKET: ossBucket,
          OSS_ENDPOINT: ossEndpoint || "",
          OSS_ACCESS_KEY_ID: ossAccessKeyId,
          OSS_ACCESS_KEY_SECRET: ossAccessKeySecret
        }
      : {
          OSS_ENABLED: "false"
        }
  });

  ipcMain.handle("desktop:get-status", async () => {
    const settings = await settingsStore.read();
    return getStatus(settings);
  });

  ipcMain.handle("desktop:select-project-dir", async () => {
    const result = await dialog.showOpenDialog({
      title: "选择小程序项目目录",
      properties: ["openDirectory"]
    });

    if (result.canceled || !result.filePaths[0]) {
      return null;
    }

    const selectedProjectDir = result.filePaths[0];
    try {
      await ensureProjectDirLooksValid(selectedProjectDir);
    } catch {
      throw new Error("所选目录缺少 miniprogram 子目录");
    }

    const settings = await settingsStore.patch({ selectedProjectDir });
    return {
      selectedProjectDir: settings.selectedProjectDir
    };
  });

  ipcMain.handle("desktop:apply-config", async () => {
    const settings = await settingsStore.read();
    if (!settings.selectedProjectDir) {
      throw new Error("请先绑定小程序项目目录");
    }

    await ensureProjectDirLooksValid(settings.selectedProjectDir);
    const config = await fetchCurrentConfig(backendState.baseUrl);
    const result = await applyConfigToProject({
      projectDir: settings.selectedProjectDir,
      backupsRoot: paths.backupsRoot,
      config
    });

    await settingsStore.patch({
      lastBackupId: result.backupId,
      lastAppliedAt: new Date().toISOString()
    });

    return {
      ...result,
      selectedProjectDir: settings.selectedProjectDir
    };
  });

  ipcMain.handle("desktop:rollback-last", async (_event, backupIdFromRenderer) => {
    const settings = await settingsStore.read();
    const backupId = backupIdFromRenderer || settings.lastBackupId;
    if (!settings.selectedProjectDir) {
      throw new Error("尚未绑定小程序目录");
    }
    if (!backupId) {
      throw new Error("没有可回滚的备份记录");
    }

    await rollbackBackup({
      projectDir: settings.selectedProjectDir,
      backupsRoot: paths.backupsRoot,
      backupId
    });

    await settingsStore.patch({
      lastRollbackAt: new Date().toISOString()
    });

    return { backupId };
  });

  ipcMain.handle("desktop:secret-set", async (_event, key, value) => {
    await secureStore.setSecret(key, value);
    return { ok: true };
  });

  ipcMain.handle("desktop:secret-get", async (_event, key) => {
    const value = await secureStore.getSecret(key);
    return { value };
  });

  ipcMain.handle("desktop:configure-oss", async (_event, payload = {}) => {
    if (!payload.region || !payload.bucket || !payload.accessKeyId || !payload.accessKeySecret) {
      throw new Error("缺少 OSS 必要配置");
    }
    await secureStore.setSecret("oss_region", payload.region);
    await secureStore.setSecret("oss_bucket", payload.bucket);
    await secureStore.setSecret("oss_endpoint", payload.endpoint || "");
    await secureStore.setSecret("oss_access_key_id", payload.accessKeyId);
    await secureStore.setSecret("oss_access_key_secret", payload.accessKeySecret);
    return { ok: true };
  });

  ipcMain.handle("desktop:wxci-upload", async (_event, payload = {}) => {
    const settings = await settingsStore.read();
    const projectPath = payload.projectPath || settings.selectedProjectDir;
    if (!projectPath) {
      throw new Error("请先绑定小程序项目目录");
    }

    const appId = payload.appId || (await secureStore.getSecret("wxci_appid"));
    const privateKeyPath = payload.privateKeyPath || (await secureStore.getSecret("wxci_private_key_path"));

    if (!appId || !privateKeyPath) {
      throw new Error("缺少微信 CI 凭据（appid/privateKeyPath）");
    }

    if (payload.appId) {
      await secureStore.setSecret("wxci_appid", payload.appId);
    }
    if (payload.privateKeyPath) {
      await secureStore.setSecret("wxci_private_key_path", payload.privateKeyPath);
    }

    return uploadMiniProgram({
      projectPath,
      appId,
      privateKeyPath,
      version: payload.version,
      desc: payload.desc,
      robot: payload.robot
    });
  });

  createMainWindow(paths.adminHtml);
}

app.whenReady().then(bootstrap).catch(async (error) => {
  await dialog.showMessageBox({
    type: "error",
    title: "启动失败",
    message: `桌面程序启动失败：${error instanceof Error ? error.message : String(error)}`
  });
  app.exit(1);
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  stopBackendProcess(backendState);
});
