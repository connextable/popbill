import * as mappers from '../mappers/response'
import { validateSearch } from '../validation'
import { validateSearchDate } from '@/core/validation'
import { request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function searchCashbills(
  client: PopbillClient,
  request: DTO.SearchCashbillsInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillSearchResult> {
  return execute(client, options, 'cashbill.searchCashbills', ['member', '140'], async (context) => {
    const userId = context.userId

    validateSearch(request)
    return mappers.mapCashbillSearchResult(
      await requestSearch(
        context,
        request.businessNumber,
        request.searchDateType,
        request.startDate,
        request.endDate,
        [...(request.stateCodes ?? [])],
        [...(request.transactionTypes ?? [])],
        [...(request.usageTypes ?? [])],
        {
          tradeOpt: [...(request.tradeOptions ?? [])],
          taxationType: [...(request.taxTypes ?? [])],
          qString: request.queryText ?? '',
          order: request.sortOrder ?? 'D',
          page: request.pageNumber ?? 1,
          perPage: request.pageSize ?? 100,
          franchiseTaxRegID: request.merchantTaxRegistrationIdentifiers?.join(',') ?? '',
          userId,
        }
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
  tradeType: string[] | undefined,
  tradeUsage: string[] | undefined,
  parsed: {
    tradeOpt: string[]
    taxationType: string[]
    qString: string
    order: string
    page: number
    perPage: number
    franchiseTaxRegID: string
    userId: string
  }
): Promise<Spec.CashbillSearchApiResponse> {
  requiredText(dType, '검색일자 유형이 입력되지 않았습니다.')
  const dateError =
    validateSearchDate(sDate, '시작일자가 입력되지 않았습니다.', '시작일자 유형이 올바르지 않습니다.') ??
    validateSearchDate(eDate, '종료일자가 입력되지 않았습니다.', '종료일자 유형이 올바르지 않습니다.')
  if (dateError) throw dateError

  const query = new URLSearchParams({ DType: dType, SDate: sDate, EDate: eDate })
  for (const [name, value] of Object.entries({
    State: state,
    TradeType: tradeType,
    TradeUsage: tradeUsage,
    TradeOpt: parsed.tradeOpt,
    TaxationType: parsed.taxationType,
  })) {
    if (Array.isArray(value) && value.length > 0) query.set(name, value.join(','))
  }
  for (const [name, value] of Object.entries({
    QString: parsed.qString,
    Order: parsed.order,
    Page: parsed.page,
    PerPage: parsed.perPage,
    FranchiseTaxRegID: parsed.franchiseTaxRegID,
  })) {
    if (value !== undefined && value !== '') query.set(name, String(value))
  }
  return request(context, corpNum, `/Cashbill/Search?${query.toString()}`, parsed.userId)
}
