import { mapCashbillDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { request, documentPath, validateDocument } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function updateCashbill(
  client: PopbillClient,
  request: DTO.UpdateCashbillInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.updateCashbill', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(
      await requestUpdate(context, request.businessNumber, request.managementKey, mapCashbillDocument(request.document), userId)
    )
  })
}

async function requestUpdate(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  cashbill: Spec.CashbillApiModel,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  validateDocument(cashbill)
  return request(context, corpNum, documentPath(mgtKey), userId, 'PATCH', cashbill)
}
