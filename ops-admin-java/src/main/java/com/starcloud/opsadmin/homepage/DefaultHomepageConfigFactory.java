package com.starcloud.opsadmin.homepage;

import com.starcloud.opsadmin.homepage.model.HomepageCard;
import com.starcloud.opsadmin.homepage.model.HomepageConfig;
import com.starcloud.opsadmin.homepage.model.HomepageFooter;
import com.starcloud.opsadmin.homepage.model.HomepageHeader;
import com.starcloud.opsadmin.homepage.model.HomepageShare;
import com.starcloud.opsadmin.homepage.model.HomepageTheme;
import com.starcloud.opsadmin.homepage.model.ServiceButton;
import java.util.List;

public final class DefaultHomepageConfigFactory {

  private DefaultHomepageConfigFactory() {
  }

  public static HomepageConfig create() {
    HomepageConfig config = new HomepageConfig();
    config.setSchemaVersion("1.0.0");
    config.setConfigVersion("default-v1");
    config.setUpdatedAt("2026-03-08T00:00:00Z");

    HomepageTheme theme = new HomepageTheme();
    theme.setPrimaryColor("#2563eb");
    theme.setBgColor("#ffffff");
    theme.setTextColor("#1f2937");
    theme.setTextSecondary("#6b7280");
    theme.setBorderColor("#e5e7eb");
    theme.setCardRadiusRpx(16);
    theme.setCardPaddingRpx(24);
    config.setTheme(theme);

    HomepageHeader header = new HomepageHeader();
    header.setTitle("AI Agent Services");
    header.setSubtitle("Edit cards, reorder them, and publish updates");
    config.setHeader(header);

    config.setCards(List.of(
        card("text-to-image", "Text to Image", "Generate images from text prompts", "https://image-cq.oss-cn-beijing.aliyuncs.com/text-to-image.png", "/pages/text-to-image/text-to-image", 1),
        card("customer-service", "Customer Service", "AI customer service solution", "https://image-cq.oss-cn-beijing.aliyuncs.com/customer-service.png", "/pages/customer-service/customer-service", 2)
    ));

    ServiceButton serviceButton = new ServiceButton();
    serviceButton.setEnabled(true);
    serviceButton.setText("客服");
    serviceButton.setRoute("/pages/customer-service/customer-service");
    config.setServiceButton(serviceButton);

    HomepageFooter footer = new HomepageFooter();
    footer.setBrandName("StarCloud");
    footer.setBrandDesc("AI tools and intelligent agent services");
    footer.setCopyright("Copyright StarCloud");
    config.setFooter(footer);

    HomepageShare share = new HomepageShare();
    share.setAppMessageTitle("AI Agent Services");
    share.setTimelineTitle("AI Agent Services");
    share.setImageUrl("https://image-cq.oss-cn-beijing.aliyuncs.com/text-to-image.png");
    config.setShare(share);

    return config;
  }

  private static HomepageCard card(String id, String title, String description, String imageUrl, String route, int sort) {
    HomepageCard card = new HomepageCard();
    card.setId(id);
    card.setTitle(title);
    card.setDescription(description);
    card.setImageUrl(imageUrl);
    card.setRoute(route);
    card.setEnabled(true);
    card.setSort(sort);
    return card;
  }
}
