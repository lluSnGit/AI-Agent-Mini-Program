import { callCloudFunction } from './cloudbase'

const SERVICE_ORDERS_STORAGE_KEY = 'service_orders'

export type ServiceOrderSource = 'geo-agent' | 'market-insight-agent' | 'openclaw-assistant'
export type ServiceOrderStatus = 'paid_pending_assignment' | 'processing' | 'completed'
export type CloudSyncStatus = 'pending' | 'synced' | 'failed'

export interface ServiceCustomerInfo {
  name?: string
  phone?: string
  company?: string
  wechatNo?: string
}

export interface ServiceTodoRecord {
  id: string
  title: string
  description: string
  status: 'pending' | 'processing' | 'completed'
  createdAt: number
  updatedAt: number
}

export interface ServiceOrderRecord {
  id: string
  orderNo: string
  source: ServiceOrderSource
  productName: string
  amount: number
  amountFen: number
  status: ServiceOrderStatus
  paidAt: number
  updatedAt: number
  cloudSyncStatus: CloudSyncStatus
  customer: ServiceCustomerInfo
  todo: ServiceTodoRecord
  qrOpenCount: number
  qrLastOpenedAt: number | null
}

export interface CreatePaidServiceOrderInput {
  source: ServiceOrderSource
  productName: string
  amount: number
  customer?: ServiceCustomerInfo
}

interface ServiceOrdersCloudResponse {
  orders?: ServiceOrderRecord[]
}

interface CreatePaidOrderCloudResponse {
  ok?: boolean
  orderId?: string
  todoId?: string
  order?: ServiceOrderRecord
}

interface MakeOrderCloudResponse {
  orderNo?: string
  orderId?: string
  payment?: WechatMiniprogram.RequestPaymentOption
  result?: MakeOrderCloudResponse
  data?: MakeOrderCloudResponse
}

interface ServiceOrderByOrderNoCloudResponse {
  order?: ServiceOrderRecord | null
}

interface LocalPaidOrderSeed {
  orderNo?: string
  orderId?: string
  paidAt?: number
}

type ServiceOrderUpdater = (order: ServiceOrderRecord) => ServiceOrderRecord

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function buildOrderNo(timestamp: number): string {
  const now = new Date(timestamp)

  return `AI${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${Math.floor(Math.random() * 90 + 10)}`
}

function readServiceOrders(): ServiceOrderRecord[] {
  try {
    const stored = wx.getStorageSync(SERVICE_ORDERS_STORAGE_KEY)
    return Array.isArray(stored) ? stored : []
  } catch (error) {
    console.warn('Failed to read service orders from storage.', error)
    return []
  }
}

function writeServiceOrders(orders: ServiceOrderRecord[]): ServiceOrderRecord[] {
  wx.setStorageSync(SERVICE_ORDERS_STORAGE_KEY, orders)
  return orders
}

function sortOrders(orders: ServiceOrderRecord[]): ServiceOrderRecord[] {
  return [...orders].sort((left, right) => right.paidAt - left.paidAt)
}

function buildTodoDescription(input: CreatePaidServiceOrderInput, orderNo: string): string {
  const customerParts = [input.customer?.name, input.customer?.phone, input.customer?.company].filter(Boolean)
  const customerText = customerParts.length > 0 ? `\uff1b\u5ba2\u6237\u4fe1\u606f\uff1a${customerParts.join(' / ')}` : ''

  return `\u652f\u4ed8\u6210\u529f\u540e\u81ea\u52a8\u521b\u5efa\u7684\u670d\u52a1\u5f85\u529e\uff0c\u8ba2\u5355\u53f7 ${orderNo}\uff0c\u9700\u8981\u4eba\u5de5\u8054\u7cfb\u5ba2\u6237\u5e76\u63a8\u8fdb\u4ea4\u4ed8${customerText}`
}

export function formatServiceAmount(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}

