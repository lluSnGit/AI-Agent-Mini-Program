const cloud = require('wx-server-sdk')
const {
  buildCreatePaidOrderPayload,
  createPaidOrderInAdminBackend
} = require('./lib/admin-backend')
const {
  normalizeIncomingOrder,
  mergeAdminBackendOrderResult,
  buildTodoDocument
} = require('./lib/order-documents')
const {
  isPaymentSuccessEvent,
  normalizePaymentCallback,
  buildPaidOrderFromDraft
} = require('./lib/payment-callback')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const ordersCollection = db.collection('serviceOrders')
const todosCollection = db.collection('serviceTodos')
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

async function createPaidOrder(event, openid) {
  const fallbackOrder = normalizeIncomingOrder(event, openid)

  if (!fallbackOrder.id || !fallbackOrder.orderNo || !fallbackOrder.todo.id) {
    throw new Error('INVALID_ORDER_PAYLOAD')
  }

  const adminPayload = buildCreatePaidOrderPayload(fallbackOrder, openid)
  const adminResult = await createPaidOrderInAdminBackend(adminPayload)
  const order = mergeAdminBackendOrderResult(adminResult, fallbackOrder, openid)

  await upsertByBusinessId(ordersCollection, order.id, order)
  await upsertByBusinessId(todosCollection, order.todo.id, buildTodoDocument(order, openid))

  return {
    ok: true,
    orderId: order.id,
    todoId: order.todo.id,
    order
  }
}

async function findDraftByOrderNo(orderNo) {
  const result = await draftsCollection.where({ orderNo }).limit(1).get()
  return Array.isArray(result.data) && result.data.length > 0 ? result.data[0] : null
}

async function markDraftPaid(draftId, patch) {
  const existing = await draftsCollection.where({ id: draftId }).limit(1).get()
  if (!Array.isArray(existing.data) || existing.data.length === 0) {
    return
  }

  await draftsCollection.doc(existing.data[0]._id).update({
    data: patch
  })
}

async function handlePaymentCallback(event) {
  if (!isPaymentSuccessEvent(event)) {
    return {
      ok: true,
      skipped: true
    }
  }

  const callback = normalizePaymentCallback(event)
  if (!callback.orderNo) {
    throw new Error('PAYMENT_CALLBACK_ORDER_NO_MISSING')
  }

  const draft = await findDraftByOrderNo(callback.orderNo)
  if (!draft) {
    throw new Error(`PAYMENT_DRAFT_NOT_FOUND:${callback.orderNo}`)
  }

  const fallbackOrder = buildPaidOrderFromDraft(draft, callback)
  const adminPayload = buildCreatePaidOrderPayload(fallbackOrder, fallbackOrder.customerOpenId)
  const adminResult = await createPaidOrderInAdminBackend(adminPayload)
  const order = mergeAdminBackendOrderResult(adminResult, fallbackOrder, fallbackOrder.customerOpenId)

  await upsertByBusinessId(ordersCollection, order.id, order)
  await upsertByBusinessId(todosCollection, order.todo.id, buildTodoDocument(order, order.customerOpenId))
  await markDraftPaid(draft.id, {
    status: 'paid_synced',
    updatedAt: Date.now(),
    transactionId: callback.transactionId || null
  })

  return {
    ok: true,
    orderId: order.id,
    todoId: order.todo.id
  }
}

async function listMyOrders(openid) {
  const result = await ordersCollection.where({ customerOpenId: openid }).orderBy('paidAt', 'desc').get()

  return {
    orders: Array.isArray(result.data) ? result.data : []
  }
}

async function getMyOrderByOrderNo(openid, orderNo) {
  const result = await ordersCollection.where({
    customerOpenId: openid,
    orderNo
  }).limit(1).get()

  return {
    order: Array.isArray(result.data) && result.data.length > 0 ? result.data[0] : null
  }
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  if (isPaymentSuccessEvent(event)) {
    return handlePaymentCallback(event)
  }

  switch (event.action) {
    case 'createPaidOrder':
      return createPaidOrder(event, openid)
    case 'listMyOrders':
      return listMyOrders(openid)
    case 'getMyOrderByOrderNo':
      return getMyOrderByOrderNo(openid, event.orderNo || '')
    default:
      throw new Error(`UNSUPPORTED_ACTION:${event.action || 'unknown'}`)
  }
}
