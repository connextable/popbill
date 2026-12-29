import * as mappers from '../mappers/response'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getChargeInfo(
  client: PopbillClient,
  request: DTO.GetCashbillChargeInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillChargeInfo> {
  return execute(client, options, 'cashbill.getChargeInfo', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillChargeInfo(await requestGetChargeInfo(context, request.businessNumber, userId))
  })
}

async function requestGetChargeInfo(context: CallContext, corpNum: string, userId?: string): Promise<Spec.CashbillChargeInfoApiResponse> {
  return request(context, corpNum, '/Cashbill/ChargeInfo', userId)
}
