import * as mappers from '../mappers/response'
import { request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillBulkResult(
  client: PopbillClient,
  request: DTO.GetCashbillBulkResultInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillBulkResult> {
  return execute(client, options, 'cashbill.getCashbillBulkResult', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillBulkResult(await requestGetBulkResult(context, request.businessNumber, request.submissionIdentifier, userId))
  })
}

async function requestGetBulkResult(
  context: CallContext,
  corpNum: string,
  submitId: string,
  userId?: string
): Promise<Spec.CashbillGetBulkResultApiResponse> {
  requiredText(submitId, '제출아이디가 입력되지 않았습니다.')
  return request(context, corpNum, `/Cashbill/BULK/${encodeURIComponent(submitId)}/State`, userId)
}
