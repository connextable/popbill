import { mockClient } from '../client'
import * as cashbill from '@/services/cashbill'
import type { CashbillApprovalDocumentInput } from '@/services/cashbill'
import { mapCashbillDocumentOutput, mapCashbillInfo, mapCashbillBulkResult } from '@/services/cashbill/mappers/response'
const businessNumber = '1234567890'
const base = { businessNumber, managementKey: 'CASH-001' }
const document: CashbillApprovalDocumentInput = {
  managementKey: 'CASH-001',
  transactionType: '승인거래',
  usageType: '소득공제용',
  taxType: '과세',
  tradeOption: '일반',
  transactedAt: '20261103120000',
  merchant: {
    businessNumber,
    taxRegistrationIdentifier: '0001',
    companyName: '가맹점',
    chiefExecutiveOfficerName: '대표',
    address: '서울',
    telephoneNumber: '0212345678',
  },
  buyer: { identificationNumber: '0100001234', customerName: '고객', emailAddress: 'buyer@example.test', mobilePhoneNumber: '01012345678' },
  payment: { totalAmount: '001100', supplyCostAmount: '001000', taxAmount: '000100', serviceFeeAmount: '0' },
  itemName: '상품',
  orderNumber: 'ORDER-001',
  sendTextMessage: false,
}
const rawDocument = {
  mgtKey: 'CASH-001',
  tradeType: '승인거래' as const,
  tradeUsage: '소득공제용' as const,
  taxationType: '과세' as const,
  tradeOpt: '일반' as const,
  tradeDT: '20261103120000',
  franchiseCorpNum: businessNumber,
  franchiseTaxRegID: '0001',
  franchiseCorpName: '가맹점',
  franchiseCEOName: '대표',
  franchiseAddr: '서울',
  franchiseTEL: '0212345678',
  identityNum: '0100001234',
  customerName: '고객',
  email: 'buyer@example.test',
  hp: '01012345678',
  totalAmount: '001100',
  supplyCost: '001000',
  tax: '000100',
  serviceFee: '0',
  itemName: '상품',
  orderNumber: 'ORDER-001',
  smssendYN: false,
}
const ok = { code: 1, message: 'Success' }
describe('cashbill modern contracts', () => {
  it('keeps identifiers, leading zero amounts, and false flags through round-trip mapping', () => {
    expect(mapCashbillDocumentOutput(rawDocument)).toEqual(document)
    expect(
      mapCashbillInfo({
        ...rawDocument,
        itemKey: 'ITEM',
        issueDT: '20261103120000',
        regDT: '20261103115959',
        stateCode: 304,
        stateDT: '20261103120100',
        stateMemo: '완료',
        ntssendDT: '20261104000000',
        ntsresultDT: '20261104091500',
        ntsresultCode: '0000',
        ntsresultMessage: '정상',
        printYN: false,
        interOPYN: true,
      })
    ).toEqual({
      ...document,
      itemKey: 'ITEM',
      issuedAt: '20261103120000',
      registeredAt: '20261103115959',
      stateCode: 304,
      stateChangedAt: '20261103120100',
      stateMemo: '완료',
      nationalTaxServiceSentAt: '20261104000000',
      nationalTaxServiceResultReceivedAt: '20261104091500',
      nationalTaxServiceResultCode: '0000',
      nationalTaxServiceResultMessage: '정상',
      isPrinted: false,
      isIssuedThroughAPI: true,
    })
  })
  it('preserves server batch clocks and individual issue outcomes', () => {
    expect(
      mapCashbillBulkResult({
        ...ok,
        submitID: 'SUBMIT',
        txState: 2,
        submitCount: 2,
        successCount: 1,
        failCount: 1,
        txStartDT: '20261103120000',
        txEndDT: '20261103120100',
        receiptDT: '20261103115959',
        receiptID: 'RECEIPT',
        txResultCode: 1,
        issueResult: [
          { ...ok, mgtKey: 'CASH-001', confirmNum: '123456789', tradeDate: '20261103', issueDT: '20261103120001' },
          { code: -1, message: '실패', mgtKey: 'CASH-002' },
        ],
      })
    ).toEqual({
      resultCode: 1,
      resultMessage: 'Success',
      submissionIdentifier: 'SUBMIT',
      submittedCount: 2,
      successCount: 1,
      failureCount: 1,
      processingStateCode: 2,
      processingResultCode: 1,
      processingStartedAt: '20261103120000',
      processingCompletedAt: '20261103120100',
      receivedAt: '20261103115959',
      receiptIdentifier: 'RECEIPT',
      issueResults: [
        {
          resultCode: 1,
          resultMessage: 'Success',
          managementKey: 'CASH-001',
          confirmationNumber: '123456789',
          transactionDate: '20261103',
          issuedAt: '20261103120001',
        },
        { resultCode: -1, resultMessage: '실패', managementKey: 'CASH-002' },
      ],
    })
  })
  it('does not manufacture omitted response fields', () => {
    expect(mapCashbillDocumentOutput({})).toEqual({})
    expect(mapCashbillInfo({})).toEqual({})
  })
  it.each([{ pageNumber: 0 }, { pageSize: 0 }, { startDate: '20260230' }, { startDate: '20261104' }])(
    'rejects invalid search before the HTTP request: %j',
    async (invalid) => {
      const { client, calls } = mockClient()
      await expect(
        cashbill.searchCashbills(client, { businessNumber, searchDateType: 'T', startDate: '20261101', endDate: '20261103', ...invalid })
      ).rejects.toMatchObject({ stage: 'validate_input' })
      expect(calls).toHaveLength(0)
    }
  )
  it('leaves page-size limits to the provider', async () => {
    const { client, calls } = mockClient([{ ...ok, list: [] }])

    await cashbill.searchCashbills(client, { businessNumber, searchDateType: 'T', startDate: '20261101', endDate: '20261103', pageSize: 1001 })

    expect(calls[1]?.url).toContain('PerPage=1001')
  })
  const revocations = { revokeCashbill: cashbill.revokeCashbill, registerCashbillRevocation: cashbill.registerCashbillRevocation }
  it.each(['revokeCashbill', 'registerCashbillRevocation'] as const)('attributes invalid partial cancellation to %s', async (method) => {
    const { client } = mockClient()
    const input = {
      ...base,
      originalConfirmationNumber: '123456789',
      originalTransactionDate: '20261103',
      partialCancellation: true,
    } as Parameters<(typeof cashbill)[typeof method]>[1]

    await expect(revocations[method](client, input)).rejects.toMatchObject({
      operation: `cashbill.${method}`,
      stage: 'validate_input',
    })
  })
  it('preserves newly added provider processing state codes', () => {
    expect(mapCashbillBulkResult({ ...ok, txState: 99 }).processingStateCode).toBe(99)
  })
})
