import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSenderNumbers(
  client: PopbillClient,
  request: DTO.MessageBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageSenderNumber[]> {
  return execute(client, options, 'message.getSenderNumbers', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return (await requestGetSenderNumberList(context, request.businessNumber, userId)).map((value) => ({
      number: value.number,
      isRepresentative: value.representYN,
      stateCode: value.state,
      memo: value.memo ?? undefined,
    }))
  })
}

async function requestGetSenderNumberList(context: CallContext, corpNum: string, userId?: string): Promise<Spec.MessageSenderNumberApiModel[]> {
  return request(context, corpNum, '/Message/SenderNumber', userId)
}
