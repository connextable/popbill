import * as types from './types'
import { invalid as inputError } from '@/core/error'
import { isValidCalendarDate8 } from '@connextable/popbill-utils'
function fail(message: string, _operation: string): never {
  throw inputError(message)
}
export function validateRevocation(request: types.RegisterCashbillRevocationInput, operation: 'revokeCashbill' | 'registerCashbillRevocation'): void {
  if (request.partialCancellation && !request.payment) fail('부분 취소에는 payment가 필요합니다.', operation)
}
export function validateSearch(request: types.SearchCashbillsInput): void {
  const invalid = (message: string) => fail(message, 'searchCashbills')
  if (!Object.values(types.CashbillDateType).includes(request.searchDateType)) invalid('searchDateType이 올바르지 않습니다.')
  for (const [name, date] of [
    ['startDate', request.startDate],
    ['endDate', request.endDate],
  ]) {
    if (typeof date !== 'string' || !/^\d{8}$/.test(date)) invalid(`${name}는 yyyyMMdd 형식이어야 합니다.`)
    if (!isValidCalendarDate8(date!)) invalid(`${name}가 유효한 날짜가 아닙니다.`)
  }
  if (request.startDate > request.endDate) invalid('startDate는 endDate 이후일 수 없습니다.')
  if (request.sortOrder !== undefined && !Object.values(types.CashbillSortOrder).includes(request.sortOrder))
    invalid('sortOrder가 올바르지 않습니다.')
  if (request.pageNumber !== undefined && (!Number.isInteger(request.pageNumber) || request.pageNumber < 1))
    invalid('pageNumber는 1 이상의 정수여야 합니다.')
  if (request.pageSize !== undefined && (!Number.isInteger(request.pageSize) || request.pageSize < 1)) invalid('pageSize는 1 이상의 정수여야 합니다.')
}
