import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSentFaxListURL(client: PopbillClient, request: DTO.FaxBusinessInput, options?: PopbillCallOptions): Promise<DTO.FaxAccessURL> {
  return execute(client, options, 'fax.getSentFaxListURL', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return { url: await requestGetSentListURL(context, request.businessNumber, userId) }
  })
}

async function requestGetSentListURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, '/FAX/?TG=BOX', userId)
}
