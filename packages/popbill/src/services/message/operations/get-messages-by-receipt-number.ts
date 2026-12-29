import { mapSentMessage } from '../mappers/response'
import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getMessagesByReceiptNumber(
  client: PopbillClient,
  request: DTO.MessageReceiptRequest,
  options?: PopbillCallOptions
): Promise<DTO.SentMessage[]> {
  return execute(client, options, 'message.getMessagesByReceiptNumber', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return (await requestGetMessages(context, request.businessNumber, request.receiptNumber, userId)).map(mapSentMessage)
  })
}

async function requestGetMessages(context: CallContext, corpNum: string, receiptNum: string, userId?: string): Promise<Spec.MessageSentApiModel[]> {
  required(receiptNum, '문자전송 접수번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/' + encodeURIComponent(receiptNum), userId)
}
