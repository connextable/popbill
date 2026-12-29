import { mapBrandMessage } from '../mappers/document'
import { validateRecipients } from '../validation'
import { invalid } from '@/core/error'
import { sendBrand } from '../brand'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute } from '@/core/execute'
import type * as DTO from '../types'

export function sendBrandCarouselCommerceMessages(
  client: PopbillClient,
  request: DTO.SendBrandChannelMessagesRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoReceipt> {
  return execute(
    client,
    options,
    'kakao.sendBrandCarouselCommerceMessages',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      validateRecipients(request.recipients)
      if (typeof request.target !== 'string' || !request.target.trim()) throw invalid('브랜드 메시지 전송대상이 입력되지 않았습니다.')
      return { receiptNumber: await sendBrand(context, 'CarouselCommerce', request.businessNumber, mapBrandMessage(request), context.userId) }
    }
  )
}
