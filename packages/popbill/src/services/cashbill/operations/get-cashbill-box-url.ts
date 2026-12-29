import * as mappers from '../mappers/response'
import { url, requiredText } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillBoxURL(
  client: PopbillClient,
  request: DTO.GetCashbillBoxURLInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillAccessUrl> {
  return execute(client, options, 'cashbill.getCashbillBoxURL', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillAccessUrl(await requestGetUrl(context, request.businessNumber, request.cashbillBoxScope, userId))
  })
}

async function requestGetUrl(context: CallContext, corpNum: string, togo: string, userId?: string): Promise<string> {
  requiredText(togo, '접근 메뉴가 입력되지 않았습니다.')
  return url(context, corpNum, `/Cashbill?TG=${encodeURIComponent(togo)}`, userId)
}
