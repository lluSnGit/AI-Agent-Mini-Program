const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const helperPath = path.resolve(
  __dirname,
  "..",
  "..",
  "ops-admin-web",
  "dist",
  "admin-runtime-helpers.js"
);

function loadHelpers() {
  delete require.cache[helperPath];
  return require(helperPath);
}

function createBaseConfig() {
  return {
    schemaVersion: "1.0.0",
    configVersion: "draft",
    updatedAt: "2026-03-07T00:00:00.000Z",
    theme: {
      primaryColor: "#2563eb",
      bgColor: "#ffffff",
      textColor: "#1f2937",
      textSecondary: "#6b7280",
      borderColor: "#e5e7eb",
      cardRadiusRpx: 16,
      cardPaddingRpx: 24
    },
    header: {
      title: "Title",
      subtitle: "Subtitle"
    },
    serviceButton: {
      enabled: true,
      text: "客服",
      route: "/pages/customer-service/customer-service"
    },
    footer: {
      brandName: "Brand",
      brandDesc: "Description",
      groups: [],
      copyright: "Copyright"
    },
    share: {
      appMessageTitle: "Share App",
      timelineTitle: "Share Timeline",
      imageUrl: "https://example.com/share.png"
    }
  };
}

test("normalizeHomepageConfigForAdmin flattens legacy sections into one card list", () => {
  const { normalizeHomepageConfigForAdmin } = loadHelpers();

  const state = normalizeHomepageConfigForAdmin({
    ...createBaseConfig(),
    sections: [
      {
        id: "imageVideoServices",
        cards: [
          {
            id: "text-to-image",
            title: "文生图",
            description: "desc",
            imageUrl: "https://example.com/text.png",
            enabled: true,
            sort: 3
          }
        ]
      },
      {
        id: "aiServices",
        cards: [
          {
            id: "customer-service",
            title: "智能客服",
            description: "desc",
            imageUrl: "https://example.com/customer.png",
            route: "/pages/customer-service/customer-service",
            enabled: true,
            sort: 2
          }
        ]
      }
    ]
  });

  assert.deepEqual(
    state.cards.map((card) => [card.id, card.sort]),
    [
      ["text-to-image", 1],
      ["customer-service", 2]
    ]
  );
  assert.equal("sections" in state, false);
});

test("moveCard reorders cards and rewrites sort values sequentially", () => {
  const { moveCard } = loadHelpers();

  const reordered = moveCard(
    [
      { id: "card-a", sort: 1 },
      { id: "card-b", sort: 2 },
      { id: "card-c", sort: 3 }
    ],
    2,
    0
  );

  assert.deepEqual(
    reordered.map((card) => [card.id, card.sort]),
    [
      ["card-c", 1],
      ["card-a", 2],
      ["card-b", 3]
    ]
  );
});

test("buildPublishConfig emits flat cards and drops legacy sections", () => {
  const { buildPublishConfig } = loadHelpers();

  const publishConfig = buildPublishConfig({
    ...createBaseConfig(),
    cards: [
      {
        id: "card-z",
        title: "Card Z",
        description: "desc",
        imageUrl: "https://example.com/z.png",
        enabled: true,
        sort: 9
      },
      {
        id: "card-a",
        title: "Card A",
        description: "desc",
        imageUrl: "https://example.com/a.png",
        enabled: true,
        sort: 1
      }
    ],
    sections: [
      {
        id: "imageVideoServices",
        cards: []
      }
    ]
  });

  assert.equal("sections" in publishConfig, false);
  assert.deepEqual(
    publishConfig.cards.map((card) => [card.id, card.sort]),
    [
      ["card-a", 1],
      ["card-z", 2]
    ]
  );
});
