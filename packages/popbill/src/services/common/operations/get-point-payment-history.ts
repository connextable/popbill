import * as map from '../mappers/response'
import { validateHistory } from '../history'
import type * as Spec from '@connextable/popbill-spec'
import { request, query, validateDates } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getPointPaymentHistory(
  client: PopbillClient,
  request: DTO.CommonHistoryInput,
  options?: PopbillCallOptions
): Promise<DTO.CommonHistoryResult<DTO.CommonPaymentHistory>> {
  return execute(client, options, 'common.getPointPaymentHistory', ['member'], async (context) => {
    const userId = context.userId

    validateHistory(request, 'getPointPaymentHistory')
    return map.page(
      await sendGetPaymentHistory(context, request.businessNumber, request.startDate, request.endDate, request.pageNumber, request.pageSize, userId),
      map.payment
    )
  })
}

const sendGetPaymentHistory = (
  context: CallContext,
  corpNum: string,
  startDate: string,
  endDate: string,
  page?: number,
  perPage?: number,
  userId?: string
) => {
  validateDates(startDate, endDate)
  return request<Spec.CommonGetPaymentHistoryApiResponse>(
    context,
    corpNum,
    '/PaymentHistory?' + query({ SDate: startDate, EDate: endDate, Page: page, PerPage: perPage }),
    userId
  )
}
