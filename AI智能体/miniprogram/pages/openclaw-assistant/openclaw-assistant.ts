import { getLatestServiceOrder, openServiceOrdersPage, persistPaidServiceOrder, type ServiceOrderRecord } from '../../utils/service-orders'

type PaymentMethodKey = 'wechat' | 'alipay'
type PlanKey = 'basic' | 'pro'

interface PlanItem {
  key: PlanKey
  iconUrl: string
  badge: string
  title: string
  price: number
  features: string[]
  recommended?: boolean
}

interface PainItem {
  key: string
  problemIcon: string
  solutionIcon: string
  problem: string
  solution: string
}

interface SolutionItem {
  key: string
  icon: string
  title: string
  tag: string
  description: string
  emphasis: string
}

interface PaymentMethodItem {
  key: PaymentMethodKey
  icon: string
  label: string
  tip: string
}

const PLANS: PlanItem[] = [
  {
    key: 'basic',
    iconUrl: '/images/openclaw-cloud.svg',
    badge: '\u4e91\u7aef\u8f7b\u91cf\u7248',
    title: 'OpenClaw \u4e91\u7aef\u8f7b\u91cf\u7248',
    price: 99,
    features: ['\u5feb\u901f\u4e0a\u624b', '\u9002\u5408\u4e2a\u4eba\u4f7f\u7528', '\u652f\u6301\u57fa\u7840\u667a\u80fd\u52a9\u624b\u573a\u666f']
  },
  {
    key: 'pro',
    iconUrl: '/images/openclaw-desktop.svg',
    badge: '\u672c\u5730\u4e13\u4e1a\u7248',
    title: 'OpenClaw \u672c\u5730\u4e13\u4e1a\u7248',
    price: 299,
    features: ['\u672c\u5730\u90e8\u7f72', '\u66f4\u5f3a\u7684\u81ea\u5b9a\u4e49\u80fd\u529b', '\u9002\u5408\u56e2\u961f\u4e0e\u4e1a\u52a1\u6d41\u7a0b'],
    recommended: true
  }
]

const PAIN_POINTS: PainItem[] = [
  {
    key: 'security',
    problemIcon: 'P1',
    solutionIcon: 'S1',
    problem: '\u4f20\u7edf AI \u5de5\u5177\u6570\u636e\u5916\u6d41\u98ce\u9669\u9ad8',
    solution: '\u652f\u6301\u672c\u5730\u90e8\u7f72\u4e0e\u72ec\u7acb\u4f7f\u7528\uff0c\u4fdd\u62a4\u4f01\u4e1a\u8d44\u6599\u5b89\u5168\u3002'
  },
  {
    key: 'cost',
    problemIcon: 'P2',
    solutionIcon: 'S2',
    problem: '\u5de5\u4f5c\u6d41\u7a0b\u96f6\u6563\uff0c\u4eba\u5de5\u5904\u7406\u6210\u672c\u9ad8',
    solution: '\u7528\u667a\u80fd\u52a9\u624b\u7edf\u4e00\u6536\u655b\u4efb\u52a1\uff0c\u964d\u4f4e\u91cd\u590d\u529f\u8017\u3002'
  },
  {
    key: 'network',
    problemIcon: 'P3',
    solutionIcon: 'S3',
    problem: '\u7cfb\u7edf\u4e4b\u95f4\u534f\u540c\u5dee\uff0c\u56e2\u961f\u96be\u4ee5\u9ad8\u6548\u5171\u4eab',
    solution: '\u63d0\u4f9b\u6e05\u6670\u7684\u5de5\u4f5c\u5165\u53e3\uff0c\u8ba9 AI \u534f\u4f5c\u66f4\u7a33\u5b9a\u3002'
  },
  {
    key: 'customize',
    problemIcon: 'P4',
    solutionIcon: 'S4',
    problem: '\u901a\u7528\u578b\u5de5\u5177\u96be\u4ee5\u9002\u914d\u5177\u4f53\u4e1a\u52a1',
    solution: '\u91cd\u70b9\u652f\u6301\u672c\u5730\u5316\u6539\u9020\uff0c\u53ef\u4ee5\u6309\u573a\u666f\u5b9a\u5236\u3002'
  }
]

