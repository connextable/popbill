import { mockClient } from '../client'
import * as api from '@/services/home-tax-cashbill'
const CORP = '1234567890'
const JOB = '026091614000000002'
const BUSINESS = { businessNumber: CORP }
const JOB_INPUT = { ...BUSINESS, jobId: JOB }
const OK = { code: 1, message: '처리 완료' }
it.each([
  { jobState: 1, errorCode: 1, succeeded: false },
  { jobState: 2, errorCode: 1, succeeded: false },
  { jobState: 3, errorCode: -14100001, succeeded: false },
  { jobState: '3', errorCode: 1, succeeded: true },
  { jobState: '3', errorCode: '1', succeeded: true },
  { jobState: ' 3 ', errorCode: ' 1 ', succeeded: true },
  { jobState: 3, errorCode: '-14100001', succeeded: false },
  { jobState: 3, errorCode: '', succeeded: false },
  { jobState: 3, errorCode: null, succeeded: false },
  { jobState: 3, errorCode: 'future-result', succeeded: false },
  { jobState: 3, errorCode: '9007199254740993', succeeded: false },
])('separates collection completion from success $jobState/$errorCode', async ({ jobState, errorCode, succeeded }) => {
  const { client } = mockClient([{ jobID: JOB, jobState, errorCode, errorReason: 'detail' }])
  expect(await api.getCollectionJobState(client, JOB_INPUT)).toMatchObject({
    stateCode: Number(jobState),
    resultCode: errorCode,
    resultMessage: 'detail',
    collectionSucceeded: succeeded,
  })
})

it('accepts the documented search response without an operation message', async () => {
  const { client } = mockClient([{ code: 1, list: [] }])
  await expect(api.searchCashbills(client, JOB_INPUT)).resolves.toMatchObject({ code: 1, message: undefined, receipts: [] })
})

it.each([0, 1.5, Number.NaN])('rejects invalid page sizes before HTTP: %s', async (pageSize) => {
  const { client, calls } = mockClient([])
  await expect(api.searchCashbills(client, { ...JOB_INPUT, pageSize })).rejects.toMatchObject({
    operation: 'homeTaxCashbill.searchCashbills',
    stage: 'validate_input',
  })
  expect(calls).toHaveLength(0)
})
it('leaves additional filter values and provider page limits to the provider', async () => {
  const { client, calls } = mockClient([{ ...OK, list: [] }])
  await api.searchCashbills(client, { ...JOB_INPUT, tradeTypes: ['NEXT'], tradeUsages: ['NEXT'], sortOrder: 'NEXT', pageSize: 1001 })
  expect(calls[1]?.url).toContain('NEXT')
  expect(calls[1]?.url).toContain('1001')
})
it.each(['', null, 'future-state', '9007199254740993'])('preserves provider state values without manufacturing codes: %j', async (jobState) => {
  const { client } = mockClient([{ jobID: JOB, jobState, errorCode: 1 }])
  await expect(api.getCollectionJobState(client, JOB_INPUT)).resolves.toMatchObject({ stateCode: jobState, collectionSucceeded: false })
})
it('preserves blank, nullable and future classification codes', async () => {
  const { client } = mockClient([{ ...OK, list: [{ franchiseCorpType: '', identityNumType: null, deductionType: 'NEXT' }] }])
  await expect(api.searchCashbills(client, JOB_INPUT)).resolves.toMatchObject({
    receipts: [{ franchiseBusinessTypeCode: '', identityNumberTypeCode: null, deductionTypeCode: 'NEXT' }],
  })
})

it.each([
  { startDate: '20260230', endDate: '20260301' },
  { startDate: '20260902', endDate: '20260901' },
])('rejects invalid collection dates before HTTP', async ({ startDate, endDate }) => {
  const { client, calls } = mockClient([])
  await expect(api.requestCollection(client, { ...BUSINESS, receiptDirection: 'SELL', startDate, endDate })).rejects.toMatchObject({
    stage: 'validate_input',
  })
  expect(calls).toHaveLength(0)
})
