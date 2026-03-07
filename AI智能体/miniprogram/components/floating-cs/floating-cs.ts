Component({
  properties: {
    hidden: { type: Boolean, value: false },
    serviceButton: {
      type: Object,
      value: {
        enabled: true,
        text: "智能客服",
        route: "/pages/customer-service/customer-service?openChat=1"
      }
    }
  },
  data: {
    expanded: false,
    showQR: false
  },
  methods: {
    toggleSidebar() {
      this.setData({ expanded: !this.data.expanded })
    },
    onAiService() {
      const route =
        this.properties.serviceButton?.route || "/pages/customer-service/customer-service?openChat=1"

      this.setData({ expanded: false })
      wx.navigateTo({
        url: route
      }).catch(() => {
        wx.redirectTo({
          url: route
        }).catch(() => {
          wx.showToast({ title: "打开客服失败", icon: "none" })
        })
      })
    },
    onShowQR() {
      this.setData({ expanded: false, showQR: true })
    },
    closeQR() {
      this.setData({ showQR: false })
    }
  }
})
