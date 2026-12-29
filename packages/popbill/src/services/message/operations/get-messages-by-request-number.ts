import { mapSentMessage } from '../mappers/response'
import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getMessagesByRequestNumber(
  client: PopbillClient,
  request: DTO.MessageRequestNumberRequest,
  options?: PopbillCallOptions
): Promise<DTO.SentMessage[]> {
  return execute(client, options, 'message.getMessagesByRequestNumber', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return (await requestGetMessagesRN(context, request.businessNumber, request.requestNumber, userId)).map(mapSentMessage)
  })
}

async function requestGetMessagesRN(context: CallContext, corpNum: string, requestNum: string, userId?: string): Promise<Spec.MessageSentApiModel[]> {
  required(requestNum, '문자전송 요청번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/Get/' + encodeURIComponent(requestNum), userId)
}
