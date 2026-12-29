import { expect, test, vi } from 'vitest'
import { createPopbillClient, PopbillError } from '@/core'
import * as api from '@/services/closedown/functions'
import { checkBusinessStatus } from '@/services/closedown/operations/check-business-status'
test('one client shares credentials across direct and service imports', async () => {
  const calls: Request[] = []
  const status = { corpNum: '0001234567', state: '01', taxType: '0002', stateDate: null, typeDate: null, checkDate: '20260101' }
  const fetch = vi.fn<typeof globalThis.fetch>(async (url, init) => {
    const req = new Request(url, init)
    calls.push(req)
    if (req.url.endsWith('/Token')) return Response.json({ session_token: 's', expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST' })
    if (req.url.endsWith('Cost') || req.url.endsWith('Info')) return Response.json({ unitCost: '1.20', rateSystem: 'a', chargeMethod: 'b' })
    return Response.json(req.method === 'POST' ? [status] : status)
  })
  const client = createPopbillClient({ linkId: 'id', secretKey: 'c2VjcmV0', userId: 'u', isTest: true, fetch })
  const input = { businessNumber: '1234567890', targetBusinessNumber: status.corpNum }
  expect(checkBusinessStatus).toBe(api.checkBusinessStatus)
  await expect(checkBusinessStatus(client, input, { signal: AbortSignal.abort() })).rejects.toBeInstanceOf(PopbillError)
  await expect(api.checkBusinessStatuses(client, { ...input, targetBusinessNumbers: [] })).rejects.toMatchObject({ stage: 'validate_input' })
  expect(calls).toHaveLength(0)
  const one = await checkBusinessStatus(client, input)
  expect(one).toMatchObject({ businessNumber: status.corpNum, businessStateCode: '01', taxTypeCode: '0002', taxTypeChangedDate: null })
  expect(await api.checkBusinessStatuses(client, { ...input, targetBusinessNumbers: [status.corpNum] })).toEqual([one])
  expect(await api.getChargeInfo(client, input)).toMatchObject({ unitCost: '1.20' })
  expect(await api.getUnitCost(client, input)).toEqual({ unitCost: '1.20' })
  expect(calls).toHaveLength(5)
  expect(await calls[0]!.json()).toMatchObject({ scope: ['member', '170'] })
  expect(calls[1]!.url).toContain('/CloseDown?CN=0001234567')
  expect(calls[1]!.headers.get('x-pb-userid')).toBe('u')
  expect(await calls[2]!.json()).toEqual([status.corpNum])
  expect(calls[4]!.headers.has('x-pb-userid')).toBe(false)
})
