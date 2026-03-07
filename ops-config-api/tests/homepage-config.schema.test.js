const test = require("node:test");
const assert = require("node:assert/strict");

const {
  validateAndNormalizeHomepageConfig
} = require("../dist/config/schemas/homepage-config.schema.js");

function createTheme() {
  return {
    primaryColor: "#2563eb",
    bgColor: "#ffffff",
    textColor: "#1f2937",
    textSecondary: "#6b7280",
    borderColor: "#e5e7eb",
    cardRadiusRpx: 16,
    cardPaddingRpx: 24
  };
}

function createServiceButton() {
  return {
    enabled: true,
    text: "客服",
    route: "/pages/customer-service/customer-service"
  };
}

function createFooter() {
  return {
    brandName: "品牌",
    brandDesc: "品牌说明",
    groups: [],
    copyright: "Copyright"
  };
}

function createShare() {
  return {
    appMessageTitle: "Share App",
    timelineTitle: "Share Timeline",
    imageUrl: "https://example.com/share.png"
  };
}

test("validateAndNormalizeHomepageConfig flattens legacy sections into ordered cards", () => {
  const normalized = validateAndNormalizeHomepageConfig({
    schemaVersion: "1.0.0",
    configVersion: "legacy-shape",
    updatedAt: "2026-03-07T00:00:00.000Z",
    theme: createTheme(),
    header: {
      title: "Title",
      subtitle: "Subtitle"
    },
    sections: [
      {
        id: "imageVideoServices",
        cards: [
          {
            id: "card-b",
            title: "Card B",
            description: "Card B description",
            imageUrl: "https://example.com/card-b.png",
            route: "/pages/text-to-image/text-to-image",
            enabled: true,
            sort: 2
          }
        ]
      },
      {
        id: "aiServices",
        cards: [
          {
            id: "card-a",
            title: "Card A",
            description: "Card A description",
            imageUrl: "https://example.com/card-a.png",
            route: "/pages/customer-service/customer-service",
            enabled: true,
            sort: 1
          }
        ]
      }
    ],
    serviceButton: createServiceButton(),
    footer: createFooter(),
    share: createShare()
  });

  assert.deepEqual(
    normalized.cards.map((card) => card.id),
    ["card-b", "card-a"]
  );
  assert.equal("sections" in normalized, false);
});

test("validateAndNormalizeHomepageConfig keeps flat cards and orders them by sort", () => {
  const normalized = validateAndNormalizeHomepageConfig({
    schemaVersion: "1.0.0",
    configVersion: "flat-shape",
    updatedAt: "2026-03-07T00:00:00.000Z",
    theme: createTheme(),
    header: {
      title: "Title",
      subtitle: "Subtitle"
    },
    cards: [
      {
        id: "card-z",
        title: "Card Z",
        description: "Card Z description",
        imageUrl: "https://example.com/card-z.png",
        route: "/pages/text-to-image/text-to-image",
        enabled: true,
        sort: 9
      },
      {
        id: "card-a",
        title: "Card A",
        description: "Card A description",
        imageUrl: "https://example.com/card-a.png",
        route: "/pages/customer-service/customer-service",
        enabled: true,
        sort: 1
      }
    ],
    serviceButton: createServiceButton(),
    footer: createFooter(),
    share: createShare()
  });

  assert.deepEqual(
    normalized.cards.map((card) => card.id),
    ["card-a", "card-z"]
  );
});
