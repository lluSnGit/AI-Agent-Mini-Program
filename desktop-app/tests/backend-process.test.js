const test = require("node:test");
const assert = require("node:assert/strict");
const childProcess = require("node:child_process");
const fs = require("node:fs/promises");

const originalSpawn = childProcess.spawn;
const originalFetch = global.fetch;
const originalMkdir = fs.mkdir;
const originalDateNow = Date.now;
const originalSetTimeout = global.setTimeout;

function createFakeChild() {
  const handlers = new Map();
  return {
    stdout: {
      on(event, handler) {
        handlers.set(`stdout:${event}`, handler);
      }
    },
    stderr: {
      on(event, handler) {
        handlers.set(`stderr:${event}`, handler);
      }
    },
    on(event, handler) {
      handlers.set(event, handler);
      return this;
    },
    emit(event, ...args) {
      const handler = handlers.get(event);
      if (handler) {
        handler(...args);
      }
    },
    killed: false,
    kill() {
      this.killed = true;
      this.emit("exit", 0, null);
    }
  };
}

test("startBackendProcess rejects quickly when the backend child exits before becoming healthy", async () => {
  const fakeChild = createFakeChild();
  let fetchCalls = 0;
  let now = 1_000_000;

  childProcess.spawn = () => {
    queueMicrotask(() => {
      fakeChild.emit("exit", 1, null);
    });
    return fakeChild;
  };

  fs.mkdir = async () => {};
  Date.now = () => {
    now += 1_000;
    return now;
  };
  global.setTimeout = (handler) => {
    queueMicrotask(handler);
    return 0;
  };
  global.fetch = async () => {
    fetchCalls += 1;
    return {
      status: 503
    };
  };

  delete require.cache[require.resolve("../services/backend-process")];
  const { startBackendProcess } = require("../services/backend-process");

  await assert.rejects(
    () =>
      startBackendProcess({
        electronExecPath: "electron.exe",
        backendRoot: "C:\\backend",
        runtimeRoot: "C:\\runtime",
        port: 3210
      }),
    /Backend process exited early|Backend process exited before becoming healthy|Backend process exited/
  );

  assert.equal(fetchCalls >= 1, true);
});

test.afterEach(() => {
  childProcess.spawn = originalSpawn;
  global.fetch = originalFetch;
  fs.mkdir = originalMkdir;
  Date.now = originalDateNow;
  global.setTimeout = originalSetTimeout;
  delete require.cache[require.resolve("../services/backend-process")];
});
