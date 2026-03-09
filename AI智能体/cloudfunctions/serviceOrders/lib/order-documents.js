function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function normalizeIncomingOrder(event, openid) {
  const now = Date.now()
  const sourceOrder = event.order || {}
  const sourceTodo = sourceOrder.todo || {}

  return {
    id: sourceOrder.id || createId('svc'),
    orderNo: sourceOrder.orderNo,
    source: sourceOrder.source,
    productName: sourceOrder.productName,
    amount: Number(sourceOrder.amount || 0),
    amountFen: Number(sourceOrder.amountFen || Math.round(Number(sourceOrder.amount || 0) * 100)),
    status: sourceOrder.status || 'paid_pending_assignment',
    paidAt: Number(sourceOrder.paidAt || now),
    updatedAt: Number(sourceOrder.updatedAt || now),
    cloudSyncStatus: sourceOrder.cloudSyncStatus || 'synced',
    customerOpenId: openid,
    customer: sourceOrder.customer || {},
    qrOpenCount: Number(sourceOrder.qrOpenCount || 0),
    qrLastOpenedAt: sourceOrder.qrLastOpenedAt || null,
    todo: {
      id: sourceTodo.id || createId('todo'),
      orderId: sourceOrder.id || sourceTodo.orderId || null,
      orderNo: sourceOrder.orderNo,
      source: sourceOrder.source,
      productName: sourceOrder.productName,
      amount: Number(sourceOrder.amount || 0),
      title: sourceTodo.title,
      description: sourceTodo.description,
      status: sourceTodo.status || 'pending',
      createdAt: Number(sourceTodo.createdAt || now),
      updatedAt: Number(sourceTodo.updatedAt || now)
    }
  }
}

function mergeAdminBackendOrderResult(adminResult, fallbackOrder, openid) {
  const backendOrder = adminResult?.order || {}
  const backendTodo = adminResult?.todo || backendOrder.todo || {}

  return {
    id: backendOrder.id || fallbackOrder.id,
    orderNo: backendOrder.orderNo || fallbackOrder.orderNo,
    source: backendOrder.source || fallbackOrder.source,
    productName: backendOrder.productName || fallbackOrder.productName,
    amount: Number(backendOrder.amount ?? fallbackOrder.amount ?? 0),
    amountFen: Number(backendOrder.amountFen ?? fallbackOrder.amountFen ?? Math.round(Number(backendOrder.amount ?? fallbackOrder.amount ?? 0) * 100)),
    status: backendOrder.status || fallbackOrder.status || 'paid_pending_assignment',
    paidAt: Number(backendOrder.paidAt || fallbackOrder.paidAt || Date.now()),
    updatedAt: Number(backendOrder.updatedAt || Date.now()),
    cloudSyncStatus: 'synced',
    customerOpenId: backendOrder.customerOpenId || openid,
    customer: backendOrder.customer || fallbackOrder.customer || {},
    qrOpenCount: Number(backendOrder.qrOpenCount ?? fallbackOrder.qrOpenCount ?? 0),
    qrLastOpenedAt: backendOrder.qrLastOpenedAt ?? fallbackOrder.qrLastOpenedAt ?? null,
    todo: {
      id: backendTodo.id || fallbackOrder.todo?.id,
      orderId: backendTodo.orderId || backendOrder.id || fallbackOrder.id,
      orderNo: backendTodo.orderNo || backendOrder.orderNo || fallbackOrder.orderNo,
      source: backendTodo.source || backendOrder.source || fallbackOrder.source,
      productName: backendTodo.productName || backendOrder.productName || fallbackOrder.productName,
      amount: Number(backendTodo.amount ?? backendOrder.amount ?? fallbackOrder.amount ?? 0),
      title: backendTodo.title || fallbackOrder.todo?.title,
      description: backendTodo.description || fallbackOrder.todo?.description,
      status: backendTodo.status || fallbackOrder.todo?.status || 'pending',
      createdAt: Number(backendTodo.createdAt || fallbackOrder.todo?.createdAt || Date.now()),
      updatedAt: Number(backendTodo.updatedAt || Date.now()),
      assignedTo: backendTodo.assignedTo || fallbackOrder.todo?.assignedTo || null,
      processedNote: backendTodo.processedNote || fallbackOrder.todo?.processedNote || null,
      processedAt: backendTodo.processedAt || fallbackOrder.todo?.processedAt || null
    }
  }
}

function buildTodoDocument(order, openid) {
  return {
    id: order.todo.id,
    orderId: order.id,
    orderNo: order.orderNo,
    source: order.source,
    productName: order.productName,
    amount: order.amount,
    status: order.todo.status,
    title: order.todo.title,
    description: order.todo.description,
    createdAt: order.todo.createdAt,
    updatedAt: Date.now(),
    customerOpenId: openid,
    customer: order.customer || {},
    assignedTo: order.todo.assignedTo || null,
    processedNote: order.todo.processedNote || null,
    processedAt: order.todo.processedAt || null
  }
}

module.exports = {
  normalizeIncomingOrder,
  mergeAdminBackendOrderResult,
  buildTodoDocument
}
