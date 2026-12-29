import * as mappers from '../mappers/response'
import { url, documentPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getReceiverCashbillPrintURL(
  client: PopbillClient,
  request: DTO.GetReceiverCashbillPrintURLInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillAccessUrl> {
  return execute(client, options, 'cashbill.getReceiverCashbillPrintURL', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillAccessUrl(await requestGetEPrintUrl(context, request.businessNumber, request.managementKey, userId))
  })
}

async function requestGetEPrintUrl(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${documentPath(mgtKey)}?TG=EPRINT`, userId)
}
