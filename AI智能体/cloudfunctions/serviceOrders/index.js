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

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const ordersCollection = db.collection('serviceOrders')
const todosCollection = db.collection('serviceTodos')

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

async function listMyOrders(openid) {
  const result = await ordersCollection.where({ customerOpenId: openid }).orderBy('paidAt', 'desc').get()

  return {
    orders: Array.isArray(result.data) ? result.data : []
  }
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID || ''

  switch (event.action) {
    case 'createPaidOrder':
      return createPaidOrder(event, openid)
    case 'listMyOrders':
      return listMyOrders(openid)
    default:
      throw new Error(`UNSUPPORTED_ACTION:${event.action || 'unknown'}`)
  }
}
