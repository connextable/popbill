import { getInvoiceDetailInfo } from '@/services/tax-invoice'
import { describeTaxInvoiceIntegration } from './integration-context'
import * as testkit from './method-testkit'

describeTaxInvoiceIntegration('popbill tax-invoice integration: getInvoiceDetailInfo', () => {
  test('getInvoiceDetailInfo succeeds', async () => {
    const context = testkit.createTaxInvoiceMethodContext()
    const managementKey = await testkit.createDraftInvoice(context, 'GDI')

    const response = await getInvoiceDetailInfo(context.client, {
      businessNumber: context.businessNumber,
      invoiceDocumentKeyType: context.invoiceDocumentKeyType,
      invoiceManagementKey: managementKey,
    })

    expect(typeof response).toBe('object')
  }, 180_000)
})
