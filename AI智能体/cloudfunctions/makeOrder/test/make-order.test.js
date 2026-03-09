const test = require('node:test')
const assert = require('node:assert/strict')

const {
  buildPaymentDraft,
  extractPaymentOption,
  summarizeUnifiedOrderResult,
  buildUnifiedOrderParams,
  validatePaymentInput
} = require('../lib/payment-draft')

test('buildPaymentDraft creates deterministic server-side draft fields', () => {
  const draft = buildPaymentDraft({
    source: 'openclaw-assistant',
    productName: 'OpenClaw 云端轻量版',
    amount: 99,
    customer: {
      name: ' 张三 ',
      phone: ' 13800000000 ',
      company: ' 星云科技 '
    }
  }, 'openid-demo', 1741516800000)

  assert.equal(draft.source, 'openclaw-assistant')
  assert.equal(draft.productName, 'OpenClaw 云端轻量版')
  assert.equal(draft.amountFen, 9900)
  assert.equal(draft.customerOpenId, 'openid-demo')
  assert.equal(draft.customer.name, '张三')
  assert.equal(draft.customer.phone, '13800000000')
  assert.equal(draft.serviceOrderId, `svc_${draft.orderNo}`)
})

test('buildUnifiedOrderParams maps draft to cloud payment payload', () => {
  const params = buildUnifiedOrderParams({
    orderNo: 'AI202603090009',
    productName: '市场洞察分析智能体',
    amountFen: 158800
  }, {
    envId: 'cloud1-demo',
    functionName: 'serviceOrders',
    subMchId: '1900000001',
    spbillCreateIp: '127.0.0.1'
  })

  assert.deepEqual(params, {
    body: '市场洞察分析智能体',
    outTradeNo: 'AI202603090009',
    spbillCreateIp: '127.0.0.1',
    totalFee: 158800,
    envId: 'cloud1-demo',
    functionName: 'serviceOrders',
    subMchId: '1900000001'
  })
})

test('extractPaymentOption normalizes direct cloud pay payload', () => {
  const payment = extractPaymentOption({
    timeStamp: '1741516800',
    nonceStr: 'nonce-demo',
    package: 'prepay_id=wx123',
    paySign: 'signature-demo',
    signType: 'MD5'
  })

  assert.deepEqual(payment, {
    timeStamp: '1741516800',
    nonceStr: 'nonce-demo',
    package: 'prepay_id=wx123',
    paySign: 'signature-demo',
    signType: 'MD5'
  })
})

test('extractPaymentOption supports nested unified order result payloads', () => {
  const payment = extractPaymentOption({
    result: {
      payment: {
        timestamp: '1741516801',
        nonceStr: 'nonce-nested',
        packageValue: 'prepay_id=wx456',
        paySign: 'signature-nested'
      }
    }
  })

  assert.deepEqual(payment, {
    timeStamp: '1741516801',
    nonceStr: 'nonce-nested',
    package: 'prepay_id=wx456',
    paySign: 'signature-nested'
  })
})

test('summarizeUnifiedOrderResult returns useful top-level diagnostics', () => {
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

test('validatePaymentInput rejects invalid payloads', () => {
  assert.throws(() => validatePaymentInput({
    source: '',
    productName: 'GEO智能体',
    amount: 399
  }), /INVALID_PAYMENT_SOURCE/)

  assert.throws(() => validatePaymentInput({
    source: 'geo-agent',
    productName: '',
    amount: 399
  }), /INVALID_PRODUCT_NAME/)

  assert.throws(() => validatePaymentInput({
    source: 'geo-agent',
    productName: 'GEO智能体',
    amount: 0
  }), /INVALID_PAYMENT_AMOUNT/)
})
