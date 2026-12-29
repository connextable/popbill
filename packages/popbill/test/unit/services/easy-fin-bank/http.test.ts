import { mockClient } from '../client'
import * as api from '@/services/easy-fin-bank'
import { mapCollectionStatus } from '@/services/easy-fin-bank/mappers/response'
import type { EasyFinBankJobStateApiModel } from '@connextable/popbill-spec'
const businessNumber = '1234567890'
const accountRef = { businessNumber, bankCode: '0004', accountNumber: '0123456789' }
const collectionId = '202611030000000001'
const ok = { code: 1, message: 'OK' }
it.each([
  [0, 1, false],
  ['1', 1, false],
  [2, 1, false],
  [3, -18000001, false],
  ['3', 1, true],
  [3, 1, true],
  ['3', '1', true],
  [' 3 ', ' 1 ', true],
  [3, '-18000001', false],
  [3, '', false],
  [3, null, false],
  [3, 'future-result', false],
  [3, '9007199254740993', false],
] as const)('keeps completion %s distinct from successful collection (result %s)', (jobState, errorCode, expected) => {
  const state: EasyFinBankJobStateApiModel = {
    jobID: collectionId,
    jobState,
    startDate: '20261101',
    endDate: '20261103',
    errorCode,
    errorReason: expected ? '' : '계좌 인증 실패',
    jobStartDT: '20261103100000',
    jobEndDT: '',
    regDT: '20261103095900',
  }
  expect(mapCollectionStatus(state)).toEqual({
    collectionId,
    stateCode: Number(jobState),
    startDate: '20261101',
    endDate: '20261103',
    resultCode: errorCode,
    resultMessage: state.errorReason,
    startedAt: '20261103100000',
    completedAt: '',
    requestedAt: '20261103095900',
    isSuccessful: expected,
  })
})
it('preserves amount strings, bank remarks, and paging when mapping transactions', async () => {
  const { client } = mockClient([
    {
      ...ok,
      total: 1,
      perPage: 1000,
      pageNum: 2,
      pageCount: 2,
      lastScrapDT: '20261103120000',
      balance: '9007199254740993.50',
      list: [
        {
          tid: 'TID',
          trdate: '20261103',
          trserial: 0,
          trdt: '20261103115959',
          accIn: '00000.00',
          accOut: '9007199254740993.50',
          balance: '0',
          remark1: '입금자',
          remark2: '',
          remark3: '거래구분',
          remark4: '지점',
          regDT: '20261103120000',
          memo: '확인',
        },
      ],
    },
  ])
  const filters = Object.freeze(['I', 'O'] as const)
  const result = await api.searchTransactions(client, {
    businessNumber,
    collectionId,
    transactionTypes: [...filters],
    queryText: '입금자',
    pageNumber: 2,
    pageSize: 1000,
    sortOrder: 'A',
  })
  expect(result).toEqual({
    ...ok,
    totalCount: 1,
    pageSize: 1000,
    pageNumber: 2,
    pageCount: 2,
    lastCollectedAt: '20261103120000',
    balance: '9007199254740993.50',
    transactions: [
      {
        transactionId: 'TID',
        transactionDate: '20261103',
        transactionSequence: 0,
        transactedAt: '20261103115959',
        depositAmount: '00000.00',
        withdrawalAmount: '9007199254740993.50',
        balance: '0',
        remark1: '입금자',
        remark2: '',
        remark3: '거래구분',
        remark4: '지점',
        registeredAt: '20261103120000',
        memo: '확인',
      },
    ],
  })
})

it.each(['', null, 'future-state', '9007199254740993'])('preserves unknown collection state values: %j', (jobState) => {
  const state: EasyFinBankJobStateApiModel = {
    jobID: collectionId,
    jobState,
    startDate: '20261101',
    endDate: '20261103',
    errorCode: 1,
    errorReason: '',
    jobStartDT: '',
    jobEndDT: '',
    regDT: '20261103095900',
  }
  expect(mapCollectionStatus(state)).toMatchObject({ stateCode: jobState, isSuccessful: false })
})

it('maps account and subscription states without losing false flags', async () => {
  const raw = {
    referenceID: 'REF',
    contractDT: '20261101000000',
    useEndDate: '20261130',
    baseDate: 5,
    state: 1,
    closeRequestYN: false,
    useRestrictYN: false,
    closeOnExpired: true,
    unPaidYN: false,
  }
  const { client } = mockClient([
    raw,
    {
      ...raw,
      bankCode: '0004',
      accountNumber: '0123456789',
      accountName: '운영',
      accountType: '법인',
      contractState: 2,
      regDT: '20261101000000',
      memo: '',
    },
  ])
  await expect(api.getSubscriptionStatus(client, accountRef)).resolves.toEqual({
    accountReferenceId: 'REF',
    startedAt: '20261101000000',
    expiresOn: '20261130',
    renewalDay: 5,
    stateCode: 1,
    isClosureRequested: false,
    isUseRestricted: false,
    closesOnExpiration: true,
    hasUnpaidBalance: false,
  })
  await expect(api.getBankAccount(client, accountRef)).resolves.toMatchObject({
    bankCode: '0004',
    accountNumber: '0123456789',
    accountStateCode: 1,
    subscriptionStateCode: 2,
    isClosureRequested: false,
    isUseRestricted: false,
    hasUnpaidBalance: false,
  })
})
