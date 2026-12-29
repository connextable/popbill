import * as mappers from '../mappers/response'
import { validateRevocation } from '../validation'
import { request, requiredText, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function revokeCashbill(
  client: PopbillClient,
  request: DTO.RevokeCashbillInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillIssueResult> {
  return execute(client, options, 'cashbill.revokeCashbill', ['member', '140'], async (context) => {
    const userId = context.userId

    validateRevocation(request, 'revokeCashbill')
    return mappers.mapCashbillIssueResult(
      await requestRevokeRegistIssue(
        context,
        request.businessNumber,
        request.managementKey,
        request.originalConfirmationNumber,
        request.originalTransactionDate,
        request,
        userId
      )
    )
  })
}

async function requestRevokeRegistIssue(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  orgConfirmNum: string,
  orgTradeDate: string,
  options: DTO.RevokeCashbillInput,
  userId: string
): Promise<Spec.CashbillRevokeRegistIssueApiResponse> {
  documentPath(mgtKey)
  requiredText(orgConfirmNum, '국세청 승인번호가 입력되지 않았습니다.')
  requiredText(orgTradeDate, '거래일자가 입력되지 않았습니다.')
  const {
    sendTextMessage: smsSendYN = false,
    historyMemo: memo,
    partialCancellation: isPartCancel = false,
    cancellationReason: cancelType,
    emailSubject,
    transactedAt: tradeDT,
  } = options
  const { supplyCostAmount: supplyCost, taxAmount: tax, serviceFeeAmount: serviceFee, totalAmount } = options.payment ?? {}
  return request(context, corpNum, '/Cashbill', userId, 'REVOKEISSUE', {
    mgtKey,
    orgConfirmNum,
    orgTradeDate,
    smssendYN: smsSendYN,
    memo: memo,
    isPartCancel: isPartCancel,
    cancelType: cancelType,
    supplyCost: supplyCost,
    tax: tax,
    serviceFee: serviceFee,
    totalAmount: totalAmount,
    emailSubject: emailSubject,
    tradeDT: tradeDT,
  } satisfies Spec.CashbillRevokeApiRequestBody)
}
