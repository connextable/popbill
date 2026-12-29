import { request as sendRequest } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import { mapMessage } from '../mappers/document'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendAutoLengthMessage(
  client: PopbillClient,
  request: DTO.SendMessageRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageReceiptResult> {
  return execute(client, options, 'message.sendAutoLengthMessage', ['member', '150', '151', '152'], async (context) => {
    const response = await sendRequest<Spec.MessageReceiptApiResponse>(
      context,
      request.businessNumber,
      '/XMS',
      context.userId,
      'POST',
      mapMessage(request)
    )
    return { receiptNumber: response.receiptNum }
  })
}
