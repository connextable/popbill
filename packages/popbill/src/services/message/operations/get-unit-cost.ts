import { invalid } from '@/core/error'
import { request, required } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getUnitCost(client: PopbillClient, request: DTO.MessageChargeRequest, options?: PopbillCallOptions): Promise<DTO.MessageUnitCost> {
  return execute(client, options, 'message.getUnitCost', ['member', '150', '151', '152'], async (context) => {
    return { unitCost: await requestGetUnitCost(context, request.businessNumber, request.messageType) }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string, messageType: Spec.MessageType): Promise<string> {
  required(messageType, '메시지 유형이 입력되지 않았습니다.')
  if (!['SMS', 'LMS', 'MMS'].includes(messageType)) throw invalid('메시지 유형이 올바르지 않습니다.')
  return (await request<{ unitCost: string }>(context, corpNum, '/Message/UnitCost?Type=' + messageType)).unitCost
}
