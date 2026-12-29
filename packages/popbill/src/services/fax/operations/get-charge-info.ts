import type * as Spec from '@connextable/popbill-spec'
import { request, receiveNumberType } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getChargeInfo(client: PopbillClient, request: DTO.FaxPricingInput, options?: PopbillCallOptions): Promise<DTO.FaxChargeInfo> {
  return execute(client, options, 'fax.getChargeInfo', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return requestGetChargeInfo(context, request.businessNumber, request.receiveNumberType, userId)
  })
}

async function requestGetChargeInfo(
  context: CallContext,
  corpNum: string,
  type?: string | null,
  userId?: string
): Promise<Spec.FaxChargeInfoApiModel> {
  return request(context, corpNum, '/FAX/ChargeInfo?receiveNumType=' + encodeURIComponent(receiveNumberType(type)), userId)
}
