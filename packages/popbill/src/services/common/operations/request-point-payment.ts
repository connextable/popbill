import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function requestPointPayment(
  client: PopbillClient,
  request: DTO.CommonPaymentInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonPaymentReceipt> {
  return execute(client, options, 'common.requestPointPayment', ['member'], async (context) => {
    const userId = context.userId

    const result = await sendPaymentRequest(
      context,
      request.businessNumber,
      {
        paymentName: request.paymentName,
        settleCost: request.paymentAmount,
        settlerName: request.contactName,
        settlerEmail: request.contactEmailAddress,
        notifyHP: request.notificationPhoneNumber,
      },
      userId
    )
    return { settlementCode: result.settleCode, ...map.operation(result) }
  })
}

const sendPaymentRequest = (context: CallContext, corpNum: string, form: Spec.CommonPaymentFormApiModel, userId?: string) => {
  required(form, '입금신청 정보가 입력되지 않았습니다.')
  return request<Spec.CommonRequestPaymentApiResponse>(context, corpNum, '/Payment', userId, 'POST', form)
}
