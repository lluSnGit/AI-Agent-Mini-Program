import { getLatestServiceOrder, openServiceOrdersPage, persistPaidServiceOrder, type ServiceOrderRecord } from '../../utils/service-orders'

const OSS_BASE_URL = 'https://image-cq.oss-cn-beijing.aliyuncs.com'

type PainTabKey = 'traditional' | 'solution'

interface FeatureModule {
  icon: string
  iconClass: string
  title: string
  description: string
  tags: string[]
}

interface PainItem {
  icon: string
  iconClass: string
  title: string
  description: string
  borderClass: string
}

interface SolutionPainItem {
  icon: string
  iconClass: string
  title: string
  descriptionPrefix: string
  highlight: string
  descriptionSuffix: string
  borderClass: string
  progressClass: string
  progress: number
}

interface ScenarioItem {
  icon: string
  iconClass: string
  title: string
  description: string
}

interface ServiceStandardItem {
  icon: string
  iconClass: string
  title: string
  description: string
  formatTags?: string[]
}

const FEATURE_MODULES: FeatureModule[] = [
  {
    icon: '01',
    iconClass: 'feature-icon-orange',
    title: '\u5e02\u573a\u60c5\u62a5\u76d1\u6d4b',
    description: '\u6301\u7eed\u8ddf\u8e2a\u7ade\u54c1\u3001\u6e20\u9053\u3001\u7231\u597d\u8da3\u52bf\u548c\u5173\u952e\u8bdd\u8ba8\u8bba\u70ed\u5ea6\u3002',
    tags: ['\u7ade\u54c1\u52a8\u6001', '\u6e20\u9053\u8d8b\u52bf']
  },
  {
    icon: '02',
    iconClass: 'feature-icon-cyan',
    title: '\u7ed3\u6784\u5316\u62a5\u544a\u8f93\u51fa',
    description: '\u628a\u5206\u6790\u7ed3\u679c\u6c47\u603b\u6210\u53ef\u4ea4\u4ed8\u7684\u62a5\u544a\u7ed3\u6784\u548c\u884c\u52a8\u5efa\u8bae\u3002',
    tags: ['\u7ed3\u8bba\u6458\u8981', '\u884c\u52a8\u5efa\u8bae']
  },
  {
    icon: '03',
    iconClass: 'feature-icon-emerald',
    title: '\u98ce\u9669\u4e0e\u673a\u4f1a\u9884\u5224',
    description: '\u5e2e\u52a9\u56e2\u961f\u66f4\u65e9\u53d1\u73b0\u5e02\u573a\u673a\u4f1a\u70b9\u548c\u8fd0\u8425\u98ce\u9669\u70b9\u3002',
    tags: ['\u98ce\u9669\u63d0\u9192', '\u673a\u4f1a\u6316\u6398']
  },
  {
    icon: '04',
    iconClass: 'feature-icon-purple',
    title: '\u4eba\u5de5\u4ea4\u4ed8\u8ddf\u8fdb',
    description: '\u652f\u4ed8\u6210\u529f\u540e\u81ea\u52a8\u751f\u6210\u5185\u90e8\u5f85\u529e\uff0c\u7531\u4eba\u5de5\u8ddf\u8fdb\u4ea4\u4ed8\u4e0e\u5bf9\u63a5\u3002',
    tags: ['\u8ba2\u5355\u5f85\u529e', '\u5ba2\u670d\u5bf9\u63a5']
  }
]

const TRADITIONAL_PAINS: PainItem[] = [
  {
    icon: 'A',
    iconClass: 'pain-icon-red',
    title: '\u8c03\u7814\u5468\u671f\u957f',
    description: '\u4f20\u7edf\u8c03\u7814\u4f9d\u8d56\u4eba\u5de5\u6536\u96c6\uff0c\u8282\u594f\u6162\u4e14\u96be\u4ee5\u6301\u7eed\u3002',
    borderClass: 'pain-border-red'
  },
  {
    icon: 'B',
    iconClass: 'pain-icon-orange',
    title: '\u7ed3\u8bba\u5bb9\u6613\u5ef6\u8fdf',
    description: '\u6570\u636e\u6536\u96c6\u4e0e\u5206\u6790\u8131\u8282\uff0c\u8ba9\u51b3\u7b56\u9519\u8fc7\u6700\u597d\u65f6\u673a\u3002',
    borderClass: 'pain-border-orange'
  },
  {
    icon: 'C',
    iconClass: 'pain-icon-yellow',
    title: '\u7ec4\u7ec7\u534f\u540c\u65ad\u5c42',
    description: '\u5e02\u573a\u3001\u9500\u552e\u548c\u7ba1\u7406\u5c42\u62ff\u5230\u7684\u4fe1\u606f\u5e38\u5e38\u4e0d\u4e00\u81f4\u3002',
    borderClass: 'pain-border-yellow'
  }
]

