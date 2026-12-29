import { mapButton, mapFriendReceiver } from '../mappers/document'
import { validateRecipients } from '../validation'
import { sendFriendText } from '../friend-text'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendIdenticalFriendTextMessages(
  client: PopbillClient,
  request: DTO.SendIdenticalFriendTextMessagesRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(
    client,
    options,
    'kakao.sendIdenticalFriendTextMessages',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      validateRecipients(request.recipients)
      return {
        receiptNumber: await sendFriendText(
          context,
          request.businessNumber,
          request.channelSearchId,
          request.senderPhoneNumber,
          request.messageBody,
          request.fallbackSubject,
          request.fallbackBody,
          request.fallbackType,
          request.reserveDateTime,
          request.advertising,
          request.recipients.map(mapFriendReceiver),
          request.buttons?.map(mapButton),
          userId,
          request.requestNumber
        ),
      }
    }
  )
}
