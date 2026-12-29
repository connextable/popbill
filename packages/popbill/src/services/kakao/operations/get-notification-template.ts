import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, identifier, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getNotificationTemplate(
  client: PopbillClient,
  request: DTO.KakaoTemplateRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoNotificationTemplate> {
  return execute(client, options, 'kakao.getNotificationTemplate', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const value = await requestGetATSTemplate(context, request.businessNumber, request.templateCode, userId)
    return map.notificationTemplate(value)
  })
}

async function requestGetATSTemplate(
  context: CallContext,
  corpNum: string,
  key: string,
  userId?: string
): Promise<Spec.KakaoNotificationTemplateApiModel> {
  required(key, '템플릿 코드가 입력되지 않았습니다.')
  return request(context, corpNum, '/KakaoTalk/GetATSTemplate/' + identifier(key.trim(), '템플릿 코드가 입력되지 않았습니다.'), userId)
}
