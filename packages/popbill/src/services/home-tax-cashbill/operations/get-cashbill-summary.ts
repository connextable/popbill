import { validateFilters } from '../validation'
import * as mappers from '../mappers'
import { filterQuery, jobPath, request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillSummary(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillFilterInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillSummary> {
  return execute(client, options, 'homeTaxCashbill.getCashbillSummary', ['member', '141'], async (context) => {
    const userId = context.userId

    validateFilters(request, 'getCashbillSummary')
    return mappers.mapSummary(await requestSummary(context, request.businessNumber, request.jobId, request.tradeTypes, request.tradeUsages, userId))
  })
}

function requestSummary(
  context: CallContext,
  corpNum: string,
  jobId: string,
  tradeType: Spec.HomeTaxCashbillTradeType[] | undefined,
  tradeUsage: Spec.HomeTaxCashbillTradeUsage[] | undefined,
  userId?: string
): Promise<Spec.HomeTaxCashbillSummaryApiResponse> {
  return request(context, corpNum, `${jobPath(jobId)}/Summary?${filterQuery(tradeType, tradeUsage).toString()}`, userId)
}
