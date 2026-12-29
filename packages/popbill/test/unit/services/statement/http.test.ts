import { mockClient } from '../client'
import * as api from '@/services/statement'
import { PopbillErrorStage, PopbillErrorType } from '@/index'
const BUSINESS_NUMBER = '1234567890'
test.each([
  { field: 'searchDateType', value: 'X' },
  { field: 'startDate', value: '20260230' },
  { field: 'startDate', value: '20261103' },
  { field: 'stateCodes', value: ['**3'] },
  { field: 'documentTypeCodes', value: [999] },
  { field: 'sortOrder', value: 'X' },
  { field: 'pageNumber', value: 0 },
  { field: 'pageSize', value: 0 },
])('rejects invalid search $field=$value before reaching HTTP', async ({ field, value }) => {
  const { client, calls } = mockClient()
  const input = {
    businessNumber: BUSINESS_NUMBER,
    searchDateType: 'W',
    startDate: '20261101',
    endDate: '20261102',
    [field]: value,
  } as Parameters<typeof api.searchStatements>[1]

  await expect(api.searchStatements(client, input)).rejects.toMatchObject({
    type: PopbillErrorType.InputValidation,
    stage: PopbillErrorStage.ValidateInput,
    operation: 'statement.searchStatements',
  })
  expect(calls).toHaveLength(0)
})
