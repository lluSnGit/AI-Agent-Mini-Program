package com.starcloud.opsadmin.homepage;

import static org.assertj.core.api.Assertions.assertThat;

import com.starcloud.opsadmin.homepage.model.HomepageConfig;
import org.junit.jupiter.api.Test;

class DefaultHomepageConfigFactoryTest {

  @Test
  void createContainsCurrentHomepageCards() {
    HomepageConfig config = DefaultHomepageConfigFactory.create();

    assertThat(config.getCards()).hasSize(14);
    assertThat(config.getCards().subList(0, 4))
        .extracting("id")
        .containsExactly("openclaw-ceo", "geo-agent", "market-insight-agent", "openclaw-assistant");
    assertThat(config.getServiceButton().getText()).isEqualTo("客服");
    assertThat(config.getHeader().getTitle()).isEqualTo("AI智能体服务平台");
  }
}
