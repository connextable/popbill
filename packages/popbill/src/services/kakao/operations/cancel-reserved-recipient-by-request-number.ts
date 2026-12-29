import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required, identifier } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelReservedRecipientByRequestNumber(
  client: PopbillClient,
  request: DTO.KakaoRequestNumberRecipientRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoOperationResult> {
  return execute(
    client,
    options,
    'kakao.cancelReservedRecipientByRequestNumber',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestCancelReserveRNbyRCV(context, request.businessNumber, request.requestNumber, request.receiverPhoneNumber, userId)
      return map.operation(value)
    }
  )
}

async function requestCancelReserveRNbyRCV(
  context: CallContext,
  corpNum: string,
  key: string,
  receiveNum: string,
  userId?: string
): Promise<Spec.KakaoOperationApiResponse> {
  required(receiveNum, '수신번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/KakaoTalk/Cancel/' + identifier(key, '전송요청번호가 입력되지 않았습니다.'), userId, 'POST', { receiveNum })
}
