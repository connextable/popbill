import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSentMessageListURL(
  client: PopbillClient,
  request: DTO.MessageBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageAccessURL> {
  return execute(client, options, 'message.getSentMessageListURL', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return { url: await requestGetSentListURL(context, request.businessNumber, userId) }
  })
}

async function requestGetSentListURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, '/Message/?TG=BOX', userId)
}
