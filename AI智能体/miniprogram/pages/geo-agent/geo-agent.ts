import { getLatestServiceOrder, openServiceOrdersPage, persistPaidServiceOrder, type ServiceOrderRecord } from '../../utils/service-orders'

const OSS_BASE_URL = 'https://image-cq.oss-cn-beijing.aliyuncs.com'

type PaymentMethodKey = 'wechat' | 'alipay'

interface CompareCardItem {
  key: string
  title: string
  cardClass: string
  items: Array<{
    icon: string
    text: string
    textClass: string
    iconClass: string
  }>
}

interface SolutionItem {
  icon: string
  title: string
  description: string
}

interface FeatureItem {
  icon: string
  title: string
  description: string
}

interface PaymentMethodItem {
  key: PaymentMethodKey
  icon: string
  label: string
  tip: string
  iconClass: string
}

const COMPARE_CARDS: CompareCardItem[] = [
  {
    key: 'seo',
    title: '\u4f20\u7edf SEO',
    cardClass: 'old',
    items: [
      { icon: '1', text: '\u4e3b\u8981\u4f9d\u8d56\u641c\u7d22\u7ed3\u679c\u6392\u540d', textClass: 'muted-text', iconClass: 'muted-icon' },
      { icon: '2', text: '\u751f\u6548\u5468\u671f\u957f\uff0c\u4f18\u5316\u6210\u672c\u9ad8', textClass: 'muted-text', iconClass: 'muted-icon' },
      { icon: '3', text: '\u5bf9 AI \u5bf9\u8bdd\u63a8\u8350\u573a\u666f\u8986\u76d6\u4e0d\u8db3', textClass: 'muted-text', iconClass: 'muted-icon' }
    ]
  },
  {
    key: 'geo',
    title: 'GEO \u667a\u80fd\u4f53',
    cardClass: 'new',
    items: [
      { icon: 'AI', text: '\u9762\u5411 AI \u95ee\u7b54\u4e0e\u63a8\u8350\u5165\u53e3', textClass: 'primary-text', iconClass: 'primary-icon' },
      { icon: '24', text: '\u6301\u7eed\u79ef\u7d2f\u54c1\u724c\u4e0e\u77e5\u8bc6\u8d44\u4ea7', textClass: 'primary-text', iconClass: 'primary-icon' },
      { icon: '+', text: '\u628a\u4f01\u4e1a\u8d44\u6599\u53d8\u6210 AI \u4f1a\u4e3b\u52a8\u63a8\u8350\u7684\u5185\u5bb9', textClass: 'primary-text', iconClass: 'primary-icon' }
    ]
  }
]

const SOLUTIONS: SolutionItem[] = [
  {
    icon: 'A',
    title: '\u54c1\u724c\u8d44\u6599\u7ed3\u6784\u5316',
    description: '\u628a\u4f01\u4e1a\u4ecb\u7ecd\u3001\u670d\u52a1\u80fd\u529b\u3001\u6210\u529f\u6848\u4f8b\u7b49\u5185\u5bb9\u6574\u7406\u6210 AI \u6613\u4e8e\u7406\u89e3\u7684\u5f62\u5f0f\u3002'
  },
  {
    icon: 'B',
    title: '\u63a8\u8350\u95ee\u9898\u5e93\u642d\u5efa',
    description: '\u56f4\u7ed5\u5ba2\u6237\u771f\u5b9e\u4f1a\u63d0\u7684\u95ee\u9898\uff0c\u8bbe\u8ba1\u8ba9 AI \u66f4\u613f\u610f\u63d0\u5230\u4f60\u7684\u5185\u5bb9\u7b54\u6848\u3002'
  },
  {
    icon: 'C',
    title: '\u957f\u671f\u5185\u5bb9\u8fed\u4ee3',
    description: '\u968f\u7740\u4ea7\u54c1\u3001\u6848\u4f8b\u548c\u5ba2\u6237\u573a\u666f\u66f4\u65b0\uff0c\u6301\u7eed\u589e\u5f3a AI \u5bf9\u4f60\u7684\u4f01\u4e1a\u8ba4\u77e5\u3002'
  }
]

const FEATURES: FeatureItem[] = [
  { icon: '01', title: '\u54c1\u724c\u77e5\u8bc6\u5efa\u6a21', description: '\u5efa\u7acb\u53ef\u88ab AI \u7406\u89e3\u7684\u4f01\u4e1a\u77e5\u8bc6\u7ed3\u6784\u3002' },
  { icon: '02', title: '\u884c\u4e1a\u95ee\u9898\u62c6\u89e3', description: '\u627e\u51fa\u5bf9\u8bdd\u5f0f\u641c\u7d22\u91cc\u6700\u5e38\u89c1\u7684\u95ee\u9898\u573a\u666f\u3002' },
  { icon: '03', title: '\u5185\u5bb9\u4ea4\u4ed8\u8bbe\u8ba1', description: '\u8f93\u51fa\u53ef\u76f4\u63a5\u7528\u4e8e\u54c1\u724c\u5c55\u793a\u548c\u63a8\u8350\u7684\u5185\u5bb9\u8d44\u4ea7\u3002' },
  { icon: '04', title: '\u4eba\u5de5\u8ddf\u8fdb\u670d\u52a1', description: '\u652f\u4ed8\u540e\u81ea\u52a8\u751f\u6210\u670d\u52a1\u5355\uff0c\u7531\u5185\u90e8\u4eba\u5458\u8ddf\u8fdb\u4ea4\u4ed8\u3002' }
]

