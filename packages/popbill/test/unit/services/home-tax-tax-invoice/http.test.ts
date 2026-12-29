import { mockClient } from '../client'
import * as api from '@/services/home-tax-tax-invoice'
const businessNumber = '1234567890'
const jobId = '026091610000000001'
test.each([
  { jobState: 1, errorCode: 1, expected: false },
  { jobState: 2, errorCode: 1, expected: false },
  { jobState: 3, errorCode: -11100001, expected: false },
  { jobState: '3', errorCode: 1, expected: true },
  { jobState: '3', errorCode: '1', expected: true },
  { jobState: ' 3 ', errorCode: ' 1 ', expected: true },
  { jobState: 3, errorCode: '-11100001', expected: false },
  { jobState: 3, errorCode: '', expected: false },
  { jobState: 3, errorCode: null, expected: false },
  { jobState: 3, errorCode: 'future-result', expected: false },
  { jobState: 3, errorCode: '9007199254740993', expected: false },
])('completion alone cannot imply collection success: $jobState / $errorCode', async ({ jobState, errorCode, expected }) => {
  const { client } = mockClient([{ jobID: jobId, jobState, errorCode }])
  await expect(api.getCollectionState(client, { businessNumber, jobId })).resolves.toMatchObject({
    jobId,
    stateCode: Number(jobState),
    resultCode: errorCode,
    isSearchable: expected,
  })
})
test.each([null, ''])('accepts the documented disabled secondary authentication value %j', async (identityNumber) => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok' }])
  await api.registerDepartmentUser(client, { businessNumber, departmentUserId: 'department-user', departmentPassword: 'password', identityNumber })
  expect(calls[1]?.headers.get('X-PB-UserID')).toBe('operator')
})
test('invalid calendar dates, reversed range and invalid paging fail before HTTP', async () => {
  const { client, calls } = mockClient()
  await expect(
    api.requestCollection(client, { businessNumber, invoiceDirection: 'SELL', searchDateType: 'S', startDate: '20260230', endDate: '20260301' })
  ).rejects.toBeInstanceOf(Error)
  await expect(
    api.requestCollection(client, { businessNumber, invoiceDirection: 'SELL', searchDateType: 'S', startDate: '20260302', endDate: '20260301' })
  ).rejects.toBeInstanceOf(Error)
  await expect(api.searchTaxInvoices(client, { businessNumber, jobId, pageSize: 0 })).rejects.toBeInstanceOf(Error)
  expect(calls).toHaveLength(0)
})
test.each(['', null, 'future-state', '9007199254740993'])('preserves unrecognized or absent provider states: %j', async (jobState) => {
  const { client } = mockClient([{ jobID: jobId, jobState, errorCode: 1 }])
  await expect(api.getCollectionState(client, { businessNumber, jobId })).resolves.toMatchObject({ stateCode: jobState, isSearchable: false })
})
