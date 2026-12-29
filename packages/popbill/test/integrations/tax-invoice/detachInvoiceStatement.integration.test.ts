import { attachInvoiceStatement, detachInvoiceStatement } from '@/services/tax-invoice'
import { describeTaxInvoiceIntegration } from './integration-context'
import * as testkit from './method-testkit'

describeTaxInvoiceIntegration('popbill tax-invoice integration: detachInvoiceStatement', () => {
  test('detachInvoiceStatement succeeds', async () => {
    const context = testkit.createTaxInvoiceMethodContext()
    const managementKey = await testkit.createDraftInvoice(context, 'DST')

    testkit.expectApiSuccess(
      await attachInvoiceStatement(context.client, {
        businessNumber: context.businessNumber,
        invoiceDocumentKeyType: context.invoiceDocumentKeyType,
        invoiceManagementKey: managementKey,
        statementItemCode: context.env.statementItemCode,
        statementManagementKey: context.env.statementManagementKey,
      })
    )

    testkit.expectApiSuccess(
      await detachInvoiceStatement(context.client, {
        businessNumber: context.businessNumber,
        invoiceDocumentKeyType: context.invoiceDocumentKeyType,
        invoiceManagementKey: managementKey,
        statementItemCode: context.env.statementItemCode,
        statementManagementKey: context.env.statementManagementKey,
      })
    )
  }, 180_000)
})
