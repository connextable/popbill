import { getSealAndAttachmentRegistrationURL } from '@/services/tax-invoice'
import { describeTaxInvoiceIntegration } from './integration-context'
import * as testkit from './method-testkit'

describeTaxInvoiceIntegration('popbill tax-invoice integration: getSealAndAttachmentRegistrationURL', () => {
  test('getSealAndAttachmentRegistrationURL succeeds', async () => {
    const context = testkit.createTaxInvoiceMethodContext()
    const response = await getSealAndAttachmentRegistrationURL(context.client, {
      businessNumber: context.businessNumber,
    })

    expect(typeof response.accessUrl).toBe('string')
    expect(response.accessUrl.startsWith('http')).toBe(true)
  }, 180_000)
})
