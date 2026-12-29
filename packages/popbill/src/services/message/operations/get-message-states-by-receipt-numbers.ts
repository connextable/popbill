import { invalid } from '@/core/error'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** . The provider response is undocumented and returned unchanged. */
export function getMessageStatesByReceiptNumbers(
  client: PopbillClient,
  request: DTO.MessageReceiptNumbersRequest,
  options?: PopbillCallOptions
): Promise<unknown> {
  return execute(client, options, 'message.getMessageStatesByReceiptNumbers', ['member', '150', '151', '152'], async (context) => {
    const userId = context.userId

    return requestGetStates(context, request.businessNumber, [...request.receiptNumbers], userId)
  })
}

async function requestGetStates(
  context: CallContext,
  corpNum: string,
  receiptNumList: string[],
  userId?: string
): Promise<Spec.MessageGetStatesApiResponse> {
  if (!Array.isArray(receiptNumList) || !receiptNumList.length) throw invalid('문자전송 접수번호 배열이 입력되지 않았습니다.')
  return request(context, corpNum, '/Message/States', userId, 'POST', receiptNumList)
}
