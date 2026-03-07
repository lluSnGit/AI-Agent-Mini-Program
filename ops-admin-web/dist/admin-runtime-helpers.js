(function (globalScope) {
  function cloneValue(value) {
    return JSON.parse(JSON.stringify(value));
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
      route: typeof item.route === "string" ? item.route : "",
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

  function orderedCardsFromArray(cards) {
    if (!Array.isArray(cards)) {
      return [];
    }

    return cards
      .map((card, index) => normalizeCard(card, index))
      .sort((left, right) => left.sort - right.sort);
  }

  function getOrderedCards(config) {
    const payload = asObject(config);
    if (!payload) {
      return [];
    }

    if (Array.isArray(payload.cards)) {
      return rewriteCardSort(orderedCardsFromArray(payload.cards));
    }

    if (!Array.isArray(payload.sections)) {
      return [];
    }

    const orderedCards = payload.sections.flatMap((section) => {
      const item = asObject(section);
      return orderedCardsFromArray(item ? item.cards : []);
    });

    return rewriteCardSort(orderedCards);
  }

  function normalizeHomepageConfigForAdmin(rawConfig) {
    const payload = cloneValue(asObject(rawConfig) || {});
    delete payload.sections;
    payload.cards = getOrderedCards(rawConfig);
    return payload;
  }

  function moveCard(cards, fromIndex, toIndex) {
    if (!Array.isArray(cards) || cards.length === 0) {
      return [];
    }

    const normalizedCards = rewriteCardSort(orderedCardsFromArray(cards));
    const sourceIndex = Math.max(0, Math.min(fromIndex, normalizedCards.length - 1));
    const targetIndex = Math.max(0, Math.min(toIndex, normalizedCards.length - 1));
    const nextCards = [...normalizedCards];
    const [movedCard] = nextCards.splice(sourceIndex, 1);
    nextCards.splice(targetIndex, 0, movedCard);

    return rewriteCardSort(nextCards);
  }

  function buildPublishConfig(formState) {
    return normalizeHomepageConfigForAdmin(formState);
  }

  const api = {
    buildPublishConfig,
    moveCard,
    normalizeHomepageConfigForAdmin
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  globalScope.AdminRuntimeHelpers = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
