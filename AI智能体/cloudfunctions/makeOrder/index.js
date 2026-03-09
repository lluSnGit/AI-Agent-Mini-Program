const cloud = require('wx-server-sdk')
const {
  buildPaymentDraft,
  extractPaymentOption,
  summarizeUnifiedOrderResult,
  buildUnifiedOrderParams,
  validatePaymentInput
} = require('./lib/payment-draft')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const draftsCollection = db.collection('servicePaymentDrafts')

async function upsertByBusinessId(collection, businessId, data) {
  const existing = await collection.where({ id: businessId }).limit(1).get()

  if (Array.isArray(existing.data) && existing.data.length > 0) {
    const current = existing.data[0]
    await collection.doc(current._id).update({
      data
    })
    return current._id
  }

  const result = await collection.add({
    data
  })

  return result._id
}

exports.main = async (event = {}) => {
  validatePaymentInput(event)

  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''
  const now = Date.now()
  const draft = buildPaymentDraft(event, openid, now)

  await upsertByBusinessId(draftsCollection, draft.id, draft)

  const unifiedOrderParams = buildUnifiedOrderParams(draft, {
    envId: event.envId || process.env.CLOUDBASE_ENV_ID || '',
    functionName: process.env.WECHAT_PAY_CALLBACK_FUNCTION || 'serviceOrders',
    subMchId: process.env.WECHAT_PAY_SUB_MCH_ID || '',
    spbillCreateIp: process.env.WECHAT_PAY_SPBILL_CREATE_IP || '127.0.0.1'
  })

  if (!unifiedOrderParams.envId) {
    throw new Error('CLOUDBASE_ENV_ID_MISSING')
  }

  const paymentResult = await cloud.cloudPay.unifiedOrder(unifiedOrderParams)
  const payment = extractPaymentOption(paymentResult)

  if (!payment) {
    const summary = summarizeUnifiedOrderResult(paymentResult)
    console.error('cloudPay.unifiedOrder returned unexpected payload', summary)
    throw new Error(`UNIFIED_ORDER_PAYMENT_MISSING:${JSON.stringify(summary)}`)
  }

  return {
    orderNo: draft.orderNo,
    orderId: draft.serviceOrderId,
    payment
  }
}
