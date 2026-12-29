import type * as Spec from '@connextable/popbill-spec'
import { request, numberPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelScheduledFaxByReceipt(
  client: PopbillClient,
  request: DTO.FaxReceiptInput,
  options?: PopbillCallOptions
): Promise<DTO.FaxOperationResult> {
  return execute(client, options, 'fax.cancelScheduledFaxByReceipt', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return requestCancelReserve(context, request.businessNumber, request.receiptNumber, userId)
  })
}

async function requestCancelReserve(context: CallContext, corpNum: string, receiptNum: string, userId?: string): Promise<Spec.FaxApiResponseBase> {
  return request(context, corpNum, numberPath('/FAX/', receiptNum, '접수번호가 입력되지 않았습니다.') + '/Cancel', userId)
}
