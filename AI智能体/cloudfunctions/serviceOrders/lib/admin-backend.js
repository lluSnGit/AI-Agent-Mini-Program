const http = require('node:http')
const https = require('node:https')

function trimToEmpty(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function trimToNull(value) {
  const trimmed = trimToEmpty(value)
  return trimmed ? trimmed : null
}

function getAdminBackendConfig(env = process.env) {
  const baseUrl = trimToEmpty(env.ADMIN_BACKEND_BASE_URL).replace(/\/+$/, '')
  const internalToken = trimToEmpty(env.ADMIN_BACKEND_INTERNAL_TOKEN)
  const timeoutMs = Number(env.ADMIN_BACKEND_TIMEOUT_MS || 8000)

  return {
    baseUrl,
    internalToken,
    timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 8000
  }
}

function buildCreatePaidOrderPayload(order = {}, openid = '') {
  return {
    id: trimToNull(order.id),
    orderNo: trimToEmpty(order.orderNo),
    source: trimToEmpty(order.source),
    productName: trimToEmpty(order.productName),
    amount: Number(order.amount || 0),
    paidAt: Number(order.paidAt || Date.now()),
    customerOpenId: trimToEmpty(openid),
    customer: {
      name: trimToNull(order.customer?.name),
      phone: trimToNull(order.customer?.phone),
      company: trimToNull(order.customer?.company),
      wechatNo: trimToNull(order.customer?.wechatNo)
    }
  }
}

async function createPaidOrderInAdminBackend(payload, options = {}) {
  const config = options.config || getAdminBackendConfig()

  if (!config.baseUrl) {
    throw new Error('ADMIN_BACKEND_BASE_URL_MISSING')
  }

  const url = new URL('/v1/internal/service-orders/paid', `${config.baseUrl}/`)
  const headers = {
    'Content-Type': 'application/json'
  }

  if (config.internalToken) {
    headers['X-Internal-Token'] = config.internalToken
  }

  const requestImpl = options.requestImpl || requestJson

  return requestImpl(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  }, config.timeoutMs)
}

function requestJson(url, requestOptions, timeoutMs) {
  const transport = url.protocol === 'http:' ? http : https

  return new Promise((resolve, reject) => {
    const req = transport.request(url, {
      method: requestOptions.method,
      headers: requestOptions.headers,
      timeout: timeoutMs
    }, (res) => {
      let body = ''

      res.setEncoding('utf8')
      res.on('data', (chunk) => {
        body += chunk
      })

      res.on('end', () => {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`ADMIN_BACKEND_HTTP_${res.statusCode}`))
          return
        }

        try {
          resolve(body ? JSON.parse(body) : {})
        } catch (error) {
          reject(new Error('ADMIN_BACKEND_INVALID_JSON'))
        }
      })
    })

    req.on('timeout', () => {
      req.destroy(new Error('ADMIN_BACKEND_TIMEOUT'))
    })

    req.on('error', (error) => {
      reject(error)
    })

    req.write(requestOptions.body || '')
    req.end()
  })
}

module.exports = {
  getAdminBackendConfig,
  buildCreatePaidOrderPayload,
  createPaidOrderInAdminBackend
}
