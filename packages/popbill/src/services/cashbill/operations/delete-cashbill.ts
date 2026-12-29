import * as mappers from '../mappers/response'
import { request, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function deleteCashbill(
  client: PopbillClient,
  request: DTO.DeleteCashbillInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.deleteCashbill', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(await requestDelete(context, request.businessNumber, request.managementKey, userId))
  })
}

async function requestDelete(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<Spec.CashbillApiResponseBase> {
  return request(context, corpNum, documentPath(mgtKey), userId, 'DELETE')
}
