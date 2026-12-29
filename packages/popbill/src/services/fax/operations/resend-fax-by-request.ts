import { mapFaxResendInput } from '../mappers/document'
import { request as sendRequest, numberPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function resendFaxByRequest(
  client: PopbillClient,
  request: DTO.ResendFaxByRequestInput,
  options?: PopbillCallOptions
): Promise<DTO.FaxReceipt> {
  return execute(client, options, 'fax.resendFaxByRequest', ['member', '160', '161'], async (context) => {
    const uri = numberPath('/FAX/Resend/', request.requestNumber, '원본 팩스 요청번호가 입력되지 않았습니다.')
    const response = await sendRequest<Spec.FaxReceiptApiResponse>(
      context,
      request.businessNumber,
      uri,
      context.userId,
      'POST',
      mapFaxResendInput(request)
    )
    return { receiptNumber: response.receiptNum }
  })
}
