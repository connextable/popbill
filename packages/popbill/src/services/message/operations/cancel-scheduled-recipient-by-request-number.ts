import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelScheduledRecipientByRequestNumber(
  client: PopbillClient,
  request: DTO.MessageRequestRecipientRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageOperationResult> {
  return execute(client, options, 'message.cancelScheduledRecipientByRequestNumber', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return requestCancelReserveRNbyRCV(context, request.businessNumber, request.requestNumber, request.receiverNumber, userId)
  })
}

async function requestCancelReserveRNbyRCV(
  context: CallContext,
  corpNum: string,
  requestNum: string,
  receiveNum: string,
  userId?: string
): Promise<Spec.MessageApiResponseBase> {
  required(requestNum, '문자전송 요청번호가 입력되지 않았습니다.')
  required(receiveNum, '문자전송 수신번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/Cancel/' + encodeURIComponent(requestNum), userId, 'POST', { receiveNum })
}
