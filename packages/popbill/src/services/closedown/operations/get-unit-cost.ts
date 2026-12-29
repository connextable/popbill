import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type { ClosedownChargeInput, ClosedownUnitCost } from '../types'

/** 단가 조회. */
export function getUnitCost(client: PopbillClient, request: ClosedownChargeInput, options?: PopbillCallOptions): Promise<ClosedownUnitCost> {
  return execute(client, options, 'closedown.getUnitCost', ['member', '170'], async (ctx) => {
    const { unitCost } = await ctx.requestClient.requestJson<{ unitCost: string }>({ corpNum: request.businessNumber, uri: '/CloseDown/UnitCost' })
    return { unitCost }
  })
}
