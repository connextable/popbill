import * as mappers from '../mappers/response'
import { request, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillInfo(client: PopbillClient, request: DTO.GetCashbillInfoInput, options?: PopbillCallOptions): Promise<DTO.CashbillInfo> {
  return execute(client, options, 'cashbill.getCashbillInfo', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillInfo(await requestGetInfo(context, request.businessNumber, request.managementKey, userId))
  })
}

async function requestGetInfo(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<Spec.CashbillInfoApiModel> {
  return request(context, corpNum, documentPath(mgtKey), userId)
}
