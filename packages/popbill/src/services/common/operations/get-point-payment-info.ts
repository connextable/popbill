import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getPointPaymentInfo(
  client: PopbillClient,
  request: DTO.CommonSettlementQueryInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonPaymentHistory> {
  return execute(client, options, 'common.getPointPaymentInfo', ['member'], async (context) => {
    const userId = context.userId

    return map.payment(await sendGetSettleResult(context, request.businessNumber, request.settlementCode, userId))
  })
}

const sendGetSettleResult = (context: CallContext, corpNum: string, settlementCode: string, userId?: string) => {
  required(settlementCode, '정산코드가 입력되지 않았습니다.')
  return request<Spec.CommonPaymentHistoryApiModel>(context, corpNum, '/Payment/' + encodeURIComponent(settlementCode), userId)
}
