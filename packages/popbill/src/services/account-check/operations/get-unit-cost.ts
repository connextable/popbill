import { invalid } from '@/core/error'
import { requestLookup, validateLookupCorpNum } from '@/core/lookup'
import { costQuery } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 단가 조회. */
export function getUnitCost(
  client: PopbillClient,
  request: DTO.AccountCheckChargeInput,
  options?: PopbillCallOptions
): Promise<DTO.AccountCheckUnitCost> {
  return execute(client, options, 'accountCheck.getUnitCost', ['member', '182', '183'], async (context) => {
    return {
      unitCost: await requestGetUnitCost(context, request.businessNumber, request.serviceType, context.userId),
    }
  })
}

async function requestGetUnitCost(context: CallContext, corpNum: string, serviceType?: string, userId?: string): Promise<string> {
  validateLookupCorpNum(corpNum)
  if (serviceType !== undefined && serviceType !== '' && serviceType !== '성명' && serviceType !== '실명')
    throw invalid('서비스 유형이 올바르지 않습니다..')
  return (await requestLookup<{ unitCost: string }>(context, corpNum, `/EasyFin/AccountCheck/UnitCost${costQuery(serviceType)}`, userId)).unitCost
}
