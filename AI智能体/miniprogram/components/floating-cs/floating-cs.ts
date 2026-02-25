Component({
  properties: {
    hidden: { type: Boolean, value: false }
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
      this.setData({ expanded: false })
      wx.navigateTo({
        url: '/pages/customer-service/customer-service?openChat=1'
      }).catch(() => {
        wx.redirectTo({
          url: '/pages/customer-service/customer-service?openChat=1'
        }).catch(() => {
          wx.showToast({ title: '打开客服失败', icon: 'none' })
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
