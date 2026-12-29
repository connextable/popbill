import * as map from '../mappers/response'
import type * as Spec from '@connextable/popbill-spec'
import { request, required } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getPointRefundInfo(
  client: PopbillClient,
  request: DTO.CommonRefundQueryInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonRefundHistory> {
  return execute(client, options, 'common.getPointRefundInfo', ['member'], async (context) => {
    const userId = context.userId

    return map.refund(await sendGetRefundInfo(context, request.businessNumber, request.refundCode, userId))
  })
}

const sendGetRefundInfo = (context: CallContext, corpNum: string, refundCode: string, userId?: string) => {
  required(refundCode, '환불코드가 입력되지 않았습니다.')
  return request<Spec.CommonRefundHistoryApiModel>(context, corpNum, '/Refund/' + encodeURIComponent(refundCode), userId)
}
