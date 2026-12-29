import { parseSafeInteger } from '@connextable/popbill-utils'
import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required, query } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkUserIdUsage(
  client: PopbillClient,
  request: DTO.CheckUserIdUsageInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonUserIdUsage> {
  return execute(client, options, 'common.checkUserIdUsage', 'anonymous', async (context) => {
    const result = await sendCheckID(context, request.userId)
    return { ...map.operation(result), isInUse: parseSafeInteger(result.code) === 1 }
  })
}

const sendCheckID = (context: CallContext, id: string) => {
  required(id, '확인할 아이디가 입력되지 않았습니다.')
  return request<Spec.CommonOperationApiResponse>(context, undefined, '/IDCheck?' + query({ ID: id }))
}
