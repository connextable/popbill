import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listBusinessChannels(
  client: PopbillClient,
  request: DTO.KakaoBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoBusinessChannel[]> {
  return execute(client, options, 'kakao.listBusinessChannels', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const value = await requestListPlusFriendID(context, request.businessNumber, userId)
    return value.map(map.channel)
  })
}

async function requestListPlusFriendID(context: CallContext, corpNum: string, userId?: string): Promise<Spec.KakaoBusinessChannelApiModel[]> {
  return request(context, corpNum, '/KakaoTalk/ListPlusFriendID', userId)
}
