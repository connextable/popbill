import * as invoice from '@/services/tax-invoice'
import {
  registerStatement,
  getStatementInfo,
  updateStatement,
  getStatementDetailInfo,
  issueStatement,
  getStatementViewURL,
  cancelIssuedStatement,
  deleteStatement,
  checkStatementManagementKeyInUse,
  issueStatementImmediately,
  StatementItemCodes,
} from '@/services/statement'
import {
  createStatementDocument,
  createStatementIntegrationContext,
  describeStatementIntegration,
  withOwnedDraftInvoice,
  withOwnedStatement,
} from './integration-context'

describeStatementIntegration('popbill statement real integration', () => {
  test('registers, updates, issues, reads, cancels and deletes an owned statement', async () => {
    const context = createStatementIntegrationContext()
    await withOwnedStatement(context, async (managementKey) => {
      const key = { businessNumber: context.businessNumber, documentTypeCode: StatementItemCodes.TradeStatement, managementKey }
      const document = createStatementDocument(context, managementKey)
      expect((await registerStatement(context.client, { businessNumber: context.businessNumber, document })).resultCode).toBe(1)
      expect((await getStatementInfo(context.client, key)).stateCode).toBe(100)
      expect(
        (await updateStatement(context.client, { ...key, document: { ...document, remarkOne: 'updated integration statement' } })).resultCode
      ).toBe(1)
      expect((await getStatementDetailInfo(context.client, key)).remarkOne).toBe('updated integration statement')
      expect((await issueStatement(context.client, { ...key, historyMemo: 'integration issue' })).resultCode).toBe(1)
      expect((await getStatementViewURL(context.client, key)).accessUrl).toMatch(/^https?:\/\//)
      expect((await getStatementInfo(context.client, key)).managementKey).toBe(managementKey)
      expect((await cancelIssuedStatement(context.client, { ...key, historyMemo: 'integration cancel' })).resultCode).toBe(1)
      expect((await getStatementInfo(context.client, key)).stateCode).toBe(500)
      expect((await deleteStatement(context.client, key)).resultCode).toBe(1)
      expect((await checkStatementManagementKeyInUse(context.client, key)).isInUse).toBe(false)
    })
  }, 180_000)

  test('issues immediately and connects the created statement to a tax invoice', async () => {
    const context = createStatementIntegrationContext()
    await withOwnedStatement(context, async (managementKey) => {
      const document = createStatementDocument(context, managementKey)
      const issued = await issueStatementImmediately(context.client, { businessNumber: context.businessNumber, document })
      expect(issued.resultCode).toBe(1)
      expect(issued.documentNumber).toBeTruthy()
      expect(
        (
          await getStatementInfo(context.client, {
            businessNumber: context.businessNumber,
            documentTypeCode: StatementItemCodes.TradeStatement,
            managementKey,
          })
        ).stateCode,
        'Enable automatic acceptance in the sandbox statement settings before running the attachment test'
      ).toBe(300)
      await withOwnedDraftInvoice(context, `${managementKey.slice(0, 22)}TI`, async (invoiceKey) => {
        expect(
          (
            await invoice.registerInvoice(context.client, {
              businessNumber: context.businessNumber,
              taxInvoiceDocument: {
                writtenDate: document.writtenDate,
                chargeDirection: '정과금',
                issueType: '정발행',
                purposeType: '청구',
                taxType: '과세',
                supplier: { ...document.sender, managementKey: invoiceKey.invoiceManagementKey },
                buyer: { ...document.receiver, recipientType: '사업자' },
                paymentSummary: document.paymentSummary,
                lineItems: document.lineItems,
              },
            })
          ).resultCode
        ).toBe(1)
        const attachment = { ...invoiceKey, statementItemCode: StatementItemCodes.TradeStatement, statementManagementKey: managementKey }
        expect((await invoice.attachInvoiceStatement(context.client, attachment)).resultCode).toBe(1)
        expect((await invoice.detachInvoiceStatement(context.client, attachment)).resultCode).toBe(1)
      })
    })
  }, 180_000)
})
