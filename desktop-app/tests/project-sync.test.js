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
  await fs.mkdir(path.dirname(targetFile), { recursive: true });
  await fs.writeFile(targetFile, "export const OLD = true;\n", "utf8");

  const result = await applyConfigToProject({
    projectDir,
    backupsRoot,
    config: {
      header: {
        title: "Desktop Title",
        subtitle: "Desktop Subtitle"
      }
    }
  });

  assert.equal(result.changedFiles.length > 0, true);
  assert.equal(typeof result.backupId, "string");

  const updated = await fs.readFile(targetFile, "utf8");
  assert.match(updated, /Desktop Title/);
  assert.match(updated, /Desktop Subtitle/);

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
});