const PAYMENT_METHODS: PaymentMethodItem[] = [
  {
    key: 'wechat',
    icon: 'WX',
    label: '\u5fae\u4fe1\u652f\u4ed8',
    tip: '\u63a8\u8350\u4f7f\u7528',
    iconClass: 'wechat-icon-bg'
  },
  {
    key: 'alipay',
    icon: 'ZFB',
    label: '\u652f\u4ed8\u5b9d',
    tip: '\u6682\u4e0d\u652f\u6301',
    iconClass: 'alipay-icon-bg'
  }
]

function buildSelectedPaymentState(method: PaymentMethodKey) {
  return {
    selectedPaymentMethod: method,
    selectedPaymentLabel: method === 'wechat' ? '\u5fae\u4fe1' : '\u652f\u4ed8\u5b9d',
    selectedPaymentIcon: method === 'wechat' ? 'WX' : 'ZFB',
    selectedPaymentTheme: method === 'wechat' ? 'wechat' : 'alipay'
  }
}

Page({
  data: {
    compareCards: COMPARE_CARDS,
    solutions: SOLUTIONS,
    features: FEATURES,
    paymentMethods: PAYMENT_METHODS,
    servicePhone: '400-123-4567',
    price: 399,
    latestServiceOrder: null as ServiceOrderRecord | null,
    ...buildSelectedPaymentState('wechat'),
    showPaymentModal: false,
    showQrModal: false
  },

  onShow() {
    this.refreshLatestServiceOrder()
  },

  refreshLatestServiceOrder() {
    this.setData({
      latestServiceOrder: getLatestServiceOrder('geo-agent')
    })
  },

  openPayment() {
    this.setData({
      showPaymentModal: true,
      showQrModal: false,
      ...buildSelectedPaymentState('wechat')
    })
  },

  closePayment() {
    this.setData({
      showPaymentModal: false
    })
  },

  selectPaymentMethod(e: WechatMiniprogram.TouchEvent) {
    const method = e.currentTarget.dataset.method as PaymentMethodKey | undefined

    if (!method) {
      return
    }

    this.setData(buildSelectedPaymentState(method))
  },

  async confirmPay() {
    if (this.data.selectedPaymentMethod !== 'wechat') {
      wx.showToast({
        title: '\u8bf7\u4f7f\u7528\u5fae\u4fe1\u652f\u4ed8',
        icon: 'none'
      })
      return
    }

    try {
      const order = await persistPaidServiceOrder({
        source: 'geo-agent',
        productName: 'GEO\u667a\u80fd\u4f53\u670d\u52a1',
        amount: this.data.price
      })

      this.setData({
        showPaymentModal: false,
        showQrModal: false,
        latestServiceOrder: order
      })

      openServiceOrdersPage(order.id, true)
    } catch (error) {
      console.error('Failed to create GEO service order.', error)
      const message = String((error as { message?: string } | undefined)?.message || '')
      wx.showToast({
        title: message === 'PAYMENT_CANCELLED' ? '\u5df2\u53d6\u6d88\u652f\u4ed8' : '\u652f\u4ed8\u6216\u5efa\u5355\u5931\u8d25',
        icon: 'none'
      })
    }
  },

  closeQr() {
    this.setData({
      showQrModal: false
    })
  },

  makeCall() {
    const phone = this.data.servicePhone

    if (!phone || phone.includes('X')) {
      wx.showToast({
        title: '\u5ba2\u670d\u7535\u8bdd\u672a\u914d\u7f6e',
        icon: 'none'
      })
      return
    }

    wx.makePhoneCall({
      phoneNumber: phone
    })
  },

  preventTap() {
    return
  },

  preventTouchMove() {
    return false
  },

  onShareAppMessage() {
    return {
      title: 'GEO\u667a\u80fd\u4f53',
      path: '/pages/geo-agent/geo-agent',
      imageUrl: `${OSS_BASE_URL}/GEO%E6%99%BA%E8%83%BD%E4%BD%93.jpeg`
    }
  },

  onShareTimeline() {
    return {
      title: 'GEO\u667a\u80fd\u4f53',
      query: '',
      imageUrl: `${OSS_BASE_URL}/GEO%E6%99%BA%E8%83%BD%E4%BD%93.jpeg`
    }
  }
})
