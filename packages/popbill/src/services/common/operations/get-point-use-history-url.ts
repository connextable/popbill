import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getPointUseHistoryURL(
  client: PopbillClient,
  request: DTO.CommonBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonAccessURL> {
  return execute(client, options, 'common.getPointUseHistoryURL', ['member'], async (context) => {
    const userId = context.userId

    return { accessUrl: await sendGetUseHistoryURL(context, request.businessNumber, userId) }
  })
}

const sendGetUseHistoryURL = (context: CallContext, corpNum: string, userId?: string) => url(context, corpNum, 'USEHISTORY', userId)
