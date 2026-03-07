"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.homepageConfigSchema = exports.allowedMiniProgramRoutes = void 0;
exports.validateAndNormalizeHomepageConfig = validateAndNormalizeHomepageConfig;
const zod_1 = require("zod");
const colorRegex = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;
exports.allowedMiniProgramRoutes = [
    '/pages/index/index',
    '/pages/logs/logs',
    '/pages/login/login',
    '/pages/text-to-image/text-to-image',
    '/pages/multi-image-generate/multi-image-generate',
    '/pages/ai-model/ai-model',
    '/pages/ai-outfit/ai-outfit',
    '/pages/grid-image/grid-image',
    '/pages/text-to-video/text-to-video',
    '/pages/image-to-video/image-to-video',
    '/pages/multi-image-video/multi-image-video',
    '/pages/customer-service/customer-service'
];
const legacySectionOrder = ['imageVideoServices', 'aiServices'];
const routeSchema = zod_1.z
    .string()
    .min(1)
    .refine((value) => exports.allowedMiniProgramRoutes.includes(value), {
    message: 'route is not in app.json page allowlist'
});
const cardSchema = zod_1.z.object({
    id: zod_1.z.string().min(1).max(64),
    title: zod_1.z.string().min(1).max(50),
    description: zod_1.z.string().min(1).max(120),
    imageUrl: zod_1.z.string().url(),
    route: routeSchema.optional(),
    enabled: zod_1.z.boolean(),
    sort: zod_1.z.number().int().min(0).max(999)
});
const footerGroupSchema = zod_1.z.object({
    title: zod_1.z.string().min(1).max(20),
    items: zod_1.z.array(zod_1.z.object({
        text: zod_1.z.string().min(1).max(30),
        route: routeSchema.optional()
    })).max(8)
});
const homepageConfigBaseSchema = zod_1.z.object({
    schemaVersion: zod_1.z.literal('1.0.0'),
    configVersion: zod_1.z.string().min(1).max(64),
    updatedAt: zod_1.z.string().datetime(),
    theme: zod_1.z.object({
        primaryColor: zod_1.z.string().regex(colorRegex),
        bgColor: zod_1.z.string().regex(colorRegex),
        textColor: zod_1.z.string().regex(colorRegex),
        textSecondary: zod_1.z.string().regex(colorRegex),
        borderColor: zod_1.z.string().regex(colorRegex),
        cardRadiusRpx: zod_1.z.number().int().min(0).max(80),
        cardPaddingRpx: zod_1.z.number().int().min(0).max(80)
    }),
    header: zod_1.z.object({
        title: zod_1.z.string().min(1).max(40),
        subtitle: zod_1.z.string().min(1).max(60)
    }),
    serviceButton: zod_1.z.object({
        enabled: zod_1.z.boolean(),
        text: zod_1.z.string().min(1).max(8),
        route: routeSchema
    }),
    footer: zod_1.z.object({
        brandName: zod_1.z.string().min(1).max(30),
        brandDesc: zod_1.z.string().min(1).max(50),
        groups: zod_1.z.array(footerGroupSchema).max(4),
        copyright: zod_1.z.string().min(1).max(120)
    }),
    share: zod_1.z.object({
        appMessageTitle: zod_1.z.string().min(1).max(60),
        timelineTitle: zod_1.z.string().min(1).max(60),
        imageUrl: zod_1.z.string().url()
    })
});
const legacySectionsSchema = zod_1.z.array(zod_1.z.object({
    id: zod_1.z.enum(legacySectionOrder),
    cards: zod_1.z.array(cardSchema).max(20)
})).length(2);
exports.homepageConfigSchema = homepageConfigBaseSchema.extend({
    cards: zod_1.z.array(cardSchema).max(40)
});
const homepageConfigInputSchema = zod_1.z.union([
    exports.homepageConfigSchema,
    homepageConfigBaseSchema.extend({
        sections: legacySectionsSchema
    })
]);
function normalizeCard(card) {
    return {
        ...card,
        id: card.id.trim()
    };
}
function sortCards(cards) {
    return cards
        .map((card) => normalizeCard(card))
        .sort((left, right) => left.sort - right.sort);
}
function flattenLegacySections(config) {
    return legacySectionOrder.flatMap((sectionId) => {
        const section = config.sections.find((item) => item.id === sectionId);
        return section ? sortCards(section.cards) : [];
    });
}
function normalizeCards(config) {
    if ('cards' in config) {
        return {
            ...config,
            cards: sortCards(config.cards)
        };
    }
    const { sections, ...rest } = config;
    return {
        ...rest,
        cards: flattenLegacySections({ ...rest, sections })
    };
}
function validateAndNormalizeHomepageConfig(input) {
    const parsed = homepageConfigInputSchema.parse(input);
    return normalizeCards(parsed);
}
//# sourceMappingURL=homepage-config.schema.js.map