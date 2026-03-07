const fs = require("node:fs/promises");
const path = require("node:path");

async function readState(filePath) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeState(filePath, state) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

function createSecureStore({ filePath, safeStorage }) {
  return {
    async setSecret(key, value) {
      if (typeof key !== "string" || !key.trim()) {
        throw new Error("key is required");
      }
      const state = await readState(filePath);
      const canEncrypt = safeStorage && safeStorage.isEncryptionAvailable();
      if (canEncrypt) {
        const encrypted = safeStorage.encryptString(value).toString("base64");
        state[key] = { encrypted: true, value: encrypted };
      } else {
        const fallback = Buffer.from(value, "utf8").toString("base64");
        state[key] = { encrypted: false, value: fallback };
      }
      await writeState(filePath, state);
    },
    async getSecret(key) {
      const state = await readState(filePath);
      const record = state[key];
      if (!record || typeof record.value !== "string") {
        return null;
      }

      if (record.encrypted) {
        if (!safeStorage || !safeStorage.isEncryptionAvailable()) {
          return null;
        }
        return safeStorage.decryptString(Buffer.from(record.value, "base64"));
      }

      return Buffer.from(record.value, "base64").toString("utf8");
    }
  };
}

module.exports = {
  createSecureStore
};