const SOLUTION_PAINS: SolutionPainItem[] = [
  {
    icon: 'S1',
    iconClass: 'pain-icon-cyan',
    title: '\u5feb\u901f\u62c9\u8d77\u5206\u6790',
    descriptionPrefix: '\u628a\u539f\u672c\u9700\u8981',
    highlight: '15 \u5929',
    descriptionSuffix: '\u7684\u6570\u636e\u6574\u7406\u5de5\u4f5c\u538b\u7f29\u5230\u66f4\u5feb\u7684\u8282\u594f\u3002',
    borderClass: 'pain-border-cyan',
    progressClass: 'progress-cyan',
    progress: 95
  },
  {
    icon: 'S2',
    iconClass: 'pain-icon-emerald',
    title: '\u8f85\u52a9\u7ecf\u8425\u51b3\u7b56',
    descriptionPrefix: '\u4eba\u5de5\u8054\u7cfb\u4e0e\u62a5\u544a\u5efa\u8bae\u53ef\u964d\u4f4e\u5230\u539f\u6210\u672c\u7684',
    highlight: '1/5',
    descriptionSuffix: '\uff0c\u66f4\u9002\u5408\u9ad8\u9891\u5206\u6790\u573a\u666f\u3002',
    borderClass: 'pain-border-emerald',
    progressClass: 'progress-emerald',
    progress: 80
  },
  {
    icon: 'S3',
    iconClass: 'pain-icon-amber',
    title: '\u76f4\u63a5\u751f\u6210\u4ea4\u4ed8\u7269',
    descriptionPrefix: '\u5206\u6790\u7ed3\u679c\u53ef\u76f4\u63a5\u8f6c\u4e3a',
    highlight: 'PPT / Word',
    descriptionSuffix: '\u7b49\u53ef\u4ea4\u4ed8\u5f62\u5f0f\uff0c\u964d\u4f4e\u4e8c\u6b21\u52a0\u5de5\u6210\u672c\u3002',
    borderClass: 'pain-border-amber',
    progressClass: 'progress-amber',
    progress: 90
  }
]

const SCENARIOS: ScenarioItem[] = [
  { icon: '01', iconClass: 'scenario-icon-blue', title: '\u7ade\u54c1\u76d1\u6d4b', description: '\u8ddf\u8e2a\u5bf9\u624b\u4ea7\u54c1\u5347\u7ea7\u3001\u5185\u5bb9\u53d1\u5e03\u548c\u8425\u9500\u52a8\u5411\u3002' },
  { icon: '02', iconClass: 'scenario-icon-pink', title: '\u589e\u957f\u7b56\u7565', description: '\u6839\u636e\u76ee\u6807\u4eba\u7fa4\u53d8\u5316\u8c03\u6574\u6295\u653e\u548c\u5185\u5bb9\u65b9\u5411\u3002' },
  { icon: '03', iconClass: 'scenario-icon-green', title: '\u9879\u76ee\u7acb\u9879', description: '\u5728\u6295\u5165\u524d\u5148\u770b\u6e05\u5e02\u573a\u7a7a\u95f4\u548c\u6267\u884c\u98ce\u9669\u3002' },
  { icon: '04', iconClass: 'scenario-icon-amber', title: '\u5ba2\u6237\u6c9f\u901a', description: '\u7528\u7ed3\u6784\u5316\u5206\u6790\u652f\u6491\u9500\u552e\u548c\u4ea4\u4ed8\u961f\u4f0d\u5bf9\u5ba2\u6237\u6c9f\u901a\u3002' }
]

