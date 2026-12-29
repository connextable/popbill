import { mockClient } from '../client'
import * as api from '@/services/fax'

const businessNumber = '1234567890'
const raw = {
  state: 3,
  result: 0,
  sendNum: '0211111111',
  receiveNum: '0222222222',
  receiveNumType: '일반' as const,
  receiveName: '고객',
  successPageCnt: 0,
  requestNum: 'REQ-1',
  receiptNum: 'RECEIPT-1',
  reserveDT: null,
  tiffFileSize: '0',
  fileNames: ['sample.txt'],
}

test.each(['getFaxResultsByReceipt', 'getFaxResultsByRequest'] as const)(
  '%s maps codes, nulls and decimal strings without losing zero',
  async (method) => {
    const { client } = mockClient([[raw]])
    const value =
      method === 'getFaxResultsByReceipt'
        ? await api.getFaxResultsByReceipt(client, { businessNumber, receiptNumber: 'RECEIPT-1' })
        : await api.getFaxResultsByRequest(client, { businessNumber, requestNumber: 'REQ-1' })
    expect(value).toMatchObject([
      {
        stateCode: 3,
        resultCode: 0,
        recipientPhoneNumber: '0222222222',
        recipientName: '고객',
        successfulPageCount: 0,
        convertedFileSize: '0',
        scheduledAt: undefined,
        fileNames: ['sample.txt'],
      },
    ])
  }
)
test.each([
  { startDate: '20260230', endDate: '20260301' },
  { startDate: '20261103', endDate: '20261101' },
  { startDate: '20261101', endDate: '20261103', pageNumber: 0 },
  { startDate: '20261101', endDate: '20261103', pageSize: 0 },
])('rejects invalid search before HTTP', async (range) => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok', list: [] }])
  await expect(api.searchFaxes(client, { businessNumber, ...range })).rejects.toMatchObject({ operation: 'fax.searchFaxes' })
  expect(calls).toHaveLength(0)
})
test('forwards provider state extensions and pagination limits to the provider', async () => {
  const { client, calls } = mockClient([{ code: 1, message: 'ok', list: [] }])
  await api.searchFaxes(client, { businessNumber, startDate: '20261101', endDate: '20261103', stateCodes: ['6'], pageSize: 1001 })
  expect(calls[1]?.url).toContain('1001')
})
