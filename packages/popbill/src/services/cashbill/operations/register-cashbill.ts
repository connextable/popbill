import { mapCashbillDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { request, validateDocument } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function registerCashbill(
  client: PopbillClient,
  request: DTO.RegisterCashbillInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.registerCashbill', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(await requestRegister(context, request.businessNumber, mapCashbillDocument(request.document), userId))
  })
}

async function requestRegister(
  context: CallContext,
  corpNum: string,
  cashbill: Spec.CashbillApiModel,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  validateDocument(cashbill)
  return request(context, corpNum, '/Cashbill', userId, 'POST', cashbill)
}
