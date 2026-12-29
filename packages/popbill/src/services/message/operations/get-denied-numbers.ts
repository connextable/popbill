import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getDeniedNumbers(
  client: PopbillClient,
  request: DTO.MessageBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageDeniedNumber[]> {
  return execute(client, options, 'message.getDeniedNumbers', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return (await requestGetAutoDenyList(context, request.businessNumber, userId)).map((value) => ({
      number: value.number,
      registeredAt: value.regDT,
    }))
  })
}

async function requestGetAutoDenyList(context: CallContext, corpNum: string, userId?: string): Promise<Spec.MessageAutoDenyApiModel[]> {
  return request(context, corpNum, '/Message/Denied', userId)
}
