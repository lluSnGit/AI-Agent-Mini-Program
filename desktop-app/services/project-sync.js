const fs = require("node:fs/promises");
const path = require("node:path");

function normalizeHeader(config) {
  const header = config && typeof config === "object" ? config.header : null;
  const rawTitle = header && typeof header.title === "string" ? header.title.trim() : "";
  const rawSubtitle = header && typeof header.subtitle === "string" ? header.subtitle.trim() : "";
  return {
    title: rawTitle || "AI智能体服务平台",
    subtitle: rawSubtitle || "探索AI的无限可能"
  };
}

function escapeTsString(value) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, " ");
}

function renderHomepageHeaderTs(config) {
  const header = normalizeHeader(config);
  return `export type HomepageHeader = {
  title: string
  subtitle: string
}

export const DEFAULT_HOMEPAGE_HEADER: HomepageHeader = {
  title: '${escapeTsString(header.title)}',
  subtitle: '${escapeTsString(header.subtitle)}'
}

function asNonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function parseHomepageHeader(input: unknown): HomepageHeader | null {
  if (!input || typeof input !== 'object') {
    return null
  }

  const payload = input as Record<string, unknown>
  const config = payload.config
  if (!config || typeof config !== 'object') {
    return null
  }

  const header = (config as Record<string, unknown>).header
  if (!header || typeof header !== 'object') {
    return null
  }

  const title = asNonEmptyString((header as Record<string, unknown>).title)
  const subtitle = asNonEmptyString((header as Record<string, unknown>).subtitle)
  if (!title || !subtitle) {
    return null
  }

  return { title, subtitle }
}
`;
}

function asObject(value) {
  return value && typeof value === "object" ? value : null;
}

function normalizeCard(card, index) {
  const item = asObject(card) || {};
  const sort = Number.isFinite(item.sort) ? item.sort : index + 1;

  return {
    ...item,
    id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : `card-${index + 1}`,
    title: typeof item.title === "string" ? item.title : "",
    description: typeof item.description === "string" ? item.description : "",
    imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : "",
    route: typeof item.route === "string" ? item.route : undefined,
    enabled: typeof item.enabled === "boolean" ? item.enabled : true,
    sort
  };
}

function rewriteCardSort(cards) {
  return cards.map((card, index) => ({
    ...card,
    sort: index + 1
  }));
}

function getOrderedCards(config) {
  const payload = asObject(config);
  if (!payload) {
    return [];
  }

  if (Array.isArray(payload.cards)) {
    return rewriteCardSort(
      payload.cards
        .map((card, index) => normalizeCard(card, index))
        .sort((left, right) => left.sort - right.sort)
    );
  }

  if (!Array.isArray(payload.sections)) {
    return [];
  }

  const orderedCards = payload.sections.flatMap((section) => {
    const item = asObject(section);
    const cards = Array.isArray(item && item.cards) ? item.cards : [];
    return cards
      .map((card, index) => normalizeCard(card, index))
      .sort((left, right) => left.sort - right.sort);
  });

  return rewriteCardSort(orderedCards);
}

function normalizeHomepageConfig(config) {
  const payload = asObject(config) || {};
  const { cards: _cards, sections: _sections, ...rest } = payload;
  return {
    ...rest,
    cards: getOrderedCards(payload)
  };
}

function renderHomepageConfigJs(config) {
  const serializedConfig = JSON.stringify(normalizeHomepageConfig(config), null, 2);
  return `const LOCAL_HOMEPAGE_CONFIG = ${serializedConfig}

function cloneHomepageConfig() {
  return JSON.parse(JSON.stringify(LOCAL_HOMEPAGE_CONFIG))
}

module.exports = {
  LOCAL_HOMEPAGE_CONFIG,
  cloneHomepageConfig
}
`;
}

function getTargetTemplates(config) {
  return [
    {
      relativePath: path.join("miniprogram", "utils", "homepage-header.ts"),
      content: renderHomepageHeaderTs(config)
    },
    {
      relativePath: path.join("miniprogram", "utils", "homepage-config.js"),
      content: renderHomepageConfigJs(config)
    }
  ];
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function applyConfigToProject({ projectDir, backupsRoot, config }) {
  if (!projectDir || !backupsRoot) {
    throw new Error("projectDir and backupsRoot are required");
  }

  const backupId = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(backupsRoot, backupId);
  const targets = getTargetTemplates(config);
  const manifestFiles = [];
  const changedFiles = [];

  for (const target of targets) {
    const destination = path.join(projectDir, target.relativePath);
    const destinationExists = await fileExists(destination);
    manifestFiles.push({ relativePath: target.relativePath, existed: destinationExists });

    if (destinationExists) {
      const backupPath = path.join(backupDir, target.relativePath);
      await fs.mkdir(path.dirname(backupPath), { recursive: true });
      await fs.copyFile(destination, backupPath);
    }

    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, target.content, "utf8");
    changedFiles.push(target.relativePath);
  }

  await fs.mkdir(backupDir, { recursive: true });
  await fs.writeFile(
    path.join(backupDir, "manifest.json"),
    `${JSON.stringify({ createdAt: new Date().toISOString(), files: manifestFiles }, null, 2)}\n`,
    "utf8"
  );

  return { backupId, changedFiles };
}

async function rollbackBackup({ projectDir, backupsRoot, backupId }) {
  if (!projectDir || !backupsRoot || !backupId) {
    throw new Error("projectDir, backupsRoot and backupId are required");
  }

  const backupDir = path.join(backupsRoot, backupId);
  const manifestPath = path.join(backupDir, "manifest.json");
  const manifestRaw = await fs.readFile(manifestPath, "utf8");
  const manifest = JSON.parse(manifestRaw);
  const files = Array.isArray(manifest.files) ? manifest.files : [];

  for (const item of files) {
    if (!item || typeof item.relativePath !== "string") {
      continue;
    }
    const destination = path.join(projectDir, item.relativePath);
    const backupFile = path.join(backupDir, item.relativePath);
    if (item.existed) {
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.copyFile(backupFile, destination);
    } else if (await fileExists(destination)) {
      await fs.rm(destination, { force: true });
    }
  }
}

module.exports = {
  renderHomepageHeaderTs,
  applyConfigToProject,
  rollbackBackup,
  normalizeHomepageConfig
};
