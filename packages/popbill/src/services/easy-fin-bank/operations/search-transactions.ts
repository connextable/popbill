import * as mappers from '../mappers/response'
import type { EasyFinBankSearchResultApiModel, EasyFinBankTradeType } from '@connextable/popbill-spec'
import { filterQuery, jobPath, query, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function searchTransactions(
  client: PopbillClient,
  request: DTO.EasyFinBankSearchTransactionsInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankTransactionSearchResult> {
  return execute(client, options, 'easyFinBank.searchTransactions', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapSearchResult(
      await requestSearch(
        context,
        request.businessNumber,
        request.collectionId,
        request.transactionTypes ? [...request.transactionTypes] : undefined,
        request.queryText,
        request.pageNumber,
        request.pageSize,
        request.sortOrder,
        userId
      )
    )
  })
}

async function requestSearch(
  context: CallContext,
  corpNum: string,
  jobId: string,
  tradeTypes?: EasyFinBankTradeType[],
  searchString?: string,
  page?: number,
  perPage?: number,
  order?: string,
  userId?: string
): Promise<EasyFinBankSearchResultApiModel> {
  const suffix = query({ Page: page, PerPage: perPage, Order: order })
  return request(context, corpNum, `${jobPath(jobId)}?${filterQuery(tradeTypes, searchString)}${suffix ? '&' + suffix : ''}`, userId)
}