const SERVICE_STANDARDS: ServiceStandardItem[] = [
  {
    icon: '1',
    iconClass: 'standard-icon-primary',
    title: '\u4ea4\u4ed8\u65f6\u95f4\u660e\u786e',
    description: '\u652f\u4ed8\u540e 2 \u4e2a\u5de5\u4f5c\u65e5\u5185\u5f00\u59cb\u5bf9\u63a5\uff0c\u660e\u786e\u4ea4\u4ed8\u8282\u70b9\u548c\u8ddf\u8fdb\u8282\u594f\u3002'
  },
  {
    icon: '2',
    iconClass: 'standard-icon-cyan',
    title: '\u652f\u6301\u591a\u79cd\u62a5\u544a\u683c\u5f0f',
    description: '\u6839\u636e\u4f60\u7684\u6c47\u62a5\u9700\u8981\u8f93\u51fa Word / PPT / Excel \u7b49\u7ed3\u679c\u3002',
    formatTags: ['Word', 'PPT', 'Excel']
  },
  {
    icon: '3',
    iconClass: 'standard-icon-emerald',
    title: '\u4eba\u5de5\u670d\u52a1\u5bf9\u63a5',
    description: '\u652f\u4ed8\u540e\u5411\u7528\u6237\u5c55\u793a\u4eba\u5de5\u5ba2\u670d\u4e8c\u7ef4\u7801\uff0c\u53ef\u968f\u65f6\u91cd\u65b0\u67e5\u770b\u3002'
  }
]

Page({
  data: {
    featureModules: FEATURE_MODULES,
    traditionalPains: TRADITIONAL_PAINS,
    solutionPains: SOLUTION_PAINS,
    scenarios: SCENARIOS,
    serviceStandards: SERVICE_STANDARDS,
    activePainTab: 'solution' as PainTabKey,
    showOrderModal: false,
    showSuccessToast: false,
    latestServiceOrder: null as ServiceOrderRecord | null,
    orderForm: {
      name: '',
      phone: '',
      company: ''
    }
  },

  onShow() {
    this.refreshLatestServiceOrder()
  },

  refreshLatestServiceOrder() {
    this.setData({
      latestServiceOrder: getLatestServiceOrder('market-insight-agent')
    })
  },

  switchPainTab(e: WechatMiniprogram.TouchEvent) {
    const tab = e.currentTarget.dataset.tab as PainTabKey | undefined

    if (!tab) {
      return
    }

    this.setData({
      activePainTab: tab
    })
  },

  openOrderModal() {
    this.setData({
      showOrderModal: true
    })
  },

  hideOrderModal() {
    this.setData({
      showOrderModal: false
    })
  },

  handleInput(e: WechatMiniprogram.CustomEvent<{ value: string }>) {
    const field = e.currentTarget.dataset.field as 'name' | 'phone' | 'company' | undefined

    if (!field) {
      return
    }

    const updates: Record<string, string> = {}
    updates[`orderForm.${field}`] = e.detail.value
    this.setData(updates as never)
  },

  async submitOrder() {
    const { name, phone, company } = this.data.orderForm

    if (!name.trim() || !phone.trim()) {
      wx.showToast({
        title: '\u8bf7\u586b\u5199\u59d3\u540d\u548c\u624b\u673a\u53f7',
        icon: 'none'
      })
      return
    }

    try {
      const order = await persistPaidServiceOrder({
        source: 'market-insight-agent',
        productName: '\u5e02\u573a\u6d1e\u5bdf\u5206\u6790\u667a\u80fd\u4f53\u672c\u5730\u5b89\u88c5\u90e8\u7f72\u7248',
        amount: 1588,
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          company: company.trim()
        }
      })

      this.setData({
        showOrderModal: false,
        showSuccessToast: false,
        latestServiceOrder: order,
        orderForm: {
          name: '',
          phone: '',
          company: ''
        }
      })

      openServiceOrdersPage(order.id, true)
    } catch (error) {
      console.error('Failed to create market insight service order.', error)
      const message = String((error as { message?: string } | undefined)?.message || '')
      wx.showToast({
        title: message === 'PAYMENT_CANCELLED' ? '\u5df2\u53d6\u6d88\u652f\u4ed8' : '\u652f\u4ed8\u6216\u5efa\u5355\u5931\u8d25',
        icon: 'none'
      })
    }
  },

  preventTap() {
    return
  },

  preventTouchMove() {
    return false
  },

  onUnload() {
    return
  },

  onShareAppMessage() {
    return {
      title: '\u5e02\u573a\u6d1e\u5bdf\u5206\u6790\u667a\u80fd\u4f53',
      path: '/pages/market-insight-agent/market-insight-agent',
      imageUrl: `${OSS_BASE_URL}/market-insight-agent.jpg`
    }
  },

  onShareTimeline() {
    return {
      title: '\u5e02\u573a\u6d1e\u5bdf\u5206\u6790\u667a\u80fd\u4f53',
      query: '',
      imageUrl: `${OSS_BASE_URL}/market-insight-agent.jpg`
    }
  }
})
