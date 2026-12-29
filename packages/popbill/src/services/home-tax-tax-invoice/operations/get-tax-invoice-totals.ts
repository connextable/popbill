import * as mappers from '../mappers'
import { mapFilters } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import { filterQuery, jobPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 수집 내역 합계. */
export function getTaxInvoiceTotals(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceFiltersInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceTotals> {
  return execute(client, options, 'homeTaxTaxInvoice.getTaxInvoiceTotals', ['member', '111'], async (context) => {
    const userId = context.userId

    return mappers.mapTotals(await requestSummary(context, request.businessNumber, request.jobId, ...mapFilters(request), userId, request.queryText))
  })
}

function requestSummary(
  context: CallContext,
  corpNum: string,
  jobId: string,
  type?: string[],
  taxType?: string[],
  purposeType?: string[],
  taxRegIdType?: string,
  taxRegIdYn?: string,
  taxRegId?: string,
  userId?: string,
  searchString?: string
): Promise<Spec.HomeTaxTaxInvoiceSummaryApiResponse> {
  return request(
    context,
    corpNum,
    `${jobPath(jobId)}/Summary?${filterQuery(type, taxType, purposeType, taxRegIdType, taxRegIdYn, taxRegId, searchString)}`,
    userId
  )
}
