import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, identifier } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function cancelReservedMessagesByReceiptNumber(
  client: PopbillClient,
  request: DTO.KakaoReceiptRequest,
  options?: PopbillCallOptions
): Promise<DTO.KakaoOperationResult> {
  return execute(
    client,
    options,
    'kakao.cancelReservedMessagesByReceiptNumber',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestCancelReserve(context, request.businessNumber, request.receiptNumber, userId)
      return map.operation(value)
    }
  )
}

async function requestCancelReserve(context: CallContext, corpNum: string, key: string, userId?: string): Promise<Spec.KakaoOperationApiResponse> {
  return request(context, corpNum, '/KakaoTalk/' + identifier(key, '접수번호가 입력되지 않았습니다.') + '/Cancel', userId)
}
