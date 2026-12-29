import * as map from '../mappers/response'
import { validatePage } from '../history'
import type * as Spec from '@connextable/popbill-spec'
import { request, query } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getPointRefundHistory(
  client: PopbillClient,
  request: DTO.CommonPageInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonHistoryResult<DTO.CommonRefundHistory>> {
  return execute(client, options, 'common.getPointRefundHistory', ['member'], async (context) => {
    const userId = context.userId

    validatePage(request, 'getPointRefundHistory')
    return map.page(await sendGetRefundHistory(context, request.businessNumber, request.pageNumber, request.pageSize, userId), map.refund)
  })
}

const sendGetRefundHistory = (context: CallContext, corpNum: string, page?: number, perPage?: number, userId?: string) =>
  request<Spec.CommonGetRefundHistoryApiResponse>(context, corpNum, '/RefundHistory?' + query({ Page: page, PerPage: perPage }), userId)
