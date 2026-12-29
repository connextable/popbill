import * as mappers from '../mappers/response'
import { validateRevocation } from '../validation'
import { documentPath, request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function registerCashbillRevocation(
  client: PopbillClient,
  request: DTO.RegisterCashbillRevocationInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.registerCashbillRevocation', ['member', '140'], async (context) => {
    const userId = context.userId

    validateRevocation(request, 'registerCashbillRevocation')
    return mappers.mapCashbillOperationResult(
      await requestRevokeRegister(
        context,
        request.businessNumber,
        request.managementKey,
        request.originalConfirmationNumber,
        request.originalTransactionDate,
        request.sendTextMessage,
        userId,
        request.partialCancellation,
        request.cancellationReason,
        request.payment?.supplyCostAmount,
        request.payment?.taxAmount,
        request.payment?.serviceFeeAmount,
        request.payment?.totalAmount
      )
    )
  })
}

async function requestRevokeRegister(
  context: CallContext,
  corpNum: string,
  mgtKey: string,
  orgConfirmNum: string,
  orgTradeDate: string,
  smsSendYN = false,
  userId?: string,
  isPartCancel = false,
  cancelType?: Spec.CashbillCancelType | `${Spec.CashbillCancelType}` | null,
  supplyCost?: string,
  tax?: string,
  serviceFee?: string,
  totalAmount?: string
): Promise<Spec.CashbillApiResponseBase> {
  documentPath(mgtKey)
  requiredText(orgConfirmNum, '국세청 승인번호가 입력되지 않았습니다.')
  requiredText(orgTradeDate, '거래일자가 입력되지 않았습니다.')
  return request(context, corpNum, '/Cashbill', userId, 'REVOKE', {
    mgtKey,
    orgConfirmNum,
    orgTradeDate,
    smssendYN: smsSendYN,
    isPartCancel,
    cancelType,
    supplyCost,
    tax,
    serviceFee,
    totalAmount,
  })
}
