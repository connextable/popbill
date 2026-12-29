import type * as Types from './types'
import { invalid as inputError } from '@/core/error'
import { isValidCalendarDate8 } from '@connextable/popbill-utils'
export function invalid(message: string, _method: string): never {
  throw inputError(message)
}
export function validatePage(request: Types.CommonPageInput, method: string): void {
  if (request.pageNumber !== undefined && (!Number.isInteger(request.pageNumber) || request.pageNumber < 1))
    invalid('pageNumber는 1 이상의 정수여야 합니다.', method)
  if (request.pageSize !== undefined && (!Number.isInteger(request.pageSize) || request.pageSize < 1))
    invalid('pageSize는 1 이상의 정수여야 합니다.', method)
}
export function validateHistory(request: Types.CommonHistoryInput, method: string): void {
  validatePage(request, method)
  for (const date of [request.startDate, request.endDate]) {
    if (!/^\d{8}$/.test(date)) invalid('조회일자는 yyyyMMdd 형식이어야 합니다.', method)
    // History dates previously serialized the year without leading zeroes.
    if (!isValidCalendarDate8(date) || date.startsWith('0')) invalid('유효한 조회일자를 입력해야 합니다.', method)
  }
  if (request.startDate > request.endDate) invalid('startDate는 endDate 이후일 수 없습니다.', method)
}
