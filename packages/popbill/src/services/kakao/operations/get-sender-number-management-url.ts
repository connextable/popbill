import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getSenderNumberManagementURL(
  client: PopbillClient,
  request: DTO.KakaoBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoAccessUrl> {
  return execute(
    client,
    options,
    'kakao.getSenderNumberManagementURL',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestGetSenderNumberMgtURL(context, request.businessNumber, userId)
      return { accessUrl: value }
    }
  )
}

async function requestGetSenderNumberMgtURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, '/Message/?TG=SENDER', userId)
}
