import { mockClient } from '../client'
import * as api from '@/services/tax-invoice'
import { PopbillErrorStage, PopbillErrorType } from '@/index'
import type { TaxInvoiceEmailTypes, TaxInvoiceStatementItemCodes } from '@/services/tax-invoice'
const BUSINESS_NUMBER = '1234567890'
const BASE_DOCUMENT_INPUT = { businessNumber: BUSINESS_NUMBER, invoiceDocumentKeyType: 'SELL', invoiceManagementKey: 'INV-1' } as const
const SEARCH_INPUT: Parameters<typeof api.searchInvoices>[1] = {
  invoiceDocumentKeyType: 'SELL',
  searchDateType: 'R',
  startDate: '20260101',
  endDate: '20260101',
  invoiceStateCodes: ['3**'],
  invoiceTypeCodes: ['N'],
  taxationTypeCodes: ['T'],
  lateIssueOnly: true,
  sortOrder: 'D',
  pageNumber: 1,
  pageSize: 1,
  businessNumber: '1234567890',
}
test.each([
  { field: 'closeDownStateCodes', value: ['X'] },
  { field: 'sortOrder', value: 'X' },
  { field: 'taxationTypeCodes', value: ['Q'] },
])('rejects invalid $field before starting HTTP', async ({ field, value }) => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok', list: [] }])
  const invalidSearchInput = { ...SEARCH_INPUT, [field]: value } as Parameters<typeof api.searchInvoices>[1]

  await expect(api.searchInvoices(client, invalidSearchInput)).rejects.toMatchObject({
    code: -99999999,
    type: PopbillErrorType.InputValidation,
    stage: PopbillErrorStage.ValidateInput,
    operation: 'taxInvoice.searchInvoices',
  })

  expect(calls).toHaveLength(0)
})

test('normalizes Date inputs to KST and leaves omitted search filters unset', async () => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok', list: [] }])

  await api.searchInvoices(client, {
    ...SEARCH_INPUT,
    startDate: new Date('2026-01-31T15:00:00.000Z'),
    endDate: new Date('2026-02-28T15:00:00.000Z'),
  })

  const query = new URL(calls[1]!.url).searchParams
  expect(query.get('SDate')).toBe('20260201')
  expect(query.get('EDate')).toBe('20260301')
  expect(query.has('QString')).toBe(false)
})

test('throws input validation error when emailType is invalid', async () => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok', list: [] }])

  await expect(
    api.updateEmailSendSettings(client, {
      businessNumber: BUSINESS_NUMBER,
      emailType: 'INVALID' as unknown as (typeof TaxInvoiceEmailTypes)[keyof typeof TaxInvoiceEmailTypes],
      sendEnabled: true,
    })
  ).rejects.toMatchObject({
    code: -99999999,
    type: PopbillErrorType.InputValidation,
    stage: PopbillErrorStage.ValidateInput,
    operation: 'taxInvoice.updateEmailSendSettings',
  })

  expect(calls).toHaveLength(0)
})

test('throws input validation error when statementItemCode is invalid', async () => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok', list: [] }])

  await expect(
    api.attachInvoiceStatement(client, {
      ...BASE_DOCUMENT_INPUT,
      statementItemCode: 999 as unknown as (typeof TaxInvoiceStatementItemCodes)[keyof typeof TaxInvoiceStatementItemCodes],
      statementManagementKey: 'STMT-1',
    })
  ).rejects.toMatchObject({
    code: -99999999,
    type: PopbillErrorType.InputValidation,
    stage: PopbillErrorStage.ValidateInput,
    operation: 'taxInvoice.attachInvoiceStatement',
  })

  expect(calls).toHaveLength(0)
})

test('rejects an invalid print copy before network I/O', async () => {
  const { client, calls } = mockClient()
  await expect(api.downloadInvoicePDF(client, { ...BASE_DOCUMENT_INPUT, printCopy: 'invalid' as 'buyer' })).rejects.toMatchObject({
    stage: 'validate_input',
  })
  expect(calls).toHaveLength(0)
})
