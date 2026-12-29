import { request, receiveNumberType } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getUnitCost(client: PopbillClient, request: DTO.FaxPricingInput, options?: PopbillCallOptions): Promise<DTO.FaxUnitCost> {
  return execute(client, options, 'fax.getUnitCost', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return { unitCost: await requestGetUnitCost(context, request.businessNumber, request.receiveNumberType, userId) }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string, type?: string | null, userId?: string): Promise<string> {
  return (
    await request<{ unitCost: string }>(context, corpNum, '/FAX/UnitCost?receiveNumType=' + encodeURIComponent(receiveNumberType(type)), userId)
  ).unitCost
}
