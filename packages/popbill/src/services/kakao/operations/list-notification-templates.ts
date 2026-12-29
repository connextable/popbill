import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listNotificationTemplates(
  client: PopbillClient,
  request: DTO.KakaoBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoNotificationTemplate[]> {
  return execute(client, options, 'kakao.listNotificationTemplates', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const value = await requestListATSTemplate(context, request.businessNumber, userId)
    return value.map(map.notificationTemplate)
  })
}

async function requestListATSTemplate(context: CallContext, corpNum: string, userId?: string): Promise<Spec.KakaoNotificationTemplateApiModel[]> {
  return request(context, corpNum, '/KakaoTalk/ListATSTemplate', userId)
}
