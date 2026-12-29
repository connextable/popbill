import { mapCashbillDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { request, validateDocument } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function issueCashbillImmediately(
  client: PopbillClient,
  request: DTO.IssueCashbillImmediatelyInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillIssueResult> {
  return execute(client, options, 'cashbill.issueCashbillImmediately', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillIssueResult(
      await requestRegistIssue(
        context,
        request.businessNumber,
        mapCashbillDocument(request.document),
        request.historyMemo,
        userId,
        request.emailSubject
      )
    )
  })
}

async function requestRegistIssue(
  context: CallContext,
  corpNum: string,
  cashbill: Spec.CashbillApiModel,
  memo?: string,
  userId?: string,
  emailSubject?: string
): Promise<Spec.CashbillRegistIssueApiResponse> {
  validateDocument(cashbill)
  return request(context, corpNum, '/Cashbill', userId, 'ISSUE', { ...cashbill, memo, emailSubject })
}
