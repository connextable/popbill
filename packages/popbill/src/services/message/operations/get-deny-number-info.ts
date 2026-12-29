import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getDenyNumberInfo(
  client: PopbillClient,
  request: DTO.MessageBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageDenyNumberInfo> {
  return execute(client, options, 'message.getDenyNumberInfo', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    const value = await requestCheckAutoDenyNumber(context, request.businessNumber, userId)
    return { number: value.smsdenyNumber, registeredAt: value.regDT }
  })
}

async function requestCheckAutoDenyNumber(context: CallContext, corpNum: string, userId?: string): Promise<Spec.MessageAutoDenyNumberApiResponse> {
  return request(context, corpNum, '/Message/AutoDenyNumberInfo', userId)
}
