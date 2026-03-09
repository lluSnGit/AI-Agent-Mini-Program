package com.starcloud.opsadmin.homepage;

import com.starcloud.opsadmin.homepage.model.HomepageCard;
import com.starcloud.opsadmin.homepage.model.HomepageConfig;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class HomepageConfigValidator {

  public HomepageConfig normalizeForPublish(HomepageConfig rawConfig, String versionId) {
    if (rawConfig == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "config is required");
    }

    HomepageConfig config = rawConfig;
    if (isBlank(config.getSchemaVersion())) {
      config.setSchemaVersion("1.0.0");
    }
    config.setConfigVersion(versionId);
    config.setUpdatedAt(Instant.now().toString());

    validateHeader(config);
    validateServiceButton(config);
    validateShare(config);
    normalizeCards(config);

    return config;
  }

  private void validateHeader(HomepageConfig config) {
    if (config.getHeader() == null || isBlank(config.getHeader().getTitle()) || isBlank(config.getHeader().getSubtitle())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "header title and subtitle are required");
    }
  }

  private void validateServiceButton(HomepageConfig config) {
    if (config.getServiceButton() == null || isBlank(config.getServiceButton().getText()) || isBlank(config.getServiceButton().getRoute())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "serviceButton text and route are required");
    }
  }

  private void validateShare(HomepageConfig config) {
    if (config.getShare() == null || isBlank(config.getShare().getAppMessageTitle()) || isBlank(config.getShare().getTimelineTitle())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "share titles are required");
    }
  }

  private void normalizeCards(HomepageConfig config) {
    List<HomepageCard> cards = config.getCards() == null ? new ArrayList<>() : new ArrayList<>(config.getCards());
    if (cards.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "at least one card is required");
    }

    cards.sort(Comparator.comparingInt(HomepageCard::getSort));

    Set<String> seenIds = new HashSet<>();
    for (int index = 0; index < cards.size(); index++) {
      HomepageCard card = cards.get(index);
      if (card == null || isBlank(card.getId()) || isBlank(card.getTitle()) || isBlank(card.getDescription()) || isBlank(card.getImageUrl())) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "card id/title/description/imageUrl are required");
      }
      String normalizedId = card.getId().trim();
      if (!seenIds.add(normalizedId)) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "duplicate card id: " + normalizedId);
      }
      card.setId(normalizedId);
      card.setSort(index + 1);
      if (card.getRoute() != null && card.getRoute().isBlank()) {
        card.setRoute(null);
      }
    }

    config.setCards(cards);
  }

  private boolean isBlank(String value) {
    return value == null || value.trim().isEmpty();
  }
}
