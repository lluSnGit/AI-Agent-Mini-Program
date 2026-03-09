function pad(value) {
  return String(value).padStart(2, '0')
}

function toTrimmed(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function toNullableTrimmed(value) {
  const trimmed = toTrimmed(value)
  return trimmed || null
}

function buildOrderNo(timestamp = Date.now()) {
  const now = new Date(timestamp)
  return `AI${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${Math.floor(Math.random() * 90 + 10)}`
}

function normalizeCustomer(customer = {}) {
  return {
    name: toNullableTrimmed(customer.name),
    phone: toNullableTrimmed(customer.phone),
    company: toNullableTrimmed(customer.company),
    wechatNo: toNullableTrimmed(customer.wechatNo)
  }
}

function validateOrderEvent(event = {}) {
  if (!toTrimmed(event.source)) {
    throw new Error('INVALID_PAYMENT_SOURCE')
  }
  if (!toTrimmed(event.productName)) {
    throw new Error('INVALID_PRODUCT_NAME')
  }
  if (!Number.isFinite(Number(event.amount)) || Number(event.amount) <= 0) {
    throw new Error('INVALID_PAYMENT_AMOUNT')
  }
}

function buildDraft(event = {}, openid = '', now = Date.now()) {
  const orderNo = buildOrderNo(now)
  const amount = Number(event.amount || 0)

  return {
    id: orderNo,
    orderNo,
    serviceOrderId: `svc_${orderNo}`,
    source: toTrimmed(event.source),
    productName: toTrimmed(event.productName),
    amount,
    amountFen: Math.round(amount * 100),
    customerOpenId: openid,
    customer: normalizeCustomer(event.customer),
    status: 'created',
    createdAt: now,
    updatedAt: now
  }
}

function buildCloudbaseWxpayPayload(draft) {
  return {
    description: draft.productName,
    amount: {
      total: draft.amountFen,
      currency: 'CNY'
    },
    out_trade_no: draft.orderNo,
    payer: {
      openid: draft.customerOpenId
    }
  }
}

module.exports = {
  buildCloudbaseWxpayPayload,
  buildDraft,
  validateOrderEvent
}
