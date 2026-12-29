import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required, query } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function deleteContact(
  client: PopbillClient,
  request: DTO.CommonContactQueryInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonOperationResult> {
  return execute(client, options, 'common.deleteContact', ['member'], async (context) => {
    const userId = context.userId

    return map.operation(await sendDeleteContact(context, request.businessNumber, request.contactUserId, userId))
  })
}

const sendDeleteContact = (context: CallContext, corpNum: string, targetUserId: string, userId: string) => {
  required(targetUserId, '담당자 아이디가 입력되지 않았습니다.')
  return request<Spec.CommonOperationApiResponse>(context, corpNum, '/Contact/Delete?' + query({ ContactID: targetUserId }), userId, 'POST', '')
}
