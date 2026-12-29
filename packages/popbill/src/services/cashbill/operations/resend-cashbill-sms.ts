import * as mappers from '../mappers/response'
import { request, documentPath, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function resendCashbillSMS(
  client: PopbillClient,
  request: DTO.ResendCashbillSMSInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.resendCashbillSMS', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(
      await requestSendSms(
        context,
        request.businessNumber,
        request.managementKey,
        request.senderPhoneNumber,
        request.receiverPhoneNumber,
        request.messageBody,
        userId
      )
    )
  })
}

async function requestSendSms(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  sender: string,
  receiver: string,
  contents: string,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  requiredText(sender, '발신번호가 입력되지 않았습니다.')
  requiredText(receiver, '수신번호가 입력되지 않았습니다.')
  requiredText(contents, '메시지 내용이 입력되지 않았습니다.')
  return request(context, corpNum, documentPath(mgtKey), userId, 'SMS', { sender, receiver, contents })
}
