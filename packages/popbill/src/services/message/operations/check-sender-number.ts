import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkSenderNumber(
  client: PopbillClient,
  request: DTO.CheckSenderNumberInput,
  options?: PopbillCallOptions
): Promise<DTO.MessageOperationResult> {
  return execute(client, options, 'message.checkSenderNumber', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return requestCheckSenderNumber(context, request.businessNumber, request.senderNumber, userId)
  })
}

async function requestCheckSenderNumber(
  context: CallContext,
  corpNum: string,
  senderNumber: string,
  userId?: string
): Promise<Spec.MessageApiResponseBase> {
  required(senderNumber, '확인할 발신번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/CheckSenderNumber/' + encodeURIComponent(senderNumber), userId)
}
