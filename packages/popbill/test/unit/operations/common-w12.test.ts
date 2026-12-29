import { expect, test, vi } from 'vitest'
import { createPopbillClient } from '@/core'
import { checkBusinessStatus } from '@/services/closedown'
import * as api from '@/services/common'
import { wireCases } from './wire'

wireCases('common-w12', api)

test.each([1, '1', 0, '01'])('only confirmed withdrawal %s invalidates all scopes of the member', async (code) => {
  let tokens = 0
  const client = createPopbillClient({
    linkId: 'LINK',
    secretKey: 'c2VjcmV0',
    userId: 'operator',
    isTest: true,
    fetch: async (target) => {
      const { pathname } = new URL(target instanceof Request ? target.url : target)
      if (pathname.endsWith('/Token'))
        return Response.json({ session_token: String(++tokens), expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST' })
      return Response.json({ code, message: 'ok', remainPoint: '1.50' })
    },
  })
  const member = { businessNumber: '1234567890', targetBusinessNumber: '0001234567' }
  const other = { ...member, businessNumber: '0000000001' }
  async function load() {
    await checkBusinessStatus(client, member)
    await checkBusinessStatus(client, other)
    await api.getPartnerPointBalance(client, member)
    await api.getMemberPointChargeURL(client, member)
  }
  await load()
  expect(tokens).toBe(4)
  await api.quitMember(client, { ...member, reason: 'fixture' })
  await load()
  expect(tokens).toBe(code === 1 || code === '1' ? 7 : 4)
})

test('rejects malformed business numbers before anonymous membership requests', async () => {
  const fetch = vi.fn<typeof globalThis.fetch>()
  const client = createPopbillClient({ linkId: 'LINK', secretKey: 'c2VjcmV0', userId: 'operator', isTest: true, fetch })
  const form = {
    userId: 'fixture',
    password: 'fixture',
    company: { companyName: 'fixture', chiefExecutiveOfficerName: 'fixture', address: 'fixture', businessType: 'fixture', businessClass: 'fixture' },
    contactName: 'fixture',
    contactPhoneNumber: '01012345678',
    contactEmailAddress: 'test@example.invalid',
  }
  for (const businessNumber of ['', '  ', undefined as unknown as string, 123 as unknown as string]) {
    await expect(api.checkMemberRegistration(client, { businessNumber })).rejects.toMatchObject({ stage: 'validate_input' })
    await expect(api.registerMember(client, { ...form, businessNumber })).rejects.toMatchObject({ stage: 'validate_input' })
  }
  expect(fetch).not.toHaveBeenCalled()
})
