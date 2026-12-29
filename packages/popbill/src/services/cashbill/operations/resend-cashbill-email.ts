import * as mappers from '../mappers/response'
import { request, documentPath, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function resendCashbillEmail(
  client: PopbillClient,
  request: DTO.ResendCashbillEmailInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.resendCashbillEmail', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(
      await requestSendEmail(context, request.businessNumber, request.managementKey, request.receiverEmailAddress, userId)
    )
  })
}

async function requestSendEmail(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  receiver: string,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  requiredText(receiver, '수신자 이메일이 입력되지 않았습니다.')
  return request(context, corpNum, documentPath(mgtKey), userId, 'EMAIL', { receiver })
}
