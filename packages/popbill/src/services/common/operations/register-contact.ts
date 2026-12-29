import { mapContact } from '../mappers/document'
import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function registerContact(
  client: PopbillClient,
  request: DTO.RegisterCommonContactInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonOperationResult> {
  return execute(client, options, 'common.registerContact', ['member'], async (context) => {
    const userId = context.userId

    return map.operation(
      await sendRegistContact(context, request.businessNumber, userId, { ...mapContact(request.contact), password: request.contact.password })
    )
  })
}

const sendRegistContact = (context: CallContext, corpNum: string, userId: string, info: Spec.CommonRegisterContactApiModel) => {
  required(info, '담당자 정보가 입력되지 않았습니다.')
  return request<Spec.CommonOperationApiResponse>(context, corpNum, '/IDs/New', userId, 'POST', info)
}
