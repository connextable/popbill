import * as map from '../mappers/response'
import { invalid, validateHistory } from '../history'
import type * as Spec from '@connextable/popbill-spec'
import { request, query, validateDates } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getPointUseHistory(
  client: PopbillClient,
  request: DTO.CommonUseHistoryInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonHistoryResult<DTO.CommonPointUseHistory>> {
  return execute(client, options, 'common.getPointUseHistory', ['member'], async (context) => {
    const userId = context.userId

    validateHistory(request, 'getPointUseHistory')
    if (request.sortOrder !== undefined && request.sortOrder !== 'A' && request.sortOrder !== 'D')
      invalid('sortOrder가 올바르지 않습니다.', 'getPointUseHistory')
    return map.page(
      await sendGetUseHistory(
        context,
        request.businessNumber,
        request.startDate,
        request.endDate,
        request.pageNumber,
        request.pageSize,
        request.sortOrder,
        userId
      ),
      map.use
    )
  })
}

const sendGetUseHistory = (
  context: CallContext,
  corpNum: string,
  startDate: string,
  endDate: string,
  page?: number,
  perPage?: number,
  order?: string,
  userId?: string
) => {
  validateDates(startDate, endDate)
  return request<Spec.CommonGetUseHistoryApiResponse>(
    context,
    corpNum,
    '/UseHistory?' + query({ SDate: startDate, EDate: endDate, Order: order, Page: page, PerPage: perPage }),
    userId
  )
}
