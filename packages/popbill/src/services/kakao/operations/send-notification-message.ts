import { validateRecipients } from '../validation'
import { mapButton, mapNotificationReceiver } from '../mappers/document'
import { sendNotification } from '../notification'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendNotificationMessage(
  client: PopbillClient,
  request: DTO.SendNotificationMessageRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(client, options, 'kakao.sendNotificationMessage', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    validateRecipients([request])
    const userId = context.userId

    const receiptNumber = await sendNotification(
      context,
      request.businessNumber,
      request.templateCode,
      request.senderPhoneNumber,
      request.messageBody,
      request.fallbackSubject,
      request.fallbackBody,
      request.fallbackType,
      request.reserveDateTime,
      [mapNotificationReceiver(request)],
      userId,
      request.requestNumber,
      request.buttons?.map(mapButton),
      request.emphasizedTitle
    )
    return { receiptNumber }
  })
}
