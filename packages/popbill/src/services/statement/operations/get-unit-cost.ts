import { request, validateItemCode } from '../common'
import type { StatementItemCode } from '../wire-types'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 발행 단가를 조회합니다. */
export function getUnitCost(
  client: PopbillClient,
  request: DTO.GetStatementUnitCostInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementUnitCost> {
  return execute(client, options, 'statement.getUnitCost', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    return { unitCost: await requestGetUnitCost(context, request.businessNumber, request.documentTypeCode) }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string, itemCode: StatementItemCode, userId?: string): Promise<string> {
  validateItemCode(itemCode)
  const response = await request<{ unitCost: string }>(context, corpNum, `/Statement/${itemCode}?cfg=UNITCOST`, userId)
  return response.unitCost
}
