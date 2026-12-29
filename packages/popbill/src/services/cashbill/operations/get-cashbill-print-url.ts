import * as mappers from '../mappers/response'
import { url, documentPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillPrintURL(
  client: PopbillClient,
  request: DTO.GetCashbillPrintURLInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillAccessUrl> {
  return execute(client, options, 'cashbill.getCashbillPrintURL', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillAccessUrl(await requestGetPrintUrl(context, request.businessNumber, request.managementKey, userId))
  })
}

async function requestGetPrintUrl(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${documentPath(mgtKey)}?TG=PRINT`, userId)
}
