import { isValidCalendarDate8 } from '@connextable/popbill-utils'
import { mapFaxSearchResult } from '../mappers/response'
import type { SearchFaxesInput } from '../types'
import { invalid } from '@/core/error'
import type * as Spec from '@connextable/popbill-spec'
import { validateSearchDate } from '@/core/validation'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

function normalizeSearch(input: SearchFaxesInput) {
  const fail = (message: string): never => {
    throw invalid(message)
  }
  const date = (value: string, field: string): string => {
    if (typeof value !== 'string' || !/^\d{8}$/.test(value.trim())) return fail(`${field}는 yyyyMMdd 형식이어야 합니다.`)
    const normalized = value.trim()
    if (!isValidCalendarDate8(normalized)) return fail(`${field}가 유효한 날짜가 아닙니다.`)
    return normalized
  }
  const startDate = date(input.startDate, 'startDate'),
    endDate = date(input.endDate, 'endDate')
  if (startDate > endDate) fail('startDate는 endDate 이후일 수 없습니다.')
  const sortOrder = input.sortOrder ?? 'D',
    pageNumber = input.pageNumber ?? 1,
    pageSize = input.pageSize ?? 500
  if (sortOrder !== 'A' && sortOrder !== 'D') fail('sortOrder가 올바르지 않습니다.')
  if (!Number.isInteger(pageNumber) || pageNumber < 1) fail('pageNumber는 1 이상의 정수여야 합니다.')
  if (!Number.isInteger(pageSize) || pageSize < 1) fail('pageSize는 1 이상의 정수여야 합니다.')
  if (input.stateCodes !== undefined && (!Array.isArray(input.stateCodes) || input.stateCodes.some((state) => typeof state !== 'string')))
    fail('stateCodes가 올바르지 않습니다.')
  return { startDate, endDate, sortOrder, pageNumber, pageSize }
}

export function searchFaxes(client: PopbillClient, request: DTO.SearchFaxesInput, options?: PopbillCallOptions): Promise<DTO.FaxSearchResult> {
  return execute(client, options, 'fax.searchFaxes', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    const normalized = normalizeSearch(request)
    return mapFaxSearchResult(
      await requestSearch(
        context,
        request.businessNumber,
        normalized.startDate,
        normalized.endDate,
        request.stateCodes === undefined ? undefined : [...request.stateCodes],
        request.scheduledOnly,
        request.currentUserOnly,
        normalized.sortOrder,
        normalized.pageNumber,
        normalized.pageSize,
        request.queryText,
        userId
      )
    )
  })
}

async function requestSearch(
  context: CallContext,
  corpNum: string,
  sDate: string,
  eDate: string,
  state?: string[],
  reserveYN?: boolean,
  senderOnly?: boolean,
  order?: string,
  page?: number,
  perPage?: number,
  qString?: string,
  userId?: string
): Promise<Spec.FaxSearchResultApiModel> {
  const error =
    validateSearchDate(sDate, '시작일자가 입력되지 않았습니다.', '시작일자 유형이 올바르지 않습니다.') ??
    validateSearchDate(eDate, '종료일자가 입력되지 않았습니다.', '종료일자 유형이 올바르지 않습니다.')
  if (error) throw error
  const query = new URLSearchParams({ SDate: sDate, EDate: eDate })
  if (state?.length) query.set('State', state.join(','))
  if (reserveYN != null) query.set('ReserveYN', reserveYN ? '1' : '0')
  if (senderOnly != null) query.set('SenderOnly', senderOnly ? '1' : '0')
  if (order) query.set('Order', order)
  if (page) query.set('Page', String(page))
  if (perPage) query.set('PerPage', String(perPage))
  if (qString) query.set('QString', qString)
  return request(context, corpNum, '/FAX/Search?' + query.toString(), userId)
}
