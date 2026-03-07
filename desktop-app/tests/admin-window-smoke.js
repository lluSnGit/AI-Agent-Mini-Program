const path = require("node:path");
const fs = require("node:fs/promises");
const { setTimeout: delay } = require("node:timers/promises");
const { app, BrowserWindow } = require("electron");

const workspaceRoot = path.resolve(__dirname, "..", "..");
const adminHtml = path.join(workspaceRoot, "ops-admin-web", "dist", "index.html");
const preloadPath = path.join(workspaceRoot, "desktop-app", "preload.js");
const desktopToken = "desktop-local-trust-token";
const resultPath =
  process.env.ADMIN_SMOKE_RESULT_PATH ||
  path.join(workspaceRoot, "desktop-app", ".tmp-admin-window-smoke.json");

async function writeResult(payload) {
  await fs.writeFile(resultPath, JSON.stringify(payload), "utf8");
}

async function run() {
  const loadErrors = [];
  const consoleErrors = [];

  await app.whenReady();

  const window = new BrowserWindow({
    show: false,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      additionalArguments: [`--desktop-token=${desktopToken}`]
    }
  });

  window.webContents.on("did-fail-load", (_event, code, description, url) => {
    loadErrors.push({ code, description, url });
  });

  window.webContents.on("console-message", (_event, level, message) => {
    if (message.includes("Electron Security Warning")) {
      return;
    }
    if (level >= 2) {
      consoleErrors.push({ level, message });
    }
  });

  try {
    await window.loadFile(adminHtml);
    await delay(3000);

    const snapshot = await window.webContents.executeJavaScript(
      `(() => {
        const list = document.querySelector('[data-testid="homepage-card-list"]');
        const cardItems = list ? Array.from(list.querySelectorAll('[data-card-id]')) : [];
        return {
          hasCardList: Boolean(list),
          cardCount: cardItems.length,
          hasLegacySectionTitle:
            document.body.innerText.includes('AI图片与视频板块') ||
            document.body.innerText.includes('AI应用板块'),
          toolbarPresent: Boolean(document.getElementById('__desktop_toolbar__')),
          rootHtmlLength: document.getElementById('root')?.innerHTML.length ?? -1
        };
      })()`,
      true
    );

    const ok =
      loadErrors.length === 0 &&
      consoleErrors.length === 0 &&
      snapshot.hasCardList &&
      snapshot.cardCount > 0 &&
      snapshot.toolbarPresent &&
      snapshot.rootHtmlLength > 0 &&
      !snapshot.hasLegacySectionTitle;

    await writeResult({
      ok,
      loadErrors,
      consoleErrors,
      snapshot
    });

    if (!ok) {
      process.exitCode = 1;
    }
  } finally {
    if (!window.isDestroyed()) {
      window.destroy();
    }
    await app.quit();
  }
}

run().catch(async (error) => {
  await writeResult({
    ok: false,
    error: error instanceof Error ? error.message : String(error)
  }).catch(() => {});
  process.exitCode = 1;
  app.quit();
});
