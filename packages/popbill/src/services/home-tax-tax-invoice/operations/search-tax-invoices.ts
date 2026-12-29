import * as mappers from '../mappers'
import { invalid, mapFilters } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import { filterQuery, jobPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 수집 내역 검색. */
export function searchTaxInvoices(
  client: PopbillClient,
  request: DTO.SearchHomeTaxTaxInvoicesInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceSearchResult> {
  return execute(client, options, 'homeTaxTaxInvoice.searchTaxInvoices', ['member', '111'], async (context) => {
    const userId = context.userId

    const pageNumber = request.pageNumber ?? 1
    const pageSize = request.pageSize ?? 500
    const order = request.sortOrder ?? 'D'
    if (!Number.isInteger(pageNumber) || pageNumber < 1) invalid('pageNumber는 1 이상의 정수여야 합니다.', 'searchTaxInvoices')
    if (!Number.isInteger(pageSize) || pageSize < 1) invalid('pageSize는 1 이상의 정수여야 합니다.', 'searchTaxInvoices')
    if (typeof order !== 'string' || order.trim() === '') invalid('sortOrder는 비어 있지 않은 문자열이어야 합니다.', 'searchTaxInvoices')
    const filters = mapFilters(request)
    return mappers.mapSearch(
      await requestSearch(context, request.businessNumber, request.jobId, ...filters, pageNumber, pageSize, order, userId, request.queryText)
    )
  })
}

function requestSearch(
  context: CallContext,
  corpNum: string,
  jobId: string,
  type?: string[],
  taxType?: string[],
  purposeType?: string[],
  taxRegIdType?: string,
  taxRegIdYn?: string,
  taxRegId?: string,
  page?: number,
  perPage?: number,
  order?: string,
  userId?: string,
  searchString?: string
): Promise<Spec.HomeTaxTaxInvoiceSearchApiResponse> {
  let query = filterQuery(type, taxType, purposeType, taxRegIdType, taxRegIdYn, taxRegId, searchString)
  for (const [key, value] of Object.entries({ Page: page, PerPage: perPage, Order: order })) {
    if (value !== undefined && value !== null && value !== '') query += `&${key}=${encodeURIComponent(String(value))}`
  }
  return request(context, corpNum, `${jobPath(jobId)}?${query}`, userId)
}
