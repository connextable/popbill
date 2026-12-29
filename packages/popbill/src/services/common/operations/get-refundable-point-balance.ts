import type * as Spec from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getRefundablePointBalance(
  client: PopbillClient,
  request: DTO.CommonBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonRefundableBalance> {
  return execute(client, options, 'common.getRefundablePointBalance', ['member'], async (context) => {
    const userId = context.userId

    return {
      refundablePoints: (await sendGetRefundableBalance(context, request.businessNumber, userId)).refundableBalance,
    }
  })
}

const sendGetRefundableBalance = (context: CallContext, corpNum: string, userId?: string) =>
  request<Spec.CommonRefundableBalanceApiResponse>(context, corpNum, '/RefundPoint', userId)
