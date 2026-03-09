import { hasServiceOrders, openServiceOrdersPage } from '../../utils/service-orders'

Component({
  properties: {
    hidden: { type: Boolean, value: false },
    serviceButton: {
      type: Object,
      value: {
        enabled: true,
        text: '\u667a\u80fd\u5ba2\u670d',
        route: '/pages/customer-service/customer-service?openChat=1'
      }
    }
  },
  data: {
    expanded: false,
    showQR: false,
    hasServiceOrders: false
  },
  lifetimes: {
    attached() {
      this.refreshServiceOrders()
    }
  },
  pageLifetimes: {
    show() {
      this.refreshServiceOrders()
    }
  },
  methods: {
    refreshServiceOrders() {
      this.setData({
        hasServiceOrders: hasServiceOrders()
      })
    },
    toggleSidebar() {
      this.setData({ expanded: !this.data.expanded })
    },
    onAiService() {
      const route =
        this.properties.serviceButton?.route || '/pages/customer-service/customer-service?openChat=1'

      this.setData({ expanded: false })
      wx.navigateTo({
        url: route
      }).catch(() => {
        wx.redirectTo({
          url: route
        }).catch(() => {
          wx.showToast({ title: '\u6253\u5f00\u5ba2\u670d\u9875\u5931\u8d25', icon: 'none' })
        })
      })
    },
    onShowQR() {
      this.setData({ expanded: false, showQR: true })
    },
    onServiceOrders() {
      this.setData({ expanded: false })
      openServiceOrdersPage()
    },
    closeQR() {
      this.setData({ showQR: false })
    }
  }
})
