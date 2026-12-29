import * as mappers from '../mappers'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getFlatRateState(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillFlatRateState> {
  return execute(client, options, 'homeTaxCashbill.getFlatRateState', ['member', '141'], async (context) => {
    const userId = context.userId

    return mappers.mapFlatRateState(await requestGetFlatRateState(context, request.businessNumber, userId))
  })
}

function requestGetFlatRateState(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxCashbillFlatRateStateApiModel> {
  return request(context, corpNum, '/HomeTax/Cashbill/Contract', userId, 'GET')
}
