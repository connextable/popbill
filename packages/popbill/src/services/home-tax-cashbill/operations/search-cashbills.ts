import { normalizeSearch } from '../validation'
import * as mappers from '../mappers'
import { filterQuery, jobPath, request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function searchCashbills(
  client: PopbillClient,
  request: DTO.SearchHomeTaxCashbillsInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillSearchResult> {
  return execute(client, options, 'homeTaxCashbill.searchCashbills', ['member', '141'], async (context) => {
    const userId = context.userId

    const options = normalizeSearch(request)
    return mappers.mapSearchResult(
      await requestSearch(
        context,
        request.businessNumber,
        request.jobId,
        request.tradeTypes,
        request.tradeUsages,
        options.pageNumber,
        options.pageSize,
        options.sortOrder,
        userId
      )
    )
  })
}

function requestSearch(
  context: CallContext,
  corpNum: string,
  jobId: string,
  tradeType: Spec.HomeTaxCashbillTradeType[] | undefined,
  tradeUsage: Spec.HomeTaxCashbillTradeUsage[] | undefined,
  page: number | undefined,
  perPage: number | undefined,
  order: Spec.HomeTaxCashbillSortOrder | undefined,
  userId?: string
): Promise<Spec.HomeTaxCashbillSearchApiResponse> {
  const path = jobPath(jobId)
  const query = filterQuery(tradeType, tradeUsage)
  if (page) query.set('Page', String(page))
  if (perPage) query.set('PerPage', String(perPage))
  if (order) query.set('Order', order)
  return request(context, corpNum, `${path}?${query.toString()}`, userId)
}
