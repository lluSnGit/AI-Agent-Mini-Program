const test = require('node:test')
const assert = require('node:assert/strict')
const {
  buildUnifiedOrderParams,
  extractPaymentOption,
  summarizeUnifiedOrderResult,
  buildCloudbaseWxpayPayload,
  buildDraft,
  validateOrderEvent
} = require('../wxpay_order/lib/order-draft')

test('buildDraft creates business order payload for real payment flow', () => {
  const draft = buildDraft({
    source: 'geo-agent',
    productName: 'GEO智能体服务',
    amount: 399,
    customer: {
      name: ' 张三 ',
      phone: ' 13800000000 '
    }
  }, 'openid-demo', 1741500000000)

  assert.equal(draft.source, 'geo-agent')
  assert.equal(draft.productName, 'GEO智能体服务')
  assert.equal(draft.amountFen, 39900)
  assert.equal(draft.customerOpenId, 'openid-demo')
  assert.equal(draft.customer.name, '张三')
  assert.equal(draft.serviceOrderId, `svc_${draft.orderNo}`)
})

test('buildCloudbaseWxpayPayload maps draft to template payment api payload', () => {
  const payload = buildCloudbaseWxpayPayload({
    orderNo: 'AI20260309111111',
    productName: 'OpenClaw 云端轻量版',
    amountFen: 9900,
    customerOpenId: 'openid-demo'
  })

  assert.deepEqual(payload, {
    description: 'OpenClaw 云端轻量版',
    amount: {
      total: 9900,
      currency: 'CNY'
    },
    out_trade_no: 'AI20260309111111',
    payer: {
      openid: 'openid-demo'
    }
  })
})

test('buildUnifiedOrderParams maps draft to cloud payment payload with callback function', () => {
  const params = buildUnifiedOrderParams({
    orderNo: 'AI20260309111111',
    productName: 'OpenClaw 浜戠杞婚噺鐗?',
    amountFen: 9900
  }, {
    envId: 'cloud1-demo',
    functionName: 'serviceOrders',
    subMchId: '1900000001',
    spbillCreateIp: '127.0.0.1'
  })

  assert.deepEqual(params, {
    body: 'OpenClaw 浜戠杞婚噺鐗?',
    outTradeNo: 'AI20260309111111',
    spbillCreateIp: '127.0.0.1',
    totalFee: 9900,
    envId: 'cloud1-demo',
    functionName: 'serviceOrders',
    subMchId: '1900000001'
  })
})

test('extractPaymentOption supports nested unified order payloads', () => {
  const payment = extractPaymentOption({
    result: {
      data: {
        timestamp: '1741516801',
        nonceStr: 'nonce-demo',
        packageVal: 'prepay_id=wx456',
        paySign: 'signature-demo'
      }
    }
  })

  assert.deepEqual(payment, {
    timeStamp: '1741516801',
    nonceStr: 'nonce-demo',
    package: 'prepay_id=wx456',
    paySign: 'signature-demo'
  })
})

test('summarizeUnifiedOrderResult returns useful diagnostics', () => {
  const summary = summarizeUnifiedOrderResult({
    errCode: -1,
    errMsg: 'demo',
    result: {
      code: 'FAIL'
    }
  })

  assert.deepEqual(summary, {
    keys: ['errCode', 'errMsg', 'result'],
    errCode: -1,
    errMsg: 'demo',
    code: null,
    message: null,
    returnCode: null,
    returnMsg: null,
    resultKeys: ['code']
  })
})

test('validateOrderEvent rejects incomplete order event', () => {
  assert.throws(() => validateOrderEvent({
    source: '',
    productName: '市场洞察分析智能体',
    amount: 1588
  }), /INVALID_PAYMENT_SOURCE/)

  assert.throws(() => validateOrderEvent({
    source: 'market-insight-agent',
    productName: '',
    amount: 1588
  }), /INVALID_PRODUCT_NAME/)

  assert.throws(() => validateOrderEvent({
    source: 'market-insight-agent',
    productName: '市场洞察分析智能体',
    amount: 0
  }), /INVALID_PAYMENT_AMOUNT/)
})
