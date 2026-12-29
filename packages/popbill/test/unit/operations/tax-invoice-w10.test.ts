import { expect, test } from 'vitest'
import { createPopbillClient } from '@/core'
import * as api from '@/services/tax-invoice/functions'
import { wireCases } from './wire'

wireCases('tax-invoice-w10', api)

test.each([
  ['supplier', '1'],
  ['buyer', '2'],
] as const)('maps %s to its provider print type and keeps binary views', async (printCopy, code) => {
  const calls: string[] = []
  const client = createPopbillClient({
    linkId: 'LINK',
    secretKey: 'c2VjcmV0',
    userId: 'operator',
    isTest: true,
    fetch: async (target) => {
      const url = new URL(target instanceof Request ? target.url : target)
      if (url.pathname.endsWith('/Token'))
        return Response.json({ session_token: 'session', expiration: '2099-01-01T00:00:00Z', serviceID: 'POPBILL_TEST' })
      calls.push(url.search)
      return new Response(new Uint8Array([37, 0, 255]))
    },
  })
  const { fileData } = await api.downloadInvoicePDF(client, {
    businessNumber: '1234567890',
    invoiceDocumentKeyType: 'SELL',
    invoiceManagementKey: 'KEY',
    printCopy,
  })
  expect(calls).toEqual(['?PDF&PdfInvoiceType=' + code])
  expect(fileData).toEqual(new Uint8Array([37, 0, 255]))
  expect(Buffer.isBuffer(fileData)).toBe(false)
})