export function formatServiceTime(timestamp: number): string {
  const time = new Date(timestamp)
  return `${time.getFullYear()}-${pad(time.getMonth() + 1)}-${pad(time.getDate())} ${pad(time.getHours())}:${pad(time.getMinutes())}`
}

export function getServiceOrderStatusText(order: ServiceOrderRecord): string {
  if (order.status === 'completed') {
    return '\u5df2\u5b8c\u6210'
  }

  if (order.status === 'processing') {
    return '\u5904\u7406\u4e2d'
  }

  if (order.cloudSyncStatus === 'failed') {
    return '\u5f85\u540c\u6b65\u5904\u7406'
  }

  return '\u5f85\u4eba\u5de5\u5904\u7406'
}

export function listServiceOrders(): ServiceOrderRecord[] {
  return sortOrders(readServiceOrders())
}

export function hasServiceOrders(): boolean {
  return listServiceOrders().length > 0
}

export function getServiceOrderById(orderId: string): ServiceOrderRecord | null {
  return listServiceOrders().find((order) => order.id === orderId) || null
}

export function getLatestServiceOrder(source?: ServiceOrderSource): ServiceOrderRecord | null {
  return listServiceOrders().find((order) => !source || order.source === source) || null
}

export function buildServiceOrdersUrl(orderId?: string, openQr: boolean = false): string {
  const params: string[] = []

  if (orderId) {
    params.push(`orderId=${encodeURIComponent(orderId)}`)
  }

  if (openQr) {
    params.push('openQr=1')
  }

  return `/pages/service-orders/service-orders${params.length > 0 ? `?${params.join('&')}` : ''}`
}

export function openServiceOrdersPage(orderId?: string, openQr: boolean = false) {
  const url = buildServiceOrdersUrl(orderId, openQr)

  return wx.navigateTo({ url }).catch(() =>
    wx.redirectTo({ url }).catch(() => {
      wx.showToast({
        title: '\u6253\u5f00\u670d\u52a1\u5355\u5931\u8d25',
        icon: 'none'
      })
    })
  )
}

function sleep(duration: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, duration)
  })
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error
  }

  if (error && typeof error === 'object' && 'errMsg' in error) {
    return String((error as { errMsg?: unknown }).errMsg || '')
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: unknown }).message || '')
  }

  return ''
}

function isPaymentCancelled(error: unknown): boolean {
  return getErrorMessage(error).toLowerCase().includes('cancel')
}

