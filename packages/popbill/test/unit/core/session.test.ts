import { expect, test, vi } from 'vitest'
import { createPopbillClient, getState } from '@/core/client'
import { getSession } from '@/core/session'
const config = { linkId: ' id ', userId: ' operator ', secretKey: 'c2VjcmV0', isTest: true }
const token = (session_token: string) =>
  Response.json({ session_token, expiration: '2099-06-01T00:00:00Z', serviceID: 'POPBILL_TEST', userID: '1234567890' })
test('normalizes once, has no exposed state and constructs no transports eagerly', () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
  const options = { ...config, fetch }
  const client = createPopbillClient(options)
  options.userId = 'other'
  expect(getState(client).config.userId).toBe('operator')
  expect(getState(client).session).toBeUndefined()
  expect(fetch).not.toHaveBeenCalled()
  expect(Object.keys(client)).toEqual([])
  expect(() => getState({ ...client })).toThrow(TypeError)
  for (const timeout of [0, 1.1, 2147483648, NaN])
    expect(() => createPopbillClient({ ...config, requestTimeoutMs: timeout })).toThrow('requestTimeoutMs')
})

test('joins only identical authority, purpose and business keys', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>(async (url) => (new Request(url).url.endsWith('/Token') ? token('ok') : Response.json({})))
  const session = getSession(getState(createPopbillClient({ ...config, fetch, useStaticIp: true, useGaIp: true })))
  const api = session.api(['member', '170'])
  expect(api).toBe(session.api(['170', 'member', '170']))
  const input = { uri: '/test', corpNum: '1234567890' }
  await Promise.all([
    api.requestJson(input),
    api.requestJson(input),
    api.requestJson({ ...input, corpNum: '0000000001' }),
    session.api(['member']).requestJson(input),
    session.points.getToken(input.corpNum),
  ])
  expect(fetch.mock.calls.filter(([u]) => new Request(u).url.endsWith('/Token'))).toHaveLength(4)
  expect(fetch.mock.calls.some(([u]) => new Request(u).url.includes('ga-'))).toBe(true)
  session.invalidate(input.corpNum)
  await api.requestJson(input)
  await session.points.getToken(input.corpNum)
  expect(fetch.mock.calls.filter(([u]) => new Request(u).url.endsWith('/Token'))).toHaveLength(6)
})

test('invalidation suppresses both pending and acquired tokens before dispatch', async () => {
  let resolve!: (r: Response) => void
  const fetch = vi.fn<typeof globalThis.fetch>(
    () =>
      new Promise((r) => {
        resolve = r
      })
  )
  const session = getSession(getState(createPopbillClient({ ...config, fetch })))
  const id = '1234567890'
  const issued = session.guarded(id, undefined, (opts) => session.api(['member']).requestJson({ ...opts, corpNum: id, uri: '/test' }))
  session.invalidate(id)
  await expect(issued).rejects.toMatchObject({ requestStage: 'issue_token' })
  resolve?.(token('stale'))
  await expect(
    session.guarded(id, undefined, async ({ beforeSend }) => {
      session.invalidate(id)
      beforeSend()
    })
  ).rejects.toMatchObject({ requestStage: 'issue_token' })
  expect(fetch.mock.calls.filter(([u]) => new Request(u).url.endsWith('/test'))).toHaveLength(0)
})
