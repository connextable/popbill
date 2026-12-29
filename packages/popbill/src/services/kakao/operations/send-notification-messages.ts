import { mapButton, mapNotificationReceiver } from '../mappers/document'
import { validateRecipients } from '../validation'
import { sendNotification } from '../notification'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendNotificationMessages(
  client: PopbillClient,
  request: DTO.SendNotificationMessagesRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(client, options, 'kakao.sendNotificationMessages', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    validateRecipients(request.recipients)
    return {
      receiptNumber: await sendNotification(
        context,
        request.businessNumber,
        request.templateCode,
        request.senderPhoneNumber,
        undefined,
        undefined,
        undefined,
        request.fallbackType,
        request.reserveDateTime,
        request.recipients.map(mapNotificationReceiver),
        userId,
        request.requestNumber,
        request.buttons?.map(mapButton)
      ),
    }
  })
}
