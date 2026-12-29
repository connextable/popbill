import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listBrandTemplates(
  client: PopbillClient,
  request: DTO.KakaoBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoBrandTemplate[]> {
  return execute(client, options, 'kakao.listBrandTemplates', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const value = await requestListBMSTemplate(context, request.businessNumber, userId)
    return value.map(map.brandTemplate)
  })
}

async function requestListBMSTemplate(context: CallContext, corpNum: string, userId?: string): Promise<Spec.KakaoBrandTemplateApiModel[]> {
  return request(context, corpNum, '/KakaoTalk/BMSTemplates', userId)
}
