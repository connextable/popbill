import * as mappers from '../mappers/response'
import type { EasyFinBankSummaryApiModel, EasyFinBankTradeType } from '@connextable/popbill-spec'
import { filterQuery, jobPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function summarizeTransactions(
  client: PopbillClient,
  request: DTO.EasyFinBankTransactionFilterInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankTransactionSummary> {
  return execute(client, options, 'easyFinBank.summarizeTransactions', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapSummary(
      await requestSummary(
        context,
        request.businessNumber,
        request.collectionId,
        request.transactionTypes ? [...request.transactionTypes] : undefined,
        request.queryText,
        userId
      )
    )
  })
}

async function requestSummary(
  context: CallContext,
  corpNum: string,
  jobId: string,
  tradeTypes?: EasyFinBankTradeType[],
  searchString?: string,
  userId?: string
): Promise<EasyFinBankSummaryApiModel> {
  return request(context, corpNum, `${jobPath(jobId)}/Summary?${filterQuery(tradeTypes, searchString)}`, userId)
}
