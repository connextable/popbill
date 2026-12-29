import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getContactInfo(
  client: PopbillClient,
  request: DTO.CommonContactQueryInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonContact> {
  return execute(client, options, 'common.getContactInfo', ['member'], async (context) => {
    const userId = context.userId

    return map.contact(await sendGetContactInfo(context, request.businessNumber, request.contactUserId, userId))
  })
}

const sendGetContactInfo = (context: CallContext, corpNum: string, contactId: string, userId?: string) => {
  required(contactId, '담당자 아이디가 입력되지 않았습니다.')
  return request<Spec.CommonContactApiModel>(context, corpNum, '/Contact', userId, 'POST', { id: contactId })
}
