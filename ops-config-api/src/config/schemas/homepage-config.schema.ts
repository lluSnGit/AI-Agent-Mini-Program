import { z } from 'zod'
import { HomePageCard, HomePageConfigV1, LegacyHomePageConfigV1 } from './homepage-config.types'

const colorRegex = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/

export const allowedMiniProgramRoutes = [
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
] as const

const legacySectionOrder = ['imageVideoServices', 'aiServices'] as const

const routeSchema = z
  .string()
  .min(1)
  .refine((value) => allowedMiniProgramRoutes.includes(value as (typeof allowedMiniProgramRoutes)[number]), {
    message: 'route is not in app.json page allowlist'
  })

const cardSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(50),
  description: z.string().min(1).max(120),
  imageUrl: z.string().url(),
  route: routeSchema.optional(),
  enabled: z.boolean(),
  sort: z.number().int().min(0).max(999)
})

const footerGroupSchema = z.object({
  title: z.string().min(1).max(20),
  items: z.array(
    z.object({
      text: z.string().min(1).max(30),
      route: routeSchema.optional()
    })
  ).max(8)
})

const homepageConfigBaseSchema = z.object({
  schemaVersion: z.literal('1.0.0'),
  configVersion: z.string().min(1).max(64),
  updatedAt: z.string().datetime(),
  theme: z.object({
    primaryColor: z.string().regex(colorRegex),
    bgColor: z.string().regex(colorRegex),
    textColor: z.string().regex(colorRegex),
    textSecondary: z.string().regex(colorRegex),
    borderColor: z.string().regex(colorRegex),
    cardRadiusRpx: z.number().int().min(0).max(80),
    cardPaddingRpx: z.number().int().min(0).max(80)
  }),
  header: z.object({
    title: z.string().min(1).max(40),
    subtitle: z.string().min(1).max(60)
  }),
  serviceButton: z.object({
    enabled: z.boolean(),
    text: z.string().min(1).max(8),
    route: routeSchema
  }),
  footer: z.object({
    brandName: z.string().min(1).max(30),
    brandDesc: z.string().min(1).max(50),
    groups: z.array(footerGroupSchema).max(4),
    copyright: z.string().min(1).max(120)
  }),
  share: z.object({
    appMessageTitle: z.string().min(1).max(60),
    timelineTitle: z.string().min(1).max(60),
    imageUrl: z.string().url()
  })
})

const legacySectionsSchema = z.array(
  z.object({
    id: z.enum(legacySectionOrder),
    cards: z.array(cardSchema).max(20)
  })
).length(2)

export const homepageConfigSchema = homepageConfigBaseSchema.extend({
  cards: z.array(cardSchema).max(40)
})

const homepageConfigInputSchema = z.union([
  homepageConfigSchema,
  homepageConfigBaseSchema.extend({
    sections: legacySectionsSchema
  })
])

function normalizeCard(card: HomePageCard): HomePageCard {
  return {
    ...card,
    id: card.id.trim()
  }
}

function sortCards(cards: HomePageCard[]): HomePageCard[] {
  return cards
    .map((card) => normalizeCard(card))
    .sort((left, right) => left.sort - right.sort)
}

function flattenLegacySections(config: LegacyHomePageConfigV1): HomePageCard[] {
  return legacySectionOrder.flatMap((sectionId) => {
    const section = config.sections.find((item) => item.id === sectionId)
    return section ? sortCards(section.cards) : []
  })
}

function normalizeCards(config: HomePageConfigV1 | LegacyHomePageConfigV1): HomePageConfigV1 {
  if ('cards' in config) {
    return {
      ...config,
      cards: sortCards(config.cards)
    }
  }

  const { sections, ...rest } = config
  return {
    ...rest,
    cards: flattenLegacySections({ ...rest, sections })
  }
}

export function validateAndNormalizeHomepageConfig(input: unknown): HomePageConfigV1 {
  const parsed = homepageConfigInputSchema.parse(input)
  return normalizeCards(parsed)
}
