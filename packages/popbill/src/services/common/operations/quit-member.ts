import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function quitMember(client: PopbillClient, request: DTO.QuitMemberInput, options?: PopbillCallOptions): Promise<DTO.CommonOperationResult> {
  return execute(client, options, 'common.quitMember', ['member'], async (context) => {
    const userId = context.userId

    return map.operation(await sendQuitMember(context, request.businessNumber, request.reason, userId))
  })
}

const sendQuitMember = async (context: CallContext, corpNum: string, reason: string, userId?: string) => {
  required(reason, '탈퇴 사유가 입력되지 않았습니다.')
  const response = await request<Spec.CommonOperationApiResponse>(context, corpNum, '/QuitRequest', userId, 'POST', { quitReason: reason })
  const code: unknown = response.code
  if (code === 1 || code === '1') context.invalidate(corpNum)
  return response
}