function requestWechatPayment(payment: WechatMiniprogram.RequestPaymentOption): Promise<void> {
  return new Promise((resolve, reject) => {
    wx.requestPayment({
      ...payment,
      success: () => resolve(),
      fail: (error) => reject(error)
    })
  })
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function getTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function normalizePaymentOption(value: unknown): WechatMiniprogram.RequestPaymentOption | null {
  if (!isObjectRecord(value)) {
    return null
  }

  const timeStamp = getTrimmedString(value.timeStamp || value.timestamp || value.time_stamp)
  const nonceStr = getTrimmedString(value.nonceStr || value.noncestr || value.nonce_str)
  const packageValue = getTrimmedString(
    value.package || value.packageVal || value.packageValue || value.package_value || value.packageStr
  )
  const paySign = getTrimmedString(value.paySign || value.paysign || value.pay_sign)
  const signType = getTrimmedString(value.signType || value.sign_type) as WechatMiniprogram.RequestPaymentOption['signType']

  if (!timeStamp || !nonceStr || !packageValue || !paySign) {
    return null
  }

  return {
    timeStamp,
    nonceStr,
    package: packageValue,
    paySign,
    ...(signType ? { signType } : {})
  }
}

function extractPaymentOption(value: unknown): WechatMiniprogram.RequestPaymentOption | null {
  const queue: unknown[] = [value]
  const visited = new Set<unknown>()

  while (queue.length > 0) {
    const current = queue.shift()
    if (!isObjectRecord(current) || visited.has(current)) {
      continue
    }

    visited.add(current)

    const payment = normalizePaymentOption(current)
    if (payment) {
      return payment
    }

    queue.push(current.payment, current.result, current.data)
  }

  return null
}

function normalizeMakeOrderResponse(response: MakeOrderCloudResponse): MakeOrderCloudResponse {
  const candidates = [response, response.result, response.data].filter(Boolean)
  const orderNo = candidates.map((item) => getTrimmedString(item?.orderNo)).find(Boolean) || ''
  const orderId = candidates.map((item) => getTrimmedString(item?.orderId)).find(Boolean) || ''
  const payment = candidates.map((item) => extractPaymentOption(item)).find(Boolean)

  return {
    orderNo,
    orderId,
    payment: payment || undefined
  }
}

export function createPaidServiceOrder(input: CreatePaidServiceOrderInput, seed: LocalPaidOrderSeed = {}): ServiceOrderRecord {
  const now = seed.paidAt || Date.now()
  const orderNo = seed.orderNo || buildOrderNo(now)
  const orderId = seed.orderId || createId('svc')
  const todoId = createId('todo')

  return {
    id: orderId,
    orderNo,
    source: input.source,
    productName: input.productName,
    amount: input.amount,
    amountFen: Math.round(input.amount * 100),
    status: 'paid_pending_assignment',
    paidAt: now,
    updatedAt: now,
    cloudSyncStatus: 'pending',
    customer: input.customer || {},
    todo: {
      id: todoId,
      title: `\u8ddf\u8fdb ${input.productName}`,
      description: buildTodoDescription(input, orderNo),
      status: 'pending',
      createdAt: now,
      updatedAt: now
    },
    qrOpenCount: 0,
    qrLastOpenedAt: null
  }
}

export function upsertServiceOrder(order: ServiceOrderRecord): ServiceOrderRecord[] {
  const currentOrders = readServiceOrders()
  const nextOrders = currentOrders.filter((item) => item.id !== order.id)
  nextOrders.unshift(order)
  return writeServiceOrders(sortOrders(nextOrders))
}

export function updateServiceOrder(orderId: string, updater: ServiceOrderUpdater): ServiceOrderRecord | null {
  const currentOrders = readServiceOrders()
  const nextOrders = currentOrders.map((order) => (order.id === orderId ? updater(order) : order))
  writeServiceOrders(sortOrders(nextOrders))
  return nextOrders.find((order) => order.id === orderId) || null
}

export function markServiceOrderQrOpened(orderId: string): ServiceOrderRecord | null {
  return updateServiceOrder(orderId, (order) => ({
    ...order,
    qrOpenCount: order.qrOpenCount + 1,
    qrLastOpenedAt: Date.now(),
    updatedAt: Date.now()
  }))
}

export function mergeServiceOrders(incomingOrders: ServiceOrderRecord[]): ServiceOrderRecord[] {
  const merged = new Map<string, ServiceOrderRecord>()

  for (const order of readServiceOrders()) {
    merged.set(order.id, order)
  }

  for (const order of incomingOrders) {
    merged.set(order.id, order)
  }

  return writeServiceOrders(sortOrders([...merged.values()]))
}

export async function syncServiceOrderToCloud(order: ServiceOrderRecord): Promise<boolean> {
  try {
    const response = await callCloudFunction<CreatePaidOrderCloudResponse>('serviceOrders', {
      action: 'createPaidOrder',
      order
    })

    if (response.order) {
      upsertServiceOrder({
        ...response.order,
        cloudSyncStatus: 'synced'
      })
    } else {
      updateServiceOrder(order.id, (currentOrder) => ({
        ...currentOrder,
        cloudSyncStatus: 'synced',
        updatedAt: Date.now()
      }))
    }

    return true
  } catch (error) {
    console.warn('Failed to sync service order to cloud.', error)

    updateServiceOrder(order.id, (currentOrder) => ({
      ...currentOrder,
      cloudSyncStatus: 'failed',
      updatedAt: Date.now()
    }))

    return false
  }
}

export async function persistPaidServiceOrder(input: CreatePaidServiceOrderInput): Promise<ServiceOrderRecord> {
  wx.showLoading({
    title: '\u6b63\u5728\u521b\u5efa\u8ba2\u5355',
    mask: true
  })

  let makeOrderResult: MakeOrderCloudResponse

  try {
    makeOrderResult = await callCloudFunction<MakeOrderCloudResponse>('wxpayFunctions', {
      type: 'wxpay_order',
      ...input
    })
  } finally {
    wx.hideLoading()
  }

  console.log('wxpayFunctions raw make order result', makeOrderResult)
  makeOrderResult = normalizeMakeOrderResponse(makeOrderResult)
  console.log('wxpayFunctions normalized make order result', makeOrderResult)

  if (!makeOrderResult.orderNo || !makeOrderResult.orderId || !makeOrderResult.payment) {
    throw new Error('INVALID_PAYMENT_ORDER_RESPONSE')
  }

  try {
    await requestWechatPayment(makeOrderResult.payment)
  } catch (error) {
    if (isPaymentCancelled(error)) {
      throw new Error('PAYMENT_CANCELLED')
    }

    throw error
  }

  const localOrder = createPaidServiceOrder(input, {
    orderNo: makeOrderResult.orderNo,
    orderId: makeOrderResult.orderId,
    paidAt: Date.now()
  })

  upsertServiceOrder(localOrder)

  wx.showLoading({
    title: '\u6b63\u5728\u786e\u8ba4\u652f\u4ed8',
    mask: true
  })

  try {
    const syncedOrder = await waitForServiceOrderByOrderNo(makeOrderResult.orderNo)
    if (syncedOrder) {
      upsertServiceOrder({
        ...syncedOrder,
        cloudSyncStatus: 'synced'
      })
      return syncedOrder
    }

    const fallbackSynced = await syncServiceOrderToCloud(localOrder)
    if (fallbackSynced) {
      const refreshedOrder = await waitForServiceOrderByOrderNo(makeOrderResult.orderNo, 3)
      if (refreshedOrder) {
        upsertServiceOrder({
          ...refreshedOrder,
          cloudSyncStatus: 'synced'
        })
        return refreshedOrder
      }

      const currentOrder = getServiceOrderById(localOrder.id)
      if (currentOrder) {
        return currentOrder
      }
    }

    return getServiceOrderById(localOrder.id) || localOrder
  } finally {
    wx.hideLoading()
  }
}

async function fetchMyServiceOrderByOrderNo(orderNo: string): Promise<ServiceOrderRecord | null> {
  const response = await callCloudFunction<ServiceOrderByOrderNoCloudResponse>('serviceOrders', {
    action: 'getMyOrderByOrderNo',
    orderNo
  })

  return response.order || null
}

async function waitForServiceOrderByOrderNo(orderNo: string, attempts: number = 8): Promise<ServiceOrderRecord | null> {
  for (let index = 0; index < attempts; index += 1) {
    const order = await fetchMyServiceOrderByOrderNo(orderNo)
    if (order) {
      return order
    }

    await sleep(1000)
  }

  return null
}

export async function hydrateServiceOrdersFromCloud(): Promise<ServiceOrderRecord[]> {
  try {
    const response = await callCloudFunction<ServiceOrdersCloudResponse>('serviceOrders', {
      action: 'listMyOrders'
    })

    if (!Array.isArray(response.orders)) {
      return listServiceOrders()
    }

    return mergeServiceOrders(response.orders)
  } catch (error) {
    console.warn('Failed to hydrate service orders from cloud.', error)
    return listServiceOrders()
  }
}
