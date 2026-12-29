import { afterEach, expect, test, vi } from 'vitest'
import { fetchBinary, fetchJson } from '@/transport/fetch-json'
import { createPopbillRequestClient } from '@/client'
import { createLinkhubRequestClient } from '@/api/linkhub-request-client'

afterEach(() => {
  vi.useRealTimers()
})
test.each(['transport', 'text', 'bytes'])('stops awaiting a non-cooperative %s on timeout', async (phase) => {
  vi.useFakeTimers()
  let fail!: (e: Error) => void
  const stalled = new Promise<never>((_, reject) => {
    fail = reject
  })
  const response = new Response('{}')
  const read = vi.spyOn(response, phase === 'text' ? 'text' : 'arrayBuffer').mockImplementation(() => stalled)
  const fetch = async () => (phase === 'transport' ? stalled : response)
  const request = phase === 'bytes' ? fetchBinary : fetchJson
  const done = expect(request('https://example.invalid', {}, { fetch, timeoutMs: 10 })).rejects.toMatchObject({
    abort: { source: 'request_timeout' },
  })
  await vi.advanceTimersByTimeAsync(10)
  await done
  expect(read).toHaveBeenCalledTimes(phase === 'transport' ? 0 : 1)
  fail(new Error('late rejection'))
  expect(vi.getTimerCount()).toBe(0)
})

test('preserves cancellation of a pending body even if the reader ignores the signal', async () => {
  const controller = new AbortController()
  const response = new Response()
  vi.spyOn(response, 'text').mockImplementation(() => {
    controller.abort('stop')
    return new Promise(() => {})
  })
  await expect(
    fetchJson('https://example.invalid', { signal: controller.signal }, { fetch: async () => response, timeoutMs: 200 })
  ).rejects.toMatchObject({ abort: { source: 'signal', reason: 'stop' } })
})

test('rejects obsolete tokens before either client dispatches', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
  const tokenProvider = { getToken: vi.fn().mockResolvedValue({ sessionToken: 'obsolete' }) }
  const input = { fetch, tokenProvider, apiBaseUrl: 'https://example.invalid', timeoutMs: 100, tokenCacheKey: 'key' }
  const cause = new Error('invalidated')
  for (const client of [createPopbillRequestClient(input), createLinkhubRequestClient(input)]) {
    await expect(
      client.requestJson({
        ...{
          uri: '/test',
          corpNum: '1234567890',
        },
        beforeSend: () => {
          throw cause
        },
      })
    ).rejects.toMatchObject({ requestStage: 'issue_token', cause })
  }
  expect(fetch).not.toHaveBeenCalled()
})
