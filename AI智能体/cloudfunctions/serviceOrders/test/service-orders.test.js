const test = require('node:test')
const assert = require('node:assert/strict')

const {
  buildCreatePaidOrderPayload,
  createPaidOrderInAdminBackend
} = require('../lib/admin-backend')
const {
  normalizeIncomingOrder,
  mergeAdminBackendOrderResult,
  buildTodoDocument
} = require('../lib/order-documents')
const {
  isPaymentSuccessEvent,
  normalizePaymentCallback,
  buildPaidOrderFromDraft
} = require('../lib/payment-callback')

test('buildCreatePaidOrderPayload maps payment success payload for admin backend', () => {
  const payload = buildCreatePaidOrderPayload({
    id: 'svc_demo',
    orderNo: 'AI202603090005',
    source: 'market-insight-agent',
    productName: '市场洞察分析智能体',
    amount: 1588,
    paidAt: 1741516800000,
    customer: {
      name: ' 张三 ',
      phone: ' 13800000000 ',
      company: ' 星云科技 ',
      wechatNo: ' starcloud-service '
    }
  }, 'openid-demo')

  assert.deepEqual(payload, {
    id: 'svc_demo',
    orderNo: 'AI202603090005',
    source: 'market-insight-agent',
    productName: '市场洞察分析智能体',
    amount: 1588,
    paidAt: 1741516800000,
    customerOpenId: 'openid-demo',
    customer: {
      name: '张三',
      phone: '13800000000',
      company: '星云科技',
      wechatNo: 'starcloud-service'
    }
  })
})

test('createPaidOrderInAdminBackend forwards to spring endpoint with internal token', async () => {
  let captured = null
  const result = await createPaidOrderInAdminBackend({
    orderNo: 'AI202603090006'
  }, {
    config: {
      baseUrl: 'https://ops.example.com',
      internalToken: 'secret-token',
      timeoutMs: 5000
    },
    requestImpl: async (url, requestOptions, timeoutMs) => {
      captured = {
        href: url.href,
        requestOptions,
        timeoutMs
      }
      return { ok: true }
    }
  })

  assert.equal(result.ok, true)
  assert.equal(captured.href, 'https://ops.example.com/v1/internal/service-orders/paid')
  assert.equal(captured.requestOptions.method, 'POST')
  assert.equal(captured.requestOptions.headers['X-Internal-Token'], 'secret-token')
  assert.equal(captured.timeoutMs, 5000)
})

test('mergeAdminBackendOrderResult keeps backend todo as cloud order source of truth', () => {
  const fallbackOrder = normalizeIncomingOrder({
    order: {
      id: 'svc_demo',
      orderNo: 'AI202603090007',
      source: 'openclaw-assistant',
      productName: 'OpenClaw 云端轻量版',
      amount: 99,
      todo: {
        id: 'todo_local',
        title: '本地待办',
        description: '本地描述'
      }
    }
  }, 'openid-demo')

  const merged = mergeAdminBackendOrderResult({
    order: {
      id: 'svc_demo',
      orderNo: 'AI202603090007',
      source: 'openclaw-assistant',
      productName: 'OpenClaw 云端轻量版',
      amount: 99,
      amountFen: 9900,
      status: 'processing',
      paidAt: 1741516800000,
      updatedAt: 1741516805000,
      customerOpenId: 'openid-demo',
      customer: {
        name: '张三'
      }
    },
    todo: {
      id: 'todo_backend',
      orderId: 'svc_demo',
      title: '跟进 OpenClaw 云端轻量版',
      description: '支付成功后自动创建的服务待办',
      status: 'processing',
      createdAt: 1741516800000,
      updatedAt: 1741516805000,
      assignedTo: 'operator.a',
      processedNote: '已联系客户'
    }
  }, fallbackOrder, 'openid-demo')

  const todoDocument = buildTodoDocument(merged, 'openid-demo')

  assert.equal(merged.todo.id, 'todo_backend')
  assert.equal(merged.status, 'processing')
  assert.equal(todoDocument.assignedTo, 'operator.a')
  assert.equal(todoDocument.processedNote, '已联系客户')
})

test('payment callback helpers normalize success event and build fallback order', () => {
  const event = {
    event_type: 'TRANSACTION.SUCCESS',
    resource: {
      out_trade_no: 'AI202603090010',
      transaction_id: '4200000000001',
      amount: {
        total: 9900
      },
      payer: {
        openid: 'openid-demo'
      }
    }
  }

  const callback = normalizePaymentCallback(event)
  const fallbackOrder = buildPaidOrderFromDraft({
    orderNo: 'AI202603090010',
    serviceOrderId: 'svc_AI202603090010',
    source: 'openclaw-assistant',
    productName: 'OpenClaw 云端轻量版',
    amount: 99,
    amountFen: 9900,
    customerOpenId: 'openid-demo',
    customer: {
      name: '张三'
    }
  }, callback)

  assert.equal(isPaymentSuccessEvent(event), true)
  assert.equal(callback.orderNo, 'AI202603090010')
  assert.equal(callback.transactionId, '4200000000001')
  assert.equal(fallbackOrder.id, 'svc_AI202603090010')
  assert.equal(fallbackOrder.todo.id, 'todo_AI202603090010')
  assert.equal(fallbackOrder.customer.name, '张三')
})
