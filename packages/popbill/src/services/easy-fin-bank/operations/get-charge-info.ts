import * as mappers from '../mappers/response'
import type { EasyFinBankChargeInfoApiModel } from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getChargeInfo(
  client: PopbillClient,
  request: DTO.EasyFinBankBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankChargeInfo> {
  return execute(client, options, 'easyFinBank.getChargeInfo', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapChargeInfo(await requestGetChargeInfo(context, request.businessNumber, userId))
  })
}

async function requestGetChargeInfo(context: CallContext, corpNum: string, userId?: string): Promise<EasyFinBankChargeInfoApiModel> {
  return request(context, corpNum, '/EasyFin/Bank/ChargeInfo', userId)
}
