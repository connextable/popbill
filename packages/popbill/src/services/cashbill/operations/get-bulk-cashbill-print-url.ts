import * as mappers from '../mappers/response'
import { url, validateKeys } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getBulkCashbillPrintURL(
  client: PopbillClient,
  request: DTO.GetBulkCashbillPrintURLInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillAccessUrl> {
  return execute(client, options, 'cashbill.getBulkCashbillPrintURL', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillAccessUrl(await requestGetMassPrintUrl(context, request.businessNumber, [...request.managementKeys], userId))
  })
}

async function requestGetMassPrintUrl(context: CallContext, corpNum: string, mgtKeyList: string[], userId?: string): Promise<string> {
  validateKeys(mgtKeyList)
  return url(context, corpNum, '/Cashbill/Prints', userId, 'POST', mgtKeyList)
}
