const cloud = require('wx-server-sdk')
const {
  buildUnifiedOrderParams,
  buildCloudbaseWxpayPayload,
  buildDraft,
  extractPaymentOption,
  summarizeUnifiedOrderResult,
  validateOrderEvent
} = require('./lib/order-draft')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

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

async function callLegacyTemplateOrder(draft) {
  const res = await cloud.callFunction({
    name: 'cloudbase_module',
    data: {
      name: 'wxpay_order',
      data: buildCloudbaseWxpayPayload(draft)
    }
  })

  const paymentData = res.result?.data || res.result || {}
  const payment = extractPaymentOption(paymentData)

  if (!payment) {
    const summary = summarizeUnifiedOrderResult(paymentData)
    throw new Error(`LEGACY_UNIFIED_ORDER_PAYMENT_MISSING:${JSON.stringify(summary)}`)
  }

  return payment
}

exports.main = async (event = {}) => {
  validateOrderEvent(event)

  const wxContext = cloud.getWXContext()
  const draft = buildDraft(event, wxContext.OPENID || '', Date.now())
  console.log('wxpay_order event summary', {
    source: draft.source,
    productName: draft.productName,
    amountFen: draft.amountFen,
    orderNo: draft.orderNo
  })

  await upsertByBusinessId(draftsCollection, draft.id, draft)

  const unifiedOrderParams = buildUnifiedOrderParams(draft, {
    envId: process.env.CLOUDBASE_ENV_ID || '',
    functionName: process.env.WECHAT_PAY_CALLBACK_FUNCTION || 'serviceOrders',
    subMchId: process.env.WECHAT_PAY_SUB_MCH_ID || '',
    spbillCreateIp: process.env.WECHAT_PAY_SPBILL_CREATE_IP || '127.0.0.1'
  })

  if (!unifiedOrderParams.envId) {
    throw new Error('CLOUDBASE_ENV_ID_MISSING')
  }

  try {
    const paymentResult = await cloud.cloudPay.unifiedOrder(unifiedOrderParams)
    const payment = extractPaymentOption(paymentResult)

    if (!payment) {
      const summary = summarizeUnifiedOrderResult(paymentResult)
      const shouldFallbackToLegacy = typeof summary.returnMsg === 'string'
        && summary.returnMsg.toLowerCase().includes('sub_mch_id is empty')

      if (shouldFallbackToLegacy) {
        console.warn('wxpay_order unifiedOrder requires sub_mch_id, falling back to cloudbase_module template order', {
          orderNo: draft.orderNo,
          orderId: draft.serviceOrderId,
          summary
        })
        return {
          orderNo: draft.orderNo,
          orderId: draft.serviceOrderId,
          payment: await callLegacyTemplateOrder(draft)
        }
      }

      console.error('wxpay_order unifiedOrder returned unexpected payload', {
        ...summary,
        orderNo: draft.orderNo,
        orderId: draft.serviceOrderId
      })
      throw new Error(`UNIFIED_ORDER_PAYMENT_MISSING:${JSON.stringify(summary)}`)
    }

    return {
      orderNo: draft.orderNo,
      orderId: draft.serviceOrderId,
      payment
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message.includes('sub_mch_id is empty')) {
      console.warn('wxpay_order unifiedOrder threw sub_mch_id error, falling back to cloudbase_module template order', {
        orderNo: draft.orderNo,
        orderId: draft.serviceOrderId
      })
      return {
        orderNo: draft.orderNo,
        orderId: draft.serviceOrderId,
        payment: await callLegacyTemplateOrder(draft)
      }
    }

    throw error
  }
}
