import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getChargeInfo(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillChargeInfo> {
  return execute(client, options, 'homeTaxCashbill.getChargeInfo', ['member', '141'], async (context) => {
    const userId = context.userId

    return requestGetChargeInfo(context, request.businessNumber, userId)
  })
}

function requestGetChargeInfo(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxCashbillChargeInfoApiModel> {
  return request(context, corpNum, '/HomeTax/Cashbill/ChargeInfo', userId, 'GET')
}
