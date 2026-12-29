import type * as Spec from '@connextable/popbill-spec'
import { request, numberPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelScheduledFaxByRequest(
  client: PopbillClient,
  request: DTO.FaxRequestInput,
  options?: PopbillCallOptions
): Promise<DTO.FaxOperationResult> {
  return execute(client, options, 'fax.cancelScheduledFaxByRequest', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return requestCancelReserveRN(context, request.businessNumber, request.requestNumber, userId)
  })
}

async function requestCancelReserveRN(context: CallContext, corpNum: string, requestNum: string, userId?: string): Promise<Spec.FaxApiResponseBase> {
  return request(context, corpNum, numberPath('/FAX/Cancel/', requestNum, '전송요청번호가 입력되지 않았습니다.'), userId)
}
