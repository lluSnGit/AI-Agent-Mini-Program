async function uploadMiniProgram({
  projectPath,
  appId,
  privateKeyPath,
  version,
  desc,
  robot = 1
}) {
  if (!projectPath) {
    throw new Error("projectPath is required");
  }
  if (!appId) {
    throw new Error("appId is required");
  }
  if (!privateKeyPath) {
    throw new Error("privateKeyPath is required");
  }

  const ci = require("miniprogram-ci");
  const project = new ci.Project({
    appid: appId,
    type: "miniProgram",
    projectPath,
    privateKeyPath,
    ignores: ["node_modules/**/*"]
  });

  await ci.upload({
    project,
    version: version || "desktop-1.0.0",
    desc: desc || "upload from desktop admin",
    robot
  });

  return {
    ok: true
  };
}

module.exports = {
  uploadMiniProgram
};
