export type HomePageCard = {
  id: string
  title: string
  description: string
  imageUrl: string
  route?: string
  enabled: boolean
  sort: number
}

export type HomePageSectionId = 'imageVideoServices' | 'aiServices'

export type HomePageConfigV1 = {
  schemaVersion: '1.0.0'
  configVersion: string
  updatedAt: string
  theme: {
    primaryColor: string
    bgColor: string
    textColor: string
    textSecondary: string
    borderColor: string
    cardRadiusRpx: number
    cardPaddingRpx: number
  }
  header: {
    title: string
    subtitle: string
  }
  sections: Array<{
    id: HomePageSectionId
    cards: HomePageCard[]
  }>
  serviceButton: {
    enabled: boolean
    text: string
    route: string
  }
  footer: {
    brandName: string
    brandDesc: string
    groups: Array<{
      title: string
      items: Array<{
        text: string
        route?: string
      }>
    }>
    copyright: string
  }
  share: {
    appMessageTitle: string
    timelineTitle: string
    imageUrl: string
  }
}
