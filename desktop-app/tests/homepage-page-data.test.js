const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { applyConfigToProject } = require("../services/project-sync");

const helperPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "utils",
  "homepage-page-data.js"
);
const homepageIndexPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "pages",
  "index",
  "index.ts"
);
const homepageConfigPath = path.resolve(
  __dirname,
  "..",
  "..",
  "AI智能体",
  "miniprogram",
  "utils",
  "homepage-config.js"
);

function loadHelper() {
  delete require.cache[helperPath];
  return require(helperPath);
}

function loadHomepageConfig() {
  delete require.cache[homepageConfigPath];
  return require(homepageConfigPath);
}

test("buildHomepagePageData flattens legacy sections into one ordered card list", () => {
  const { buildHomepagePageData } = loadHelper();

  const pageData = buildHomepagePageData({
    header: {
      title: "Applied Title",
      subtitle: "Applied Subtitle"
    },
    sections: [
      {
        id: "imageVideoServices",
        cards: [
          {
            id: "disabled-card",
            title: "Disabled Card",
            description: "Should be filtered",
            imageUrl: "https://example.com/disabled.png",
            route: "/pages/disabled/disabled",
            enabled: false,
            sort: 1
          },
          {
            id: "enabled-card",
            title: "Enabled Card",
            description: "Should stay",
            imageUrl: "https://example.com/enabled.png",
            route: "/pages/enabled/enabled",
            enabled: true,
            sort: 3
          }
        ]
      },
      {
        id: "aiServices",
        cards: [
          {
            id: "ai-card-b",
            title: "AI Card B",
            description: "Second after sorting",
            imageUrl: "https://example.com/ai-b.png",
            route: "/pages/ai-b/ai-b",
            enabled: true,
            sort: 9
          },
          {
            id: "ai-card-a",
            title: "AI Card A",
            description: "First after sorting",
            imageUrl: "https://example.com/ai-a.png",
            route: "/pages/ai-a/ai-a",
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
      brandName: "Brand Name",
      brandDesc: "Brand Description",
      groups: [
        {
          title: "Support",
          items: [{ text: "Help", route: "/pages/help/help" }]
        }
      ],
      copyright: "Copyright"
    },
    share: {
      appMessageTitle: "Share App",
      timelineTitle: "Share Timeline",
      imageUrl: "https://example.com/share.png"
    }
  });

  assert.equal(pageData.headerTitle, "Applied Title");
  assert.equal(pageData.headerSubtitle, "Applied Subtitle");
  assert.deepEqual(
    pageData.cards.map((item) => item.id),
    ["enabled-card", "ai-card-a", "ai-card-b"]
  );
  assert.equal("imageVideoServices" in pageData, false);
  assert.equal("aiServices" in pageData, false);
  assert.deepEqual(
    pageData.cards.map((item) => item.sort),
    [1, 2, 3]
  );
  assert.equal(pageData.serviceButton.text, "Ask AI");
  assert.equal(pageData.footer.brandName, "Brand Name");
  assert.equal(pageData.share.timelineTitle, "Share Timeline");
});

test("buildHomepagePageData falls back to defaults when config is missing", () => {
  const { buildHomepagePageData } = loadHelper();

  const pageData = buildHomepagePageData(null);

  assert.equal(typeof pageData.headerTitle, "string");
  assert.equal(pageData.headerTitle.length > 0, true);
  assert.equal(Array.isArray(pageData.cards), true);
  assert.equal(pageData.cards.length > 0, true);
  assert.equal(typeof pageData.serviceButton.route, "string");
  assert.equal(typeof pageData.share.appMessageTitle, "string");
});

test("homepage index page uses local page-data helper instead of forced remote refresh", async () => {
  const source = await fs.readFile(homepageIndexPath, "utf8");

  assert.match(source, /homepage-page-data/);
  assert.doesNotMatch(source, /loadHomepageHeader/);
  assert.doesNotMatch(source, /forceRefresh:\s*true/);
});

test("local homepage config moves the strategy agents to the front", () => {
  const { buildHomepagePageData } = loadHelper();
  const { LOCAL_HOMEPAGE_CONFIG } = loadHomepageConfig();

  const pageData = buildHomepagePageData(LOCAL_HOMEPAGE_CONFIG);

  assert.deepEqual(
    pageData.cards.slice(0, 3).map((item) => item.id),
    ["openclaw-ceo", "geo-agent", "market-insight-agent"]
  );
});

test("local homepage config does not expose the ai-quant card", () => {
  const { buildHomepagePageData } = loadHelper();
  const { LOCAL_HOMEPAGE_CONFIG } = loadHomepageConfig();

  const pageData = buildHomepagePageData(LOCAL_HOMEPAGE_CONFIG);

  assert.equal(pageData.cards.some((item) => item.id === "ai-quant"), false);
});

test("applyConfigToProject output feeds buildHomepagePageData correctly", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "homepage-apply-"));
  const projectDir = path.join(root, "mini");
  const backupsRoot = path.join(root, "backups");
  const generatedConfigPath = path.join(projectDir, "miniprogram", "utils", "homepage-config.js");
  const { buildHomepagePageData } = loadHelper();

  await applyConfigToProject({
    projectDir,
    backupsRoot,
    config: {
      header: {
        title: "Applied By Desktop",
        subtitle: "Local First"
      },
      sections: [
        {
          id: "imageVideoServices",
          cards: [
            {
              id: "desktop-card",
              title: "Desktop Card",
              description: "Applied card",
              imageUrl: "https://example.com/desktop-card.png",
              route: "/pages/desktop-card/desktop-card",
              enabled: true,
              sort: 1
            }
          ]
        },
        {
          id: "aiServices",
          cards: [
            {
              id: "desktop-ai",
              title: "Desktop AI",
              description: "Applied ai service",
              imageUrl: "https://example.com/desktop-ai.png",
              route: "/pages/desktop-ai/desktop-ai",
              enabled: true,
              sort: 1
            }
          ]
        }
      ],
      serviceButton: {
        enabled: true,
        text: "Desktop Service",
        route: "/pages/customer-service/customer-service"
      },
      footer: {
        brandName: "Desktop Brand",
        brandDesc: "Desktop Desc",
        groups: [
          {
            title: "Desktop Group",
            items: [{ text: "Desktop Item" }]
          }
        ],
        copyright: "Desktop Copyright"
      },
      share: {
        appMessageTitle: "Desktop Share App",
        timelineTitle: "Desktop Share Timeline",
        imageUrl: "https://example.com/desktop-share.png"
      }
    }
  });

  delete require.cache[generatedConfigPath];
  const { LOCAL_HOMEPAGE_CONFIG } = require(generatedConfigPath);
  const pageData = buildHomepagePageData(LOCAL_HOMEPAGE_CONFIG);

  assert.equal(pageData.headerTitle, "Applied By Desktop");
  assert.deepEqual(pageData.cards.map((item) => item.id), ["desktop-card", "desktop-ai"]);
  assert.equal(pageData.serviceButton.text, "Desktop Service");
  assert.equal(pageData.footer.brandName, "Desktop Brand");
  assert.equal(pageData.share.appMessageTitle, "Desktop Share App");
});
