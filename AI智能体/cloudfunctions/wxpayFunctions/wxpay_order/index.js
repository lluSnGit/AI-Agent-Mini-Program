const cloud = require('wx-server-sdk')
const {
  buildCloudbaseWxpayPayload,
  buildDraft,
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

exports.main = async (event = {}) => {
  validateOrderEvent(event)

  const wxContext = cloud.getWXContext()
  const draft = buildDraft(event, wxContext.OPENID || '', Date.now())

  await upsertByBusinessId(draftsCollection, draft.id, draft)

  const res = await cloud.callFunction({
    name: 'cloudbase_module',
    data: {
      name: 'wxpay_order',
      data: buildCloudbaseWxpayPayload(draft)
    }
  })

  const paymentData = res.result?.data || res.result || {}

  return {
    orderNo: draft.orderNo,
    orderId: draft.serviceOrderId,
    data: paymentData,
    payment: paymentData
  }
}
