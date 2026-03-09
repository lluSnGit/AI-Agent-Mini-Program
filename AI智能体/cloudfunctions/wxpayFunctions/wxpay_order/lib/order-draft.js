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

function buildUnifiedOrderParams(draft, options = {}) {
  const params = {
    body: draft.productName,
    outTradeNo: draft.orderNo,
    spbillCreateIp: options.spbillCreateIp || '127.0.0.1',
    totalFee: draft.amountFen,
    envId: options.envId,
    functionName: options.functionName || 'serviceOrders'
  }

  if (options.subMchId) {
    params.subMchId = options.subMchId
  }

  return params
}

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function normalizePaymentOption(value) {
  if (!isPlainObject(value)) {
    return null
  }

  const timeStamp = toTrimmed(value.timeStamp || value.timestamp || value.time_stamp)
  const nonceStr = toTrimmed(value.nonceStr || value.noncestr || value.nonce_str)
  const packageValue = toTrimmed(
    value.package || value.packageVal || value.packageValue || value.package_value || value.packageStr
  )
  const paySign = toTrimmed(value.paySign || value.paysign || value.pay_sign)
  const signType = toTrimmed(value.signType || value.sign_type)

  if (!timeStamp || !nonceStr || !packageValue || !paySign) {
    return null
  }

  return {
    timeStamp,
    nonceStr,
    package: packageValue,
    paySign,
    ...(signType ? { signType } : {})
  }
}

function extractPaymentOption(payload) {
  const queue = [payload]
  const visited = new Set()

  while (queue.length > 0) {
    const current = queue.shift()
    if (!isPlainObject(current) || visited.has(current)) {
      continue
    }

    visited.add(current)

    const normalized = normalizePaymentOption(current)
    if (normalized) {
      return normalized
    }

    if (isPlainObject(current.payment)) {
      queue.push(current.payment)
    }
    if (isPlainObject(current.result)) {
      queue.push(current.result)
    }
    if (isPlainObject(current.data)) {
      queue.push(current.data)
    }
    if (isPlainObject(current.res)) {
      queue.push(current.res)
    }
  }

  return null
}

function summarizeUnifiedOrderResult(payload) {
  if (!isPlainObject(payload)) {
    return {
      type: typeof payload,
      value: payload ?? null
    }
  }

  const summary = {
    keys: Object.keys(payload).sort(),
    errCode: payload.errCode ?? null,
    errMsg: payload.errMsg ?? null,
    code: payload.code ?? null,
    message: payload.message ?? null,
    returnCode: payload.returnCode ?? null,
    returnMsg: payload.returnMsg ?? null
  }

  if (isPlainObject(payload.payment)) {
    summary.paymentKeys = Object.keys(payload.payment).sort()
  }
  if (isPlainObject(payload.result)) {
    summary.resultKeys = Object.keys(payload.result).sort()
  }
  if (isPlainObject(payload.data)) {
    summary.dataKeys = Object.keys(payload.data).sort()
  }
  if (isPlainObject(payload.res)) {
    summary.resKeys = Object.keys(payload.res).sort()
  }

  return summary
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
  buildUnifiedOrderParams,
  extractPaymentOption,
  summarizeUnifiedOrderResult,
  buildCloudbaseWxpayPayload,
  buildDraft,
  validateOrderEvent
}
