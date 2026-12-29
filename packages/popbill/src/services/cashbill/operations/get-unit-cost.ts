import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getUnitCost(
  client: PopbillClient,
  request: DTO.GetCashbillUnitCostInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillUnitCost> {
  return execute(client, options, 'cashbill.getUnitCost', ['member', '140'], async (context) => {
    return { unitCost: await requestGetUnitCost(context, request.businessNumber) }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string): Promise<string> {
  const response = await request<{ unitCost: string }>(context, corpNum, '/Cashbill?cfg=UNITCOST')
  return response.unitCost
}
