import { mapButton, mapFriendReceiver } from '../mappers/document'
import { validateRecipients, validateFriendImage } from '../validation'
import { sendFriendImage } from '../friend-image'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendIdenticalFriendImageMessages(
  client: PopbillClient,
  request: DTO.SendIdenticalFriendImageMessagesRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(
    client,
    options,
    'kakao.sendIdenticalFriendImageMessages',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      validateRecipients(request.recipients)
      validateFriendImage(request)
      return {
        receiptNumber: await sendFriendImage(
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
          request.requestNumber,
          request.imageLink,
          request.filePath
        ),
      }
    }
  )
}
