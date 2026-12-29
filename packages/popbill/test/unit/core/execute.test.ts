import { expect, test, vi } from 'vitest'
import { createPopbillClient } from '@/core/client'
import { execute } from '@/core/execute'
import { PopbillError } from '@/core/error'
import { buildSingleFileMultipartPayload } from '@/core/multipart'

const base = { linkId: 'id', secretKey: 'c2VjcmV0', userId: 'id', isTest: true }
test('only explicitly anonymous requests can omit business and a pre-abort does no work', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json({}))
  const onError = vi.fn<(error: PopbillError) => void>(() => {
    throw new Error('hook')
  })
  const client = createPopbillClient({ ...base, fetch, onError })
  const run = () => execute(client, undefined, 'common.test', ['member'], (ctx) => ctx.requestClient.requestJson({ uri: '/test' }))
  const error = await run().catch((cause: unknown) => cause)
  expect(error).toBeInstanceOf(PopbillError)
  expect(error).toMatchObject({ operation: 'common.test', stage: 'validate_input' })
  expect(onError).toHaveBeenCalledExactlyOnceWith(error)
  const read = vi.fn<() => Promise<unknown>>()
  await expect(execute(client, { signal: AbortSignal.abort('stop') }, 'test', ['member'], read)).rejects.toMatchObject({
    stage: 'unknown',
    abort: { reason: 'stop' },
  })
  expect(read).not.toHaveBeenCalled()
  expect(fetch).not.toHaveBeenCalled()
  await execute(client, undefined, 'common.test', 'anonymous', (ctx) => ctx.requestClient.requestJson({ uri: '/IDCheck' }))
  expect(new Headers(fetch.mock.calls[0]![1]?.headers).has('authorization')).toBe(false)
})
test.each([400, 503])('preserves provider data, status and hook identity for %i', async (status) => {
  const body = { code: '-12345', message: 'test' }
  const onError = vi.fn<(error: PopbillError) => Promise<void>>(async (_error: PopbillError) => {
    throw new Error('hook')
  })
  const client = createPopbillClient({ ...base, fetch: async () => Response.json(body, { status }), onError })
  const error = await execute(client, undefined, 'test', 'anonymous', (ctx) => ctx.requestClient.requestJson({ uri: '/Join' })).catch(
    (cause: unknown) => cause
  )
  expect(error).toMatchObject({ status, code: -12345, raw: body, retriable: status >= 500, type: 'api_response', stage: 'request_api' })
  expect(onError.mock.calls[0]?.[0]).toBe(error)
})
test('preserves multipart boundaries and partial binary views', () => {
  const { body } = buildSingleFileMultipartPayload({ filePathOrName: '경로/이름.pdf', fileData: Buffer.from([6, 0, 255, 7]).subarray(1, 3) })
  expect(body.includes('name="Filedata"; filename="이름.pdf"')).toBe(true)
  expect(body.includes(Buffer.from([13, 10, 13, 10, 0, 255, 13, 10]))).toBe(true)
})
