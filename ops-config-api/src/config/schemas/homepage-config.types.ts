export type HomePageCard = {
  id: string
  title: string
  description: string
  imageUrl: string
  route?: string
  enabled: boolean
  sort: number
}

export type LegacyHomePageSectionId = 'imageVideoServices' | 'aiServices'

export type HomePageTheme = {
  primaryColor: string
  bgColor: string
  textColor: string
  textSecondary: string
  borderColor: string
  cardRadiusRpx: number
  cardPaddingRpx: number
}

export type HomePageFooterGroup = {
  title: string
  items: Array<{
    text: string
    route?: string
  }>
}

export type HomePageFooter = {
  brandName: string
  brandDesc: string
  groups: HomePageFooterGroup[]
  copyright: string
}

export type HomePageShare = {
  appMessageTitle: string
  timelineTitle: string
  imageUrl: string
}

export type HomePageConfigV1 = {
  schemaVersion: '1.0.0'
  configVersion: string
  updatedAt: string
  theme: HomePageTheme
  header: {
    title: string
    subtitle: string
  }
  cards: HomePageCard[]
  serviceButton: {
    enabled: boolean
    text: string
    route: string
  }
  footer: HomePageFooter
  share: HomePageShare
}

export type LegacyHomePageConfigV1 = Omit<HomePageConfigV1, 'cards'> & {
  sections: Array<{
    id: LegacyHomePageSectionId
    cards: HomePageCard[]
  }>
}
