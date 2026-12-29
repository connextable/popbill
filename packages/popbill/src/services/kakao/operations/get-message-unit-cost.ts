import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getMessageUnitCost(client: PopbillClient, request: DTO.KakaoChargeRequest, options?: PopbillCallOptions): Promise<DTO.KakaoUnitCost> {
  return execute(client, options, 'kakao.getMessageUnitCost', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    return { unitCostAmount: await requestGetUnitCost(context, request.businessNumber, request.messageType) }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string, type: string): Promise<string> {
  required(type, '카카오톡 유형이 입력되지 않았습니다.')
  return (await request<{ unitCost: string }>(context, corpNum, '/KakaoTalk/UnitCost?Type=' + encodeURIComponent(type))).unitCost
}
