import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getMessageChargeInfo(
  client: PopbillClient,
  request: DTO.KakaoChargeRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoChargeInfo> {
  return execute(client, options, 'kakao.getMessageChargeInfo', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    const value = await requestGetChargeInfo(context, request.businessNumber, request.messageType, userId)
    return { unitCostAmount: value.unitCost, chargeMethod: value.chargeMethod, rateSystem: value.rateSystem }
  })
}

async function requestGetChargeInfo(context: CallContext, corpNum: string, type: string, userId?: string): Promise<Spec.KakaoChargeInfoApiModel> {
  required(type, '카카오톡 유형이 입력되지 않았습니다.')
  return request(context, corpNum, '/KakaoTalk/ChargeInfo?Type=' + encodeURIComponent(type), userId)
}
