import { mapBizInfoCheckChargeInfo } from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { requestLookup } from '@/core/lookup'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 과금정보 조회. */
export function getChargeInfo(
  client: PopbillClient,
  request: DTO.BizInfoCheckChargeInput,
  options?: PopbillCallOptions
): Promise<DTO.BizInfoCheckChargeInfo> {
  return execute(client, options, 'bizInfoCheck.getChargeInfo', ['member', '171'], async (context) => {
    return mapBizInfoCheckChargeInfo(await requestGetChargeInfo(context, request.businessNumber, context.userId))
  })
}

function requestGetChargeInfo(context: CallContext, corpNum: string, userId?: string): Promise<Spec.BizInfoCheckChargeInfoApiResponse> {
  return requestLookup(context, corpNum, '/BizInfo/ChargeInfo', userId)
}
