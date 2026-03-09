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
    config.setUpdatedAt("2026-03-09T00:00:00Z");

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
    header.setTitle("AI智能体服务平台");
    header.setSubtitle("探索AI的无限可能");
    config.setHeader(header);

    config.setCards(List.of(
        card("openclaw-ceo", "OpenClaw AI总裁", "智能决策分析与战略规划", "https://image-cq.oss-cn-beijing.aliyuncs.com/ai数智总裁.png", "/pages/ai-ceo/ai-ceo", 1),
        card("geo-agent", "GEO智能体", "AI推荐，抢占智能入口", "https://image-cq.oss-cn-beijing.aliyuncs.com/GEO智能体.jpeg", "/pages/geo-agent/geo-agent", 2),
        card("market-insight-agent", "市场洞察分析智能体", "市场情报与趋势分析", "https://image-cq.oss-cn-beijing.aliyuncs.com/市场洞察分析智能体.jpg", "/pages/market-insight-agent/market-insight-agent", 3),
        card("openclaw-assistant", "OpenClaw 智能助手", "本地部署与企业方案", "https://image-cq.oss-cn-beijing.aliyuncs.com/openclaw智能助手.png", "/pages/openclaw-assistant/openclaw-assistant", 4),
        card("text-to-image", "文生图", "通过文字描述生成精美图片", "https://image-cq.oss-cn-beijing.aliyuncs.com/文生图.png", "/pages/text-to-image/text-to-image", 5),
        card("multi-image-generate", "多图生成", "场景与产品，真实海报", "https://image-cq.oss-cn-beijing.aliyuncs.com/多图生成.png", "/pages/multi-image-generate/multi-image-generate", 6),
        card("ai-model", "AI模特", "定制虚拟形象，告别高成本", "https://image-cq.oss-cn-beijing.aliyuncs.com/ai模特.png", "/pages/ai-model/ai-model", 7),
        card("ai-outfit", "AI换装", "拍照即试穿，购物更沉浸", "https://image-cq.oss-cn-beijing.aliyuncs.com/ai换装.png", "/pages/ai-outfit/ai-outfit", 8),
        card("grid-image", "九宫格图", "多角度展示产品细节", "https://image-cq.oss-cn-beijing.aliyuncs.com/九宫格图.png", "/pages/grid-image/grid-image", 9),
        card("text-to-video", "文生视频", "将文字描述转化为动态视频", "https://image-cq.oss-cn-beijing.aliyuncs.com/文生视频.png", "/pages/text-to-video/text-to-video", 10),
        card("image-to-video", "图生视频", "基于图片生成动态视频", "https://image-cq.oss-cn-beijing.aliyuncs.com/图生视频.png", "/pages/image-to-video/image-to-video", 11),
        card("multi-image-video", "多图视频", "多张图片生成连续视频", "https://image-cq.oss-cn-beijing.aliyuncs.com/多图视频.png", "/pages/multi-image-video/multi-image-video", 12),
        card("news-agent", "新闻播报", "智能新闻播报与内容生成", "https://image-cq.oss-cn-beijing.aliyuncs.com/新闻播报.png", "/pages/news-broadcast/news-broadcast", 13),
        card("customer-service", "智能客服", "24小时智能客服解决方案", "https://image-cq.oss-cn-beijing.aliyuncs.com/智能客服智能体.png", "/pages/customer-service/customer-service", 14)
    ));

    ServiceButton serviceButton = new ServiceButton();
    serviceButton.setEnabled(true);
    serviceButton.setText("客服");
    serviceButton.setRoute("/pages/customer-service/customer-service");
    config.setServiceButton(serviceButton);

    HomepageFooter footer = new HomepageFooter();
    footer.setBrandName("星链云链");
    footer.setBrandDesc("专注AI智能体开发");
    footer.setCopyright("© 星链云链数字科技（重庆）有限公司 版权所有");
    config.setFooter(footer);

    HomepageShare share = new HomepageShare();
    share.setAppMessageTitle("AI智能体 - 强大的AI视频和图片生成工具");
    share.setTimelineTitle("AI智能体 - 强大的AI视频和图片生成工具");
    share.setImageUrl("https://image-cq.oss-cn-beijing.aliyuncs.com/文生图.png");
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
