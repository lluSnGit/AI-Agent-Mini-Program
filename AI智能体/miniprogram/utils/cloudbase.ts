export const CLOUDBASE_ENV_ID = 'cloud1-1gkvgbzgf526829a'

let initialized = false

export function initCloudbase(): boolean {
  if (initialized) {
    return true
  }

  if (!wx.cloud || typeof wx.cloud.init !== 'function') {
    return false
  }

  wx.cloud.init({
    env: CLOUDBASE_ENV_ID,
    traceUser: true
  })

  initialized = true
  return true
}

export async function callCloudFunction<T = Record<string, unknown>>(
  name: string,
  data: Record<string, unknown> = {}
): Promise<T> {
  if (!initCloudbase()) {
    throw new Error('CLOUD_UNAVAILABLE')
  }

  const response = await wx.cloud.callFunction({
    name,
    data
  })

  return (response.result || {}) as T
}
