function isPaymentSuccessEvent(event = {}) {
  return event.event_type === 'TRANSACTION.SUCCESS' || event.eventType === 'TRANSACTION.SUCCESS'
}

function normalizePaymentCallback(event = {}) {
  const resource = event.resource || {}
  const plain = resource.plaintext || resource
  const amount = plain.amount || {}
  const payer = plain.payer || {}

  return {
    orderNo: plain.out_trade_no || plain.outTradeNo || event.outTradeNo || '',
    transactionId: plain.transaction_id || plain.transactionId || '',
    totalFee: Number(amount.total ?? plain.totalFee ?? 0),
    payerOpenId: payer.openid || plain.payerOpenId || ''
  }
}

function buildPaidOrderFromDraft(draft = {}, callback = {}) {
  return {
    id: draft.serviceOrderId || `svc_${draft.orderNo}`,
    orderNo: draft.orderNo,
    source: draft.source,
    productName: draft.productName,
    amount: Number(draft.amount || 0),
    amountFen: Number(draft.amountFen || callback.totalFee || 0),
    status: 'paid_pending_assignment',
    paidAt: Date.now(),
    updatedAt: Date.now(),
    cloudSyncStatus: 'synced',
    customerOpenId: draft.customerOpenId || callback.payerOpenId || '',
    customer: draft.customer || {},
    qrOpenCount: 0,
    qrLastOpenedAt: null,
    todo: {
      id: `todo_${draft.orderNo}`,
      title: `跟进 ${draft.productName}`,
      description: '',
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  }
}

module.exports = {
  isPaymentSuccessEvent,
  normalizePaymentCallback,
  buildPaidOrderFromDraft
}