const SOLUTIONS: SolutionItem[] = [
  {
    key: 'intel',
    icon: '01',
    title: '\u77e5\u8bc6\u95ee\u7b54\u4e2d\u5fc3',
    tag: '\u5185\u5bb9\u7ba1\u7406',
    description: '\u628a\u5e38\u89c1\u95ee\u9898\u3001\u4f01\u4e1a\u8d44\u6599\u548c SOP \u6c89\u6dc0\u4e3a\u53ef\u8c03\u7528\u7684\u95ee\u7b54\u80fd\u529b\u3002',
    emphasis: '\u964d\u4f4e\u91cd\u590d\u7b54\u590d\u548c\u57f9\u8bad\u6210\u672c'
  },
  {
    key: 'sales',
    icon: '02',
    title: '\u9500\u552e\u8ddf\u8fdb\u52a9\u624b',
    tag: '\u9500\u552e\u589e\u6548',
    description: '\u5e2e\u52a9\u56e2\u961f\u5feb\u901f\u751f\u6210\u6c9f\u901a\u8bdd\u672f\u3001\u9700\u6c42\u603b\u7ed3\u548c\u8fdb\u5ea6\u63a8\u8fdb\u5efa\u8bae\u3002',
    emphasis: '\u8ba9\u4eba\u5de5\u8ddf\u8fdb\u66f4\u805a\u7126\u4e8e\u6210\u4ea4'
  },
  {
    key: 'automation',
    icon: '03',
    title: '\u6d41\u7a0b\u6267\u884c\u52a9\u624b',
    tag: '\u81ea\u52a8\u534f\u4f5c',
    description: '\u652f\u6301\u628a\u4e00\u4e9b\u6807\u51c6\u5316\u4efb\u52a1\u62c6\u6210\u6d41\u7a0b\uff0c\u7531 AI \u534f\u52a9\u6267\u884c\u3002',
    emphasis: '\u8ba9 AI \u53d8\u6210\u53ef\u843d\u5730\u7684\u4e1a\u52a1\u52a9\u624b'
  }
]

const PAYMENT_METHODS: PaymentMethodItem[] = [
  {
    key: 'wechat',
    icon: 'WX',
    label: '\u5fae\u4fe1\u652f\u4ed8',
    tip: '\u63a8\u8350\u4f7f\u7528'
  },
  {
    key: 'alipay',
    icon: 'ZFB',
    label: '\u652f\u4ed8\u5b9d',
    tip: '\u6682\u4e0d\u652f\u6301'
  }
]

function getPlan(planKey: PlanKey): PlanItem {
  return PLANS.find((item) => item.key === planKey) || PLANS[1]
}

function getPaymentState(method: PaymentMethodKey) {
  return {
    selectedPaymentMethod: method,
    selectedPaymentLabel: method === 'wechat' ? '\u5fae\u4fe1' : '\u652f\u4ed8\u5b9d',
    selectedPaymentIcon: method === 'wechat' ? 'WX' : 'ZFB',
    selectedPaymentTheme: method
  }
}

Page({
  data: {
    plans: PLANS,
    painPoints: PAIN_POINTS,
    solutions: SOLUTIONS,
    paymentMethods: PAYMENT_METHODS,
    selectedPlanKey: 'pro' as PlanKey,
    selectedPlanName: getPlan('pro').title,
    selectedPlanPrice: getPlan('pro').price,
    latestServiceOrder: null as ServiceOrderRecord | null,
    ...getPaymentState('wechat'),
    showPaymentModal: false,
    showQrModal: false
  },

  onShow() {
    this.refreshLatestServiceOrder()
  },

  refreshLatestServiceOrder() {
    this.setData({
      latestServiceOrder: getLatestServiceOrder('openclaw-assistant')
    })
  },

  openPayment(e: WechatMiniprogram.TouchEvent) {
    const planKey = (e.currentTarget.dataset.planKey as PlanKey | undefined) || 'pro'
    const plan = getPlan(planKey)

    this.setData({
      selectedPlanKey: plan.key,
      selectedPlanName: plan.title,
      selectedPlanPrice: plan.price,
      showPaymentModal: true,
      showQrModal: false,
      ...getPaymentState('wechat')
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

    this.setData({
      ...getPaymentState(method)
    })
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
        source: 'openclaw-assistant',
        productName: this.data.selectedPlanName,
        amount: this.data.selectedPlanPrice
      })

      this.setData({
        showPaymentModal: false,
        showQrModal: false,
        latestServiceOrder: order
      })

      openServiceOrdersPage(order.id, true)
    } catch (error) {
      console.error('Failed to create OpenClaw service order.', error)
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

  preventTap() {
    return
  },

  preventTouchMove() {
    return false
  },

  onShareAppMessage() {
    return {
      title: 'OpenClaw \u667a\u80fd\u52a9\u624b',
      path: '/pages/openclaw-assistant/openclaw-assistant'
    }
  },

  onShareTimeline() {
    return {
      title: 'OpenClaw \u667a\u80fd\u52a9\u624b',
      query: ''
    }
  }
})
