"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultHomepageConfig = void 0;
const OSS_BASE_URL = 'https://image-cq.oss-cn-beijing.aliyuncs.com';
exports.defaultHomepageConfig = {
    schemaVersion: '1.0.0',
    configVersion: 'default-v1',
    updatedAt: '2026-03-04T00:00:00.000Z',
    theme: {
        primaryColor: '#2563eb',
        bgColor: '#ffffff',
        textColor: '#1f2937',
        textSecondary: '#6b7280',
        borderColor: '#e5e7eb',
        cardRadiusRpx: 16,
        cardPaddingRpx: 24
    },
    header: {
        title: 'AI智能体服务平台',
        subtitle: '探索AI的无限可能'
    },
    sections: [
        {
            id: 'imageVideoServices',
            cards: [
                { id: 'text-to-image', title: '文生成图', description: '通过文字描述生成精美图片', imageUrl: `${OSS_BASE_URL}/文生图.png`, route: '/pages/text-to-image/text-to-image', enabled: true, sort: 1 },
                { id: 'multi-image-generate', title: '多图生成', description: '场景与产品，真实海报', imageUrl: `${OSS_BASE_URL}/多图生成.png`, route: '/pages/multi-image-generate/multi-image-generate', enabled: true, sort: 2 },
                { id: 'ai-model', title: 'AI模特', description: '定制虚拟形象，告别高成本', imageUrl: `${OSS_BASE_URL}/ai模特.png`, route: '/pages/ai-model/ai-model', enabled: true, sort: 3 },
                { id: 'ai-outfit', title: 'AI换装', description: '拍照即试穿，购物更沉浸', imageUrl: `${OSS_BASE_URL}/ai换装.png`, route: '/pages/ai-outfit/ai-outfit', enabled: true, sort: 4 },
                { id: 'grid-image', title: '九宫格图', description: '多角度展示产品细节', imageUrl: `${OSS_BASE_URL}/九宫格图.png`, route: '/pages/grid-image/grid-image', enabled: true, sort: 5 },
                { id: 'text-to-video', title: '文生视频', description: '将文字描述转化为动态视频', imageUrl: `${OSS_BASE_URL}/文生视频.png`, route: '/pages/text-to-video/text-to-video', enabled: true, sort: 6 },
                { id: 'image-to-video', title: '图生视频', description: '基于图片生成动态视频', imageUrl: `${OSS_BASE_URL}/图生视频.png`, route: '/pages/image-to-video/image-to-video', enabled: true, sort: 7 },
                { id: 'multi-image-video', title: '多图视频', description: '多张图片生成连续视频', imageUrl: `${OSS_BASE_URL}/多图视频.png`, route: '/pages/multi-image-video/multi-image-video', enabled: true, sort: 8 }
            ]
        },
        {
            id: 'aiServices',
            cards: [
                { id: 'news-agent', title: '新闻播报', description: '智能新闻播报与内容生成', imageUrl: `${OSS_BASE_URL}/新闻播报.png`, enabled: true, sort: 1 },
                { id: 'customer-service', title: '智能客服', description: '24小时智能客服解决方案', imageUrl: `${OSS_BASE_URL}/智能客服智能体.png`, route: '/pages/customer-service/customer-service', enabled: true, sort: 2 },
                { id: 'ceo-agent', title: 'AI数智总裁', description: '智能决策分析与战略规划', imageUrl: `${OSS_BASE_URL}/ai数智总裁.png`, enabled: true, sort: 3 },
                { id: 'live-agent', title: '数智人直播', description: '虚拟数字人直播解决方案', imageUrl: `${OSS_BASE_URL}/数字人直播.png`, enabled: true, sort: 4 }
            ]
        }
    ],
    serviceButton: {
        enabled: true,
        text: '客服',
        route: '/pages/customer-service/customer-service'
    },
    footer: {
        brandName: '星瀚云链',
        brandDesc: '专注AI智能体开发',
        groups: [
            { title: '项目', items: [{ text: 'AI图片' }, { text: 'AI视频' }, { text: '智能体' }] },
            { title: '支持', items: [{ text: '联系我们' }] },
            { title: '法律', items: [{ text: '隐私政策' }, { text: '服务条款' }] }
        ],
        copyright: '© 星瀚云链数字科技（重庆）有限公司 版权所有'
    },
    share: {
        appMessageTitle: 'AI智能体 - 强大的AI视频和图片生成工具',
        timelineTitle: 'AI智能体 - 强大的AI视频和图片生成工具',
        imageUrl: `${OSS_BASE_URL}/文生图.png`
    }
};
//# sourceMappingURL=default-homepage-config.js.map