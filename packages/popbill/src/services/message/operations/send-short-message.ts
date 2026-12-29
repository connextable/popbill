import { request as sendRequest } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import { mapMessage } from '../mappers/document'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendShortMessage(
  client: PopbillClient,
  request: DTO.SendMessageRequest,
  options?: PopbillCallOptions
): Promise<DTO.MessageReceiptResult> {
  return execute(client, options, 'message.sendShortMessage', ['member', '150', '151', '152'], async (context) => {
    const response = await sendRequest<Spec.MessageReceiptApiResponse>(
      context,
      request.businessNumber,
      '/SMS',
      context.userId,
      'POST',
      mapMessage(request)
    )
    return { receiptNumber: response.receiptNum }
  })
}
