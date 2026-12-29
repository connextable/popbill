import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required, identifier } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelReservedRecipientByReceiptNumber(
  client: PopbillClient,
  request: DTO.KakaoReceiptRecipientRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoOperationResult> {
  return execute(
    client,
    options,
    'kakao.cancelReservedRecipientByReceiptNumber',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestCancelReservebyRCV(context, request.businessNumber, request.receiptNumber, request.receiverPhoneNumber, userId)
      return map.operation(value)
    }
  )
}

async function requestCancelReservebyRCV(
  context: CallContext,
  corpNum: string,
  key: string,
  receiveNum: string,
  userId?: string
): Promise<Spec.KakaoOperationApiResponse> {
  required(receiveNum, '수신번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/KakaoTalk/' + identifier(key, '접수번호가 입력되지 않았습니다.') + '/Cancel', userId, 'POST', { receiveNum })
}
