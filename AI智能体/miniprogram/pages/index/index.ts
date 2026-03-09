import { loadLocalHomepagePageData } from '../../utils/homepage-page-data'

function getHomepagePageData() {
  return loadLocalHomepagePageData()
}

Page({
  data: {
    ...getHomepagePageData()
  },

  onLoad() {
    this.silentLogin()
    this.refreshHomepagePageData()
  },

  onShow() {
    const app = getApp<IAppOption>()
    app.checkLoginStatus()
    this.refreshHomepagePageData()
  },

  refreshHomepagePageData() {
    this.setData({
      ...getHomepagePageData()
    })
  },

  silentLogin() {
    wx.login({
      success: (res) => {
        if (res.code) {
          console.log('登录code:', res.code)
          // 发送 res.code 到后台换取 openId, sessionKey, unionId
        }
      }
    })
  },

  onServiceTap(e: WechatMiniprogram.TouchEvent) {
    const item = e.currentTarget.dataset.item
    if (item && item.route) {
      wx.navigateTo({
        url: item.route,
        fail: (error) => {
          console.error('navigateTo failed', item.route, error)
          wx.showToast({ title: '页面暂不可用', icon: 'none' })
        }
      })
    } else {
      wx.showToast({ title: '功能开发中', icon: 'none' })
    }
  },

  onServiceBtnTap() {
    const route = this.data.serviceButton?.route
    if (!route) {
      wx.showToast({ title: '功能开发中', icon: 'none' })
      return
    }

    wx.navigateTo({ url: route })
  },

  onShareAppMessage(_options: WechatMiniprogram.Page.IShareAppMessageOption) {
    const share = this.data.share || {}
    return {
      title: share.appMessageTitle || 'AI智能体 - 强大的AI视频和图片生成工具',
      path: '/pages/index/index',
      imageUrl: share.imageUrl || ''
    }
  },

  onShareTimeline() {
    const share = this.data.share || {}
    return {
      title: share.timelineTitle || share.appMessageTitle || 'AI智能体 - 强大的AI视频和图片生成工具',
      query: '',
      imageUrl: share.imageUrl || ''
    }
  }
})
