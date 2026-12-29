import { test, expect } from 'vitest'
import { createPopbillClient } from '@/core'
import * as api from '@/services/tax-invoice/functions'
import { wireCases } from './wire'

wireCases('tax-invoice-w11', api)

test.each([
  ['20260706145209', '20260706145209'],
  ['2026', ''],
  ['not-a-date-123', ''],
  [undefined, ''],
])('certificate provider value %s never passes through local date formatting', async (certificateExpiration, expected) => {
  const client = createPopbillClient({
    linkId: 'id',
    secretKey: 'c2VjcmV0',
    userId: 'u',
    isTest: true,
    fetch: async (target) => {
      const url = new URL(target instanceof Request ? target.url : target)
      return url.pathname.endsWith('/Token')
        ? Response.json({ session_token: 's', expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST' })
        : Response.json({ certificateExpiration })
    },
  })
  expect(await api.getTaxCertificateExpirationDate(client, { businessNumber: '1234567890' })).toEqual({ expirationDateTime: expected })
})
