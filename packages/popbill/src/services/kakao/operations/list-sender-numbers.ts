import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listSenderNumbers(
  client: PopbillClient,
  request: DTO.KakaoBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoSenderNumber[]> {
  return execute(client, options, 'kakao.listSenderNumbers', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const value = await requestGetSenderNumberList(context, request.businessNumber, userId)
    return value.map(map.sender)
  })
}

async function requestGetSenderNumberList(context: CallContext, corpNum: string, userId?: string): Promise<Spec.KakaoSenderNumberApiModel[]> {
  return request(context, corpNum, '/Message/SenderNumber', userId)
}
