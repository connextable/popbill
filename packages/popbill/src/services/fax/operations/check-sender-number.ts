import type * as Spec from '@connextable/popbill-spec'
import { request, numberPath } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function checkSenderNumber(
  client: PopbillClient,
  request: DTO.CheckFaxSenderInput,
  options?: PopbillCallOptions
): Promise<DTO.FaxOperationResult> {
  return execute(client, options, 'fax.checkSenderNumber', ['member', '160', '161'], async (context) => {
    const userId = context.userId

    return requestCheckSenderNumber(context, request.businessNumber, request.senderPhoneNumber, userId)
  })
}

async function requestCheckSenderNumber(
  context: CallContext,
  corpNum: string,
  senderNumber: string,
  userId?: string
): Promise<Spec.FaxApiResponseBase> {
  return request(context, corpNum, numberPath('/FAX/CheckSenderNumber/', senderNumber, '확인할 발신번호가 입력되지 않았습니다.'), userId)
}
