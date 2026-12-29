import { mapButton, mapFriendReceiver } from '../mappers/document'
import { validateRecipients, validateFriendImage } from '../validation'
import { sendFriendImage } from '../friend-image'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

/** 단건 친구톡 이미지를 전송하며 수신자의 참조 키를 유지합니다. */
export function sendFriendImageMessage(
  client: PopbillClient,
  request: DTO.SendFriendImageMessageRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(client, options, 'kakao.sendFriendImageMessage', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    validateRecipients([request])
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
        [mapFriendReceiver(request)],
        request.buttons?.map(mapButton),
        userId,
        request.requestNumber,
        request.imageLink,
        request.filePath
      ),
    }
  })
}
