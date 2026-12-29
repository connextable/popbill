import { documentPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkCashbillManagementKeyInUse(
  client: PopbillClient,
  request: DTO.CheckCashbillManagementKeyInUseInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillManagementKeyUsage> {
  return execute(client, options, 'cashbill.checkCashbillManagementKeyInUse', ['member', '140'], async (context) => {
    const userId = context.userId

    return {
      isInUse: await requestCheckMgtKeyInUse(context, request.businessNumber, request.managementKey, userId),
    }
  })
}

async function requestCheckMgtKeyInUse(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<boolean> {
  const result = await request<{ itemKey?: string | null }>(context, corpNum, documentPath(mgtKey), userId)
  return result.itemKey !== undefined && result.itemKey !== null
}
