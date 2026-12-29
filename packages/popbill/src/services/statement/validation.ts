import * as types from './types'
import { invalid as inputError } from '@/core/error'
import { isValidCalendarDate8 } from '@connextable/popbill-utils'
export function normalizeSearchRequest(request: types.SearchStatementsInput): {
  startDate: string
  endDate: string
  sortOrder: types.StatementSortOrder
  pageNumber: number
  pageSize: number
} {
  const fail = (message: string): never => {
    throw inputError(message)
  }
  if (!Object.values(types.StatementDateType).includes(request.searchDateType)) fail('searchDateType이 올바르지 않습니다.')
  const startDate = normalizeDate(request.startDate, 'startDate', fail)
  const endDate = normalizeDate(request.endDate, 'endDate', fail)
  if (startDate > endDate) fail('startDate는 endDate 이후일 수 없습니다.')
  if (
    request.stateCodes !== undefined &&
    (!Array.isArray(request.stateCodes) || request.stateCodes.some((code) => typeof code !== 'string' || !/^\d[\d*][\d*]$/.test(code)))
  ) {
    fail('stateCodes는 숫자 3자리 또는 와일드카드 상태코드 배열이어야 합니다.')
  }
  if (
    request.documentTypeCodes !== undefined &&
    (!Array.isArray(request.documentTypeCodes) || request.documentTypeCodes.some((code) => !Object.values(types.StatementItemCodes).includes(code)))
  ) {
    fail('documentTypeCodes가 올바르지 않습니다.')
  }
  const sortOrder = request.sortOrder ?? types.StatementSortOrder.Descending
  if (!Object.values(types.StatementSortOrder).includes(sortOrder)) fail('sortOrder가 올바르지 않습니다.')
  const pageNumber = request.pageNumber ?? 1
  const pageSize = request.pageSize ?? 100
  if (!Number.isInteger(pageNumber) || pageNumber < 1) fail('pageNumber는 1 이상의 정수여야 합니다.')
  if (!Number.isInteger(pageSize) || pageSize < 1) fail('pageSize는 1 이상의 정수여야 합니다.')
  return { startDate, endDate, sortOrder, pageNumber, pageSize }
}
function normalizeDate(value: string, field: string, fail: (message: string) => never): string {
  if (typeof value !== 'string') fail(`${field}는 yyyyMMdd 형식이어야 합니다.`)
  const normalized = value.trim()
  if (!/^\d{8}$/.test(normalized)) fail(`${field}는 yyyyMMdd 형식이어야 합니다.`)
  if (!isValidCalendarDate8(normalized)) fail(`${field}가 유효한 날짜가 아닙니다.`)
  return normalized
}
