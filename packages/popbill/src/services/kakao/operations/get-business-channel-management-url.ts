import { url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getBusinessChannelManagementURL(
  client: PopbillClient,
  request: DTO.KakaoBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoAccessUrl> {
  return execute(
    client,
    options,
    'kakao.getBusinessChannelManagementURL',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestGetPlusFriendMgtURL(context, request.businessNumber, userId)
      return { accessUrl: value }
    }
  )
}

async function requestGetPlusFriendMgtURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, '/KakaoTalk/?TG=PLUSFRIEND', userId)
}
