import * as mappers from '../mappers/response'
import { url, documentPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillViewURL(
  client: PopbillClient,
  request: DTO.GetCashbillViewURLInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillAccessUrl> {
  return execute(client, options, 'cashbill.getCashbillViewURL', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillAccessUrl(await requestGetViewUrl(context, request.businessNumber, request.managementKey, userId))
  })
}

async function requestGetViewUrl(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${documentPath(mgtKey)}?TG=VIEW`, userId)
}
