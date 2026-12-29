import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getChargeInfo(
  client: PopbillClient,
  request: DTO.MessageChargeRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageChargeInfo> {
  return execute(client, options, 'message.getChargeInfo', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return requestGetChargeInfo(context, request.businessNumber, request.messageType, userId)
  })
}

async function requestGetChargeInfo(
  context: CallContext,
  corpNum: string,
  messageType: Spec.MessageType,
  userId?: string
): Promise<Spec.MessageChargeInfoApiResponse> {
  required(messageType, '메시지 유형이 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/ChargeInfo?Type=' + encodeURIComponent(messageType), userId)
}
