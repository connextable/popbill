import * as mappers from '../mappers/response'
import { request, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelIssuedCashbill(
  client: PopbillClient,
  request: DTO.CancelIssuedCashbillInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.cancelIssuedCashbill', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(
      await requestCancelIssue(context, request.businessNumber, request.managementKey, request.historyMemo, userId)
    )
  })
}

async function requestCancelIssue(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  memo?: string,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  return request(context, corpNum, documentPath(mgtKey), userId, 'CANCELISSUE', { memo })
}
