import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSenderNumberRegistrationURL(
  client: PopbillClient,
  request: DTO.MessageBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageAccessURL> {
  return execute(client, options, 'message.getSenderNumberRegistrationURL', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return { url: await requestGetSenderNumberMgtURL(context, request.businessNumber, userId) }
  })
}

async function requestGetSenderNumberMgtURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, '/Message/?TG=SENDER', userId)
}
