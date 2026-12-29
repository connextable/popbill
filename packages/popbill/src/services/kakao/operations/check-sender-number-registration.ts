import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkSenderNumberRegistration(
  client: PopbillClient,
  request: DTO.CheckSenderNumberRegistrationInput,
  options?: PopbillCallOptions
): Promise<DTO.KakaoOperationResult> {
  return execute(
    client,
    options,
    'kakao.checkSenderNumberRegistration',
    ['member', '153', '154', '155', '156', '157', '158', '159'],
    async (context) => {
      const userId = context.userId

      const value = await requestCheckSenderNumber(context, request.businessNumber, request.senderPhoneNumber, userId)
      return map.operation(value)
    }
  )
}

async function requestCheckSenderNumber(
  context: CallContext,
  corpNum: string,
  key: string,
  userId?: string
): Promise<Spec.KakaoOperationApiResponse> {
  required(key, '발신번호가 입력되지 않았습니다.')
  return request(context, corpNum, '/KakaoTalk/CheckSenderNumber/' + encodeURIComponent(key.trim()), userId)
}
