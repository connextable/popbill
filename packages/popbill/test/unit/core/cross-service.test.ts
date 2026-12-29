import { getEventListeners } from 'node:events'
import { afterEach, expect, test, vi } from 'vitest'
import { createPopbillClient } from '@/core'
import { checkBusinessStatus } from '@/services/closedown'
import { getCompanyInfo, getMemberPointBalance, quitMember } from '@/services/common'
import { sendShortMessage } from '@/services/message'

const config = { linkId: 'LINK', secretKey: 'c2VjcmV0', userId: 'operator', isTest: true }
const member = { businessNumber: '1234567890', targetBusinessNumber: '0001234567' }
const sms = { ...member, senderNumber: '01012345678', recipients: [{ receiverNumber: '01012345678' }], body: 'fixture' }
function token(value: string, business = member.businessNumber) {
  return Response.json({ session_token: value, expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST', userID: business })
}
function barrier() {
  let release!: () => void
  const waiting = new Promise<void>((resolve) => {
    release = resolve
  })
  return { waiting, release }
}
function authorization(init?: RequestInit) {
  if (typeof init?.body !== 'string') throw new Error('Expected JSON token request')
  return JSON.parse(init.body) as { access_id: string; scope: string[] }
}
afterEach(() => {
  vi.useRealTimers()
})

test('only identical calls share token issuance, and cancelling a waiter leaves the other operations live', async () => {
  vi.useFakeTimers()
  const gate = barrier()
  const grants: string[] = []
  const dispatched: string[] = []
  const fetch: typeof globalThis.fetch = async (target, init) => {
    const { pathname } = new URL(target instanceof Request ? target.url : target)
    if (pathname.endsWith('/Token')) {
      const { access_id, scope } = authorization(init)
      const id = grants.push([access_id, ...scope].join('/'))
      await gate.waiting
      return token(String(id), access_id)
    }
    dispatched.push(pathname)
    return Response.json({ code: 1, message: 'ok', remainPoint: '1', corpNum: '0001234567', state: '01', corpName: 'ok', receiptNum: 'R' })
  }
  const first = createPopbillClient({ ...config, fetch })
  const second = createPopbillClient({ ...config, fetch })
  const cancel = new AbortController()
  const live = new AbortController()
  const options = { signal: live.signal }
  const stopped = checkBusinessStatus(first, member, { signal: cancel.signal })
  const others = Promise.all([
    checkBusinessStatus(first, member, options),
    getCompanyInfo(first, member, options),
    getMemberPointBalance(first, member, options),
    sendShortMessage(first, sms, options),
    checkBusinessStatus(first, { ...member, businessNumber: '9999999999' }, options),
    checkBusinessStatus(second, member, options),
  ])
  await vi.advanceTimersByTimeAsync(0)
  cancel.abort('caller')
  await expect(stopped).rejects.toMatchObject({ stage: 'issue_token', abort: { reason: 'caller' } })
  expect(dispatched).toEqual([])
  gate.release()
  await others
  expect(grants.sort()).toEqual([
    '1234567890/member',
    '1234567890/member',
    '1234567890/member/150/151/152',
    '1234567890/member/170',
    '1234567890/member/170',
    '9999999999/member/170',
  ])
  expect(dispatched.sort()).toEqual(['/CloseDown', '/CloseDown', '/CloseDown', '/CorpInfo', '/POPBILL_TEST/Point', '/SMS'])
  for (const signal of [live.signal, cancel.signal]) expect(getEventListeners(signal, 'abort')).toHaveLength(0)
  expect(vi.getTimerCount()).toBe(0)
})

test.each([1, '1'])('withdrawal %s suppresses late issuance but preserves an already dispatched point call', async (code) => {
  vi.useFakeTimers()
  const pending = barrier()
  const dispatched = barrier()
  const point = barrier()
  const used: (string | null)[] = []
  let issued = 0
  const client = createPopbillClient({
    ...config,
    fetch: async (target, init) => {
      const { pathname } = new URL(target instanceof Request ? target.url : target)
      if (pathname.endsWith('/Token')) {
        const id = ++issued
        if (authorization(init).scope.includes('170') && id === 1) {
          await pending.waiting
          return token('stale')
        }
        return token('fresh-' + id)
      }
      if (pathname.endsWith('/Point')) {
        dispatched.release()
        await point.waiting
        return Response.json({ remainPoint: '1.25' })
      }
      if (pathname === '/CloseDown') used.push(new Headers(init?.headers).get('authorization'))
      return Response.json({ code, message: 'ok', corpNum: '0001234567', state: '01' })
    },
  })
  const stale = checkBusinessStatus(client, member)
  await vi.advanceTimersByTimeAsync(0)
  const sent = getMemberPointBalance(client, member)
  await dispatched.waiting
  await quitMember(client, { ...member, reason: 'fixture' })
  await expect(stale).rejects.toMatchObject({ stage: 'issue_token', retriable: false })
  expect(used).toEqual([])
  await checkBusinessStatus(client, member)
  pending.release()
  point.release()
  await expect(sent).resolves.toEqual({ remainingPoints: '1.25' })
  await checkBusinessStatus(client, member)
  await getMemberPointBalance(client, member)
  expect(issued).toBe(5)
  expect(used).toEqual([expect.stringContaining('fresh-4'), expect.stringContaining('fresh-4')])
  expect(vi.getTimerCount()).toBe(0)
})
