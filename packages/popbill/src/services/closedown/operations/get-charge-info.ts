import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type { ClosedownChargeInput, ClosedownChargeInfo } from '../types'

import type { ClosedownChargeInfoApiResponse } from '@connextable/popbill-spec/closedown'
import { mapClosedownChargeInfo } from '../mappers/response'

/** 과금정보 조회. */
export function getChargeInfo(client: PopbillClient, request: ClosedownChargeInput, options?: PopbillCallOptions): Promise<ClosedownChargeInfo> {
  return execute(client, options, 'closedown.getChargeInfo', ['member', '170'], async (ctx) => {
    return mapClosedownChargeInfo(
      await ctx.requestClient.requestJson<ClosedownChargeInfoApiResponse>({
        corpNum: request.businessNumber,
        userId: ctx.userId,
        uri: '/CloseDown/ChargeInfo',
      })
    )
  })
}
