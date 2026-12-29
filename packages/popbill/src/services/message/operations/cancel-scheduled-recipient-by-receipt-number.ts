import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelScheduledRecipientByReceiptNumber(
  client: PopbillClient,
  request: DTO.MessageReceiptRecipientRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageOperationResult> {
  return execute(client, options, 'message.cancelScheduledRecipientByReceiptNumber', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return requestCancelReservebyRCV(context, request.businessNumber, request.receiptNumber, request.receiverNumber, userId)
  })
}

async function requestCancelReservebyRCV(
  context: CallContext,
  corpNum: string,
  receiptNum: string,
  receiveNum: string,
  userId?: string
): Promise<Spec.MessageApiResponseBase> {
  required(receiptNum, '문자전송 접수번호가 입력되지 않았습니다.')
  required(receiveNum, '문자전송 수신번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/' + encodeURIComponent(receiptNum) + '/Cancel', userId, 'POST', { receiveNum })
}
