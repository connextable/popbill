import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getLoginURL(client: PopbillClient, request: DTO.CommonBusinessInput, options?: PopbillCallOptions): Promise<DTO.CommonAccessURL> {
  return execute(client, options, 'common.getLoginURL', ['member'], async (context) => {
    const userId = context.userId

    return { accessUrl: await sendGetAccessURL(context, request.businessNumber, userId) }
  })
}

const sendGetAccessURL = (context: CallContext, corpNum: string, userId?: string) => url(context, corpNum, 'LOGIN', userId)
