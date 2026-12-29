import { requestLookup } from '@/core/lookup'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 단가 조회. */
export function getUnitCost(
  client: PopbillClient,
  request: DTO.BizInfoCheckChargeInput,
  options?: PopbillCallOptions
): Promise<DTO.BizInfoCheckUnitCost> {
  return execute(client, options, 'bizInfoCheck.getUnitCost', ['member', '171'], async (context) => {
    return { unitCost: await requestGetUnitCost(context, request.businessNumber) }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string): Promise<string> {
  return (await requestLookup<{ unitCost: string }>(context, corpNum, '/BizInfo/UnitCost')).unitCost
}
