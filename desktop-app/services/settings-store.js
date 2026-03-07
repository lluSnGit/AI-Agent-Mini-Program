const fs = require("node:fs/promises");
const path = require("node:path");

async function ensureParent(filePath) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
}

async function readJsonFile(filePath, fallback = {}) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJsonFile(filePath, data) {
  await ensureParent(filePath);
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function createSettingsStore(filePath) {
  return {
    async read() {
      return readJsonFile(filePath, {});
    },
    async write(next) {
      await writeJsonFile(filePath, next);
    },
    async patch(partial) {
      const current = await readJsonFile(filePath, {});
      const merged = { ...current, ...partial };
      await writeJsonFile(filePath, merged);
      return merged;
    }
  };
}

module.exports = {
  createSettingsStore
};
