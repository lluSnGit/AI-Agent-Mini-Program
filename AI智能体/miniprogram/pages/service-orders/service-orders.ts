import {
  formatServiceAmount,
  formatServiceTime,
  getServiceOrderById,
  getServiceOrderStatusText,
  hydrateServiceOrdersFromCloud,
  listServiceOrders,
  markServiceOrderQrOpened,
  type ServiceOrderRecord
} from '../../utils/service-orders'

interface ServiceOrderView {
  id: string
  orderNo: string
  productName: string
  amountLabel: string
  paidAtLabel: string
  statusLabel: string
  todoTitle: string
  todoSummary: string
  customerSummary: string
}

let pendingOrderId: string | null = null
let shouldAutoOpenQr = false

function toOrderView(order: ServiceOrderRecord): ServiceOrderView {
  const customerParts = [order.customer.name, order.customer.phone, order.customer.company].filter(Boolean)
  const todoSummary =
    order.cloudSyncStatus === 'synced'
      ? '\u5185\u90e8\u5f85\u529e\u5df2\u751f\u6210\uff0c\u5de5\u4f5c\u4eba\u5458\u4f1a\u6839\u636e\u8ba2\u5355\u5185\u5bb9\u7ee7\u7eed\u8ddf\u8fdb\u3002'
      : '\u8ba2\u5355\u5df2\u672c\u5730\u8bb0\u5f55\uff0c\u5f85\u540c\u6b65\u5230\u4e91\u7aef\u5904\u7406\u961f\u5217\u3002'

  return {
    id: order.id,
    orderNo: order.orderNo,
    productName: order.productName,
    amountLabel: formatServiceAmount(order.amount),
    paidAtLabel: formatServiceTime(order.paidAt),
    statusLabel: getServiceOrderStatusText(order),
    todoTitle: order.todo.title,
    todoSummary,
    customerSummary:
      customerParts.length > 0
        ? `\u5ba2\u6237\u4fe1\u606f\uff1a${customerParts.join(' / ')}`
        : '\u5ba2\u6237\u4fe1\u606f\u5c06\u5728\u4eba\u5de5\u6c9f\u901a\u65f6\u8865\u5145'
  }
}

Page({
  data: {
    orders: [] as ServiceOrderView[],
    activeOrder: null as ServiceOrderView | null,
    showQrModal: false
  },

  onLoad(options?: Record<string, string | undefined>) {
    pendingOrderId = options?.orderId || null
    shouldAutoOpenQr = options?.openQr === '1'
  },

  async onShow() {
    await this.refreshOrders()

    if (shouldAutoOpenQr) {
      this.openOrderQrById(pendingOrderId || this.data.orders[0]?.id || '')
      shouldAutoOpenQr = false
    }
  },

  async refreshOrders() {
    const orders = await hydrateServiceOrdersFromCloud()

    this.setData({
      orders: orders.map(toOrderView)
    })
  },

  openQr(e: WechatMiniprogram.TouchEvent) {
    const orderId = e.currentTarget.dataset.orderId as string | undefined
    this.openOrderQrById(orderId || '')
  },

  openOrderQrById(orderId: string) {
    if (!orderId) {
      return
    }

    const order = markServiceOrderQrOpened(orderId) || getServiceOrderById(orderId)

    if (!order) {
      wx.showToast({
        title: '\u670d\u52a1\u5355\u4e0d\u5b58\u5728',
        icon: 'none'
      })
      return
    }

    this.setData({
      showQrModal: true,
      activeOrder: toOrderView(order)
    })

    this.setData({
      orders: listServiceOrders().map(toOrderView)
    })
  },

  closeQr() {
    this.setData({
      showQrModal: false
    })
  },

  copyOrderNo(e: WechatMiniprogram.TouchEvent) {
    const orderNo =
      (e.currentTarget.dataset.orderNo as string | undefined) ||
      this.data.activeOrder?.orderNo ||
      ''

    if (!orderNo) {
      return
    }

    wx.setClipboardData({
      data: orderNo
    })
  },

  preventTap() {
    return
  },

  preventTouchMove() {
    return false
  }
})
