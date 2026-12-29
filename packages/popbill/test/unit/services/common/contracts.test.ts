import { mockClient } from '../client'
import * as common from '@/services/common'
const businessNumber = '1234567890'
const business = { businessNumber }
const page = { resultCode: 1, totalCount: 1, pageNumber: 2, pageSize: 20, pageCount: 3 }
const rawPage = { code: 1, total: 1, pageNum: 2, perPage: 20, pageCount: 3 }
const history = { ...business, startDate: '20260101', endDate: '20260131', pageNumber: 2, pageSize: 20 }
it.each([1, '1', ' 1 '])('recognizes numeric success codes without rewriting the provider result: %j', async (code) => {
  const member = mockClient([{ code, message: '성공' }])
  await expect(common.checkMemberRegistration(member.client, business)).resolves.toEqual({ resultCode: code, resultMessage: '성공', isMember: true })

  const userId = mockClient([{ code, message: '성공' }])
  await expect(common.checkUserIdUsage(userId.client, { userId: 'checked-user' })).resolves.toEqual({
    resultCode: code,
    resultMessage: '성공',
    isInUse: true,
  })
})

it.each([true, null, '', 'future-code', '1.5'])('does not infer a successful membership from an unknown code: %j', async (code) => {
  const { client } = mockClient([{ code, message: '원본 응답' }])
  await expect(common.checkMemberRegistration(client, business)).resolves.toEqual({ resultCode: code, resultMessage: '원본 응답', isMember: false })
})
it('validates calendar dates and positive integer pagination before starting HTTP', async () => {
  const { calls, client } = mockClient([{}])
  await expect(common.getPointPaymentHistory(client, { ...history, startDate: '20260230' })).rejects.toMatchObject({ stage: 'validate_input' })
  await expect(common.getPointPaymentHistory(client, { ...history, startDate: '09991231' })).rejects.toMatchObject({ stage: 'validate_input' })
  await expect(common.getPointPaymentHistory(client, { ...history, pageSize: 0 })).rejects.toMatchObject({ stage: 'validate_input' })
  await expect(common.getPointPaymentHistory(client, { ...history, pageNumber: 1.5 })).rejects.toMatchObject({ stage: 'validate_input' })
  expect(calls).toHaveLength(0)
})
it('leaves the provider page-size limit to the API', async () => {
  const { calls, client } = mockClient([{ ...rawPage, list: [] }])
  await expect(common.getPointPaymentHistory(client, { ...history, pageSize: 1001 })).resolves.toMatchObject({ items: [] })
  expect(calls[1]?.url).toContain('PerPage=1001')
})
it('preserves the history message and service user ID from the official HTTP example', async () => {
  const { client } = mockClient([
    {
      ...rawPage,
      message: '검색 완료',
      list: [
        {
          itemCode: 159,
          serviceUserID: '025070000083',
          userID: 'testkorea',
          userName: '담당자명',
          txPoint: '9007199254740993.123',
          balance: '0.00',
          txType: 41,
          txDT: '20260916151124',
        },
      ],
    },
  ])
  await expect(common.getPointUseHistory(client, history)).resolves.toEqual({
    ...page,
    resultMessage: '검색 완료',
    items: [
      {
        serviceCode: 159,
        serviceUserId: '025070000083',
        userId: 'testkorea',
        userName: '담당자명',
        transactionPoints: '9007199254740993.123',
        remainingPoints: '0.00',
        transactionTypeCode: 41,
        transactedAt: '20260916151124',
      },
    ],
  })
})
