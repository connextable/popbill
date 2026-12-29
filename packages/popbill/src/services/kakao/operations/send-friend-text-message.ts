import { mapButton, mapFriendReceiver } from '../mappers/document'
import { validateRecipients } from '../validation'
import { sendFriendText } from '../friend-text'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

/** 단건 친구톡 텍스트를 전송하며 수신자의 참조 키를 유지합니다. */
export function sendFriendTextMessage(
  client: PopbillClient,
  request: DTO.SendFriendTextMessageRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(client, options, 'kakao.sendFriendTextMessage', ['member', '153', '154', '155', '156', '157', '158', '159'], async (context) => {
    const userId = context.userId

    validateRecipients([request])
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
        [mapFriendReceiver(request)],
        request.buttons?.map(mapButton),
        userId,
        request.requestNumber
      ),
    }
  })
}
