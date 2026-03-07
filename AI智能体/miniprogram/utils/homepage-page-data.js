const { LOCAL_HOMEPAGE_CONFIG, cloneHomepageConfig } = require("./homepage-config");

function cloneValue(value) {
  return JSON.parse(JSON.stringify(value));
}

function asObject(value) {
  return value && typeof value === "object" ? value : null;
}

function asNonEmptyString(value, fallback) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function asBoolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function normalizeCard(card, index) {
  const item = asObject(card) || {};
  const sort = Number.isFinite(item.sort) ? item.sort : index + 1;

  return {
    id: asNonEmptyString(item.id, `card-${index + 1}`),
    title: asNonEmptyString(item.title, ""),
    description: asNonEmptyString(item.description, ""),
    image: asNonEmptyString(item.imageUrl, ""),
    route: typeof item.route === "string" ? item.route : "",
    enabled: asBoolean(item.enabled, true),
    sort
  };
}

function rewriteCardSort(cards) {
  return cards.map((card, index) => ({
    ...card,
    sort: index + 1
  }));
}

function asCards(cards) {
  if (!Array.isArray(cards)) {
    return [];
  }

  return cards
    .map((card, index) => normalizeCard(card, index))
    .filter((card) => card.enabled && card.title && card.image)
    .sort((left, right) => left.sort - right.sort);
}

function getOrderedCards(config) {
  const payload = asObject(config);
  if (!payload) {
    return [];
  }

  if (Array.isArray(payload.cards)) {
    return rewriteCardSort(asCards(payload.cards));
  }

  if (!Array.isArray(payload.sections)) {
    return [];
  }

  const orderedCards = payload.sections.flatMap((section) => {
    const item = asObject(section);
    return asCards(item ? item.cards : []);
  });

  return rewriteCardSort(orderedCards);
}

function buildHomepagePageData(config) {
  const fallbackConfig = cloneHomepageConfig();
  const payload = asObject(config) || fallbackConfig;
  const header = asObject(payload.header) || fallbackConfig.header;
  const serviceButton = asObject(payload.serviceButton) || fallbackConfig.serviceButton;
  const footer = asObject(payload.footer) || fallbackConfig.footer;
  const share = asObject(payload.share) || fallbackConfig.share;
  const cards = getOrderedCards(payload);
  const fallbackCards = getOrderedCards(fallbackConfig);

  return {
    headerTitle: asNonEmptyString(header.title, fallbackConfig.header.title),
    headerSubtitle: asNonEmptyString(header.subtitle, fallbackConfig.header.subtitle),
    cards: cards.length > 0 ? cards : fallbackCards,
    serviceButton: {
      enabled: asBoolean(serviceButton.enabled, fallbackConfig.serviceButton.enabled),
      text: asNonEmptyString(serviceButton.text, fallbackConfig.serviceButton.text),
      route: asNonEmptyString(serviceButton.route, fallbackConfig.serviceButton.route)
    },
    footer: {
      brandName: asNonEmptyString(footer.brandName, fallbackConfig.footer.brandName),
      brandDesc: asNonEmptyString(footer.brandDesc, fallbackConfig.footer.brandDesc),
      groups: Array.isArray(footer.groups) && footer.groups.length > 0
        ? cloneValue(footer.groups)
        : cloneValue(fallbackConfig.footer.groups),
      copyright: asNonEmptyString(footer.copyright, fallbackConfig.footer.copyright)
    },
    share: {
      appMessageTitle: asNonEmptyString(share.appMessageTitle, fallbackConfig.share.appMessageTitle),
      timelineTitle: asNonEmptyString(share.timelineTitle, fallbackConfig.share.timelineTitle),
      imageUrl: asNonEmptyString(share.imageUrl, fallbackConfig.share.imageUrl)
    }
  };
}

function loadLocalHomepagePageData() {
  return buildHomepagePageData(LOCAL_HOMEPAGE_CONFIG);
}

module.exports = {
  buildHomepagePageData,
  loadLocalHomepagePageData
};
