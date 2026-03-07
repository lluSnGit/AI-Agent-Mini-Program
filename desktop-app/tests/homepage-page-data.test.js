const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");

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

function loadHelper() {
  delete require.cache[helperPath];
  return require(helperPath);
}

test("buildHomepagePageData derives homepage page state from config sections", () => {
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
    pageData.imageVideoServices.map((item) => item.id),
    ["enabled-card"]
  );
  assert.deepEqual(
    pageData.aiServices.map((item) => item.id),
    ["ai-card-a", "ai-card-b"]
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
  assert.equal(Array.isArray(pageData.imageVideoServices), true);
  assert.equal(pageData.imageVideoServices.length > 0, true);
  assert.equal(Array.isArray(pageData.aiServices), true);
  assert.equal(pageData.aiServices.length > 0, true);
  assert.equal(typeof pageData.serviceButton.route, "string");
  assert.equal(typeof pageData.share.appMessageTitle, "string");
});

test("homepage index page uses local page-data helper instead of forced remote refresh", async () => {
  const source = await fs.readFile(homepageIndexPath, "utf8");

  assert.match(source, /homepage-page-data/);
  assert.doesNotMatch(source, /loadHomepageHeader/);
  assert.doesNotMatch(source, /forceRefresh:\s*true/);
});
