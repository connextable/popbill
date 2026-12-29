import * as mappers from '../mappers/response'
import { normalizeSearchRequest } from '../validation'
import { validateSearchDate } from '@/core/validation'
import { request, requiredText } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 조건에 맞는 문서를 검색합니다. */
export function searchStatements(
  client: PopbillClient,
  request: DTO.SearchStatementsInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementSearchResult> {
  return execute(client, options, 'statement.searchStatements', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    const normalized = normalizeSearchRequest(request)
    return mappers.mapStatementSearchResult(
      await requestSearch(
        context,
        request.businessNumber,
        request.searchDateType,
        normalized.startDate,
        normalized.endDate,
        [...(request.stateCodes ?? [])],
        [...(request.documentTypeCodes ?? [])],
        request.queryText ?? '',
        normalized.sortOrder,
        normalized.pageNumber,
        normalized.pageSize,
        userId
      )
    )
  })
}

async function requestSearch(
  context: CallContext,
  corpNum: string,
  dType: string,
  sDate: string,
  eDate: string,
  state: string[] | undefined,
  itemCode: StatementItemCode[] | undefined,
  qString: string,
  order: string,
  page: number,
  perPage: number,
  userId: string
): Promise<Spec.StatementSearchApiResponse> {
  requiredText(dType, '검색일자 유형이 입력되지 않았습니다.')
  const dateError =
    validateSearchDate(sDate, '시작일자가 입력되지 않았습니다.', '시작일자 유형이 올바르지 않습니다.') ??
    validateSearchDate(eDate, '종료일자가 입력되지 않았습니다.', '종료일자 유형이 올바르지 않습니다.')
  if (dateError) throw dateError

  const query = new URLSearchParams({ DType: dType, SDate: sDate, EDate: eDate })
  if (Array.isArray(state) && state.length) query.set('State', state.join(','))
  if (Array.isArray(itemCode) && itemCode.length) query.set('ItemCode', itemCode.join(','))
  if (order) query.set('Order', String(order))
  if (page) query.set('Page', String(page))
  if (perPage) query.set('PerPage', String(perPage))
  if (qString) query.set('QString', String(qString))
  return request(context, corpNum, `/Statement/Search?${query.toString()}`, typeof userId === 'string' ? userId : undefined)
}
