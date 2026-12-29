import * as mappers from '../mappers/response'
import { request, validateKeys } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillsInfo(
  client: PopbillClient,
  request: DTO.GetCashbillsInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillInfo[]> {
  return execute(client, options, 'cashbill.getCashbillsInfo', ['member', '140'], async (context) => {
    const userId = context.userId

    return (await requestGetInfos(context, request.businessNumber, [...request.managementKeys], userId)).map(mappers.mapCashbillInfo)
  })
}

async function requestGetInfos(context: CallContext, corpNum: string, mgtKeyList: string[], userId?: string): Promise<Spec.CashbillInfoApiModel[]> {
  validateKeys(mgtKeyList)
  return request(context, corpNum, '/Cashbill/States', userId, 'POST', mgtKeyList)
}
