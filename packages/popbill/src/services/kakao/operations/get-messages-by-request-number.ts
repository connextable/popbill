import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, identifier } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getMessagesByRequestNumber(
  client: PopbillClient,
  request: DTO.KakaoRequestNumberRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoMessages> {
  return execute(
    client,
    options,
    'kakao.getMessagesByRequestNumber',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestGetMessagesRN(context, request.businessNumber, request.requestNumber, userId)
      return map.messages(value)
    }
  )
}

async function requestGetMessagesRN(context: CallContext, corpNum: string, key: string, userId?: string): Promise<Spec.KakaoMessagesApiModel> {
  return request(context, corpNum, '/KakaoTalk/Get/' + identifier(key, '전송요청번호가 입력되지 않았습니다.'), userId)
}
