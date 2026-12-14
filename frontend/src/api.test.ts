import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from './api'

afterEach(() => vi.unstubAllGlobals())

describe('API error details', () => {
  it('loads an order collaboration trace', async () => {
    const trace = { messages: [{ sender: 'review_assistant', payload: { review_suggestion: null } }] }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: trace }),
    }))

    await expect(api.getTrace('order-1')).resolves.toEqual(trace)
    expect(fetch).toHaveBeenCalledWith('/api/orders/order-1/trace', { signal: undefined })
  })

  it('keeps the server failure reason and order id', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400, json: async () => ({ success: false, data: { message: '模型超时', order_id: 'failed-order' } }) }))
    const error = await api.submitText('订单').catch(error => error)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('模型超时')
    expect(error.orderId).toBe('failed-order')
  })

  it('explains a proxy timeout without exposing a JSON parser error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 504, json: async () => { throw new SyntaxError('HTML response') } }))
    await expect(api.listOrders()).rejects.toThrow('服务响应异常（504）')
  })
})
