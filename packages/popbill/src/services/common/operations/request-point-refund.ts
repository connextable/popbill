import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function requestPointRefund(
  client: PopbillClient,
  request: DTO.CommonRefundInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonRefundReceipt> {
  return execute(client, options, 'common.requestPointRefund', ['member'], async (context) => {
    const userId = context.userId

    const result = await sendRefund(
      context,
      request.businessNumber,
      {
        accountbank: request.bankName,
        accountnum: request.accountNumber,
        accountname: request.accountHolderName,
        requestpoint: request.requestedPoints,
        contactname: request.contactName,
        tel: request.phoneNumber,
        reason: request.reason,
      },
      userId
    )
    return { refundCode: result.refundCode, ...map.operation(result) }
  })
}

const sendRefund = (context: CallContext, corpNum: string, form: Spec.CommonRefundFormApiModel, userId?: string) => {
  required(form, '환불신청 정보가 입력되지 않았습니다.')
  return request<Spec.CommonRequestRefundApiResponse>(context, corpNum, '/Refund', userId, 'POST', form)
}
