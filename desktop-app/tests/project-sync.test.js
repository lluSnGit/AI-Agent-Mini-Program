const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");

const {
  renderHomepageHeaderTs,
  applyConfigToProject,
  rollbackBackup
} = require("../services/project-sync");

test("renderHomepageHeaderTs generates title and subtitle constants", () => {
  const output = renderHomepageHeaderTs({
    header: {
      title: "New Title",
      subtitle: "New Subtitle"
    }
  });

  assert.match(output, /title:\s*'New Title'/);
  assert.match(output, /subtitle:\s*'New Subtitle'/);
});

test("applyConfigToProject writes files and rollbackBackup restores previous version", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "desktop-sync-"));
  const projectDir = path.join(root, "mini");
  const backupsRoot = path.join(root, "backups");
  const targetFile = path.join(projectDir, "miniprogram", "utils", "homepage-header.ts");
  const generatedConfigFile = path.join(projectDir, "miniprogram", "utils", "homepage-config.js");
  await fs.mkdir(path.dirname(targetFile), { recursive: true });
  await fs.writeFile(targetFile, "export const OLD = true;\n", "utf8");

  const config = {
    header: {
      title: "Desktop Title",
      subtitle: "Desktop Subtitle"
    },
    sections: [
      {
        id: "imageVideoServices",
        cards: [
          {
            id: "card-1",
            title: "Generated Card",
            description: "Generated Description",
            imageUrl: "https://example.com/card.png",
            route: "/pages/demo/demo",
            enabled: true,
            sort: 2
          }
        ]
      }
    ],
    serviceButton: {
      enabled: true,
      text: "Ask AI",
      route: "/pages/customer-service/customer-service"
    },
    footer: {
      brandName: "Brand",
      brandDesc: "Description",
      groups: [
        {
          title: "Group",
          items: [{ text: "Item", route: "/pages/item/item" }]
        }
      ],
      copyright: "Copyright"
    },
    share: {
      appMessageTitle: "Share App",
      timelineTitle: "Share Timeline",
      imageUrl: "https://example.com/share.png"
    }
  };

  const result = await applyConfigToProject({
    projectDir,
    backupsRoot,
    config
  });

  assert.equal(result.changedFiles.length > 0, true);
  assert.equal(typeof result.backupId, "string");
  assert.equal(result.changedFiles.includes(path.join("miniprogram", "utils", "homepage-config.js")), true);

  const updated = await fs.readFile(targetFile, "utf8");
  assert.match(updated, /Desktop Title/);
  assert.match(updated, /Desktop Subtitle/);

  const generatedConfig = await fs.readFile(generatedConfigFile, "utf8");
  assert.match(generatedConfig, /LOCAL_HOMEPAGE_CONFIG/);
  assert.match(generatedConfig, /"cards"/);
  assert.doesNotMatch(generatedConfig, /"sections"/);
  assert.match(generatedConfig, /"Generated Card"/);
  assert.match(generatedConfig, /"Ask AI"/);
  assert.match(generatedConfig, /"Share Timeline"/);

  delete require.cache[generatedConfigFile];
  const { LOCAL_HOMEPAGE_CONFIG } = require(generatedConfigFile);
  assert.deepEqual(
    LOCAL_HOMEPAGE_CONFIG.cards.map((card) => card.id),
    ["card-1"]
  );
  assert.equal("sections" in LOCAL_HOMEPAGE_CONFIG, false);

  const backupFile = path.join(backupsRoot, result.backupId, "miniprogram", "utils", "homepage-header.ts");
  const backupContent = await fs.readFile(backupFile, "utf8");
  assert.equal(backupContent, "export const OLD = true;\n");

  await rollbackBackup({
    projectDir,
    backupsRoot,
    backupId: result.backupId
  });

  const restored = await fs.readFile(targetFile, "utf8");
  assert.equal(restored, "export const OLD = true;\n");
  await assert.rejects(() => fs.readFile(generatedConfigFile, "utf8"));
});
