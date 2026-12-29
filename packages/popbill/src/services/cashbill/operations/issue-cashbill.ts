import * as mappers from '../mappers/response'
import { request, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function issueCashbill(
  client: PopbillClient,
  request: DTO.IssueCashbillInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillIssueResult> {
  return execute(client, options, 'cashbill.issueCashbill', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillIssueResult(await requestIssue(context, request.businessNumber, request.managementKey, request.historyMemo, userId))
  })
}

async function requestIssue(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  memo?: string,
  userId?: string
): Promise<Spec.CashbillIssueApiResponse> {
  return request(context, corpNum, documentPath(mgtKey), userId, 'ISSUE', { memo })
}
