const path = require("node:path");
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");

async function delay(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function isBackendHealthy(baseUrl) {
  try {
    const response = await fetch(`${baseUrl}/v1/public/config/homepage`, {
      method: "GET"
    });
    return (response.status >= 200 && response.status < 300) || response.status === 304;
  } catch {
    return false;
  }
}

function createBackendExitError(code, signal) {
  const suffix = signal ? `signal=${signal}` : `code=${code ?? "unknown"}`;
  return new Error(`Backend process exited before becoming healthy (${suffix})`);
}

async function waitForBackend(baseUrl, child, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let exitError = null;

  const onExit = (code, signal) => {
    exitError = createBackendExitError(code, signal);
  };

  const onError = (error) => {
    exitError = error instanceof Error ? error : new Error(String(error));
  };

  if (child && typeof child.on === "function") {
    child.on("exit", onExit);
    child.on("error", onError);
  }

  while (Date.now() < deadline) {
    if (exitError) {
      throw exitError;
    }
    if (await isBackendHealthy(baseUrl)) {
      return;
    }
    if (exitError) {
      throw exitError;
    }
    await delay(500);
  }
  if (exitError) {
    throw exitError;
  }
  throw new Error(`Backend did not start within ${timeoutMs}ms`);
}

async function startBackendProcess({
  electronExecPath,
  backendRoot,
  runtimeRoot,
  port = 3100,
  extraEnv = {}
}) {
  const baseUrl = `http://127.0.0.1:${port}`;
  if (await isBackendHealthy(baseUrl)) {
    return {
      baseUrl,
      process: null,
      managed: false
    };
  }

  const backendEntry = path.join(backendRoot, "dist", "main.js");
  const sqlitePath = path.join(runtimeRoot, "data", "ops-config.sqlite");
  const uploadsDir = path.join(runtimeRoot, "uploads");

  await fs.mkdir(path.dirname(sqlitePath), { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });

  const child = spawn(electronExecPath, [backendEntry], {
    cwd: runtimeRoot,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: "1",
      PORT: String(port),
      CORS_ORIGIN: "*",
      DB_TYPE: "sqlite",
      SQLITE_PATH: sqlitePath,
      AUTH_MODE: "local_trust",
      MYSQL_SYNC: "false",
      ASSET_LOCAL_DIR: uploadsDir,
      ASSET_BASE_URL: `${baseUrl}/uploads`,
      ...extraEnv
    },
    stdio: "pipe",
    windowsHide: true
  });

  child.stdout.on("data", (chunk) => {
    process.stdout.write(`[ops-config-api] ${chunk}`);
  });
  child.stderr.on("data", (chunk) => {
    process.stderr.write(`[ops-config-api] ${chunk}`);
  });

  await waitForBackend(baseUrl, child, 45000);
  return {
    baseUrl,
    process: child,
    managed: true
  };
}

function stopBackendProcess(backendState) {
  if (!backendState || !backendState.process || !backendState.managed) {
    return;
  }
  if (!backendState.process.killed) {
    backendState.process.kill();
  }
}

async function fetchCurrentConfig(baseUrl) {
  const response = await fetch(`${baseUrl}/v1/admin/config/homepage/current`);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to fetch current config: ${response.status} ${body}`);
  }
  const payload = await response.json();
  return payload.config || payload;
}

module.exports = {
  startBackendProcess,
  stopBackendProcess,
  fetchCurrentConfig
};
