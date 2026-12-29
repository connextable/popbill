import { validateCollectionInput } from '../validation'
import { validateSearchDate } from '@/core/validation'
import { request, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function requestCollection(
  client: PopbillClient,
  request: DTO.RequestHomeTaxCashbillCollectionInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillCollectionJob> {
  return execute(client, options, 'homeTaxCashbill.requestCollection', ['member', '141'], async (context) => {
    const userId = context.userId

    validateCollectionInput(request)
    return { jobId: await requestRequestJob(context, request.businessNumber, request.receiptDirection, request.startDate, request.endDate, userId) }
  })
}

async function requestRequestJob(
  context: CallContext,
  corpNum: string,
  type: Spec.HomeTaxCashbillType,
  startDate: string,
  endDate: string,
  userId?: string
): Promise<string> {
  requiredText(type, '현금영수증 유형이 입력되지 않았습니다.')
  const dateError =
    validateSearchDate(startDate, '시작일자가 입력되지 않았습니다.', '시작일자 유형이 올바르지 않습니다.') ??
    validateSearchDate(endDate, '종료일자가 입력되지 않았습니다.', '종료일자 유형이 올바르지 않습니다.')
  if (dateError) throw dateError
  const query = new URLSearchParams({ SDate: startDate, EDate: endDate })
  const response = await request<Spec.HomeTaxCashbillRequestJobApiResponse>(
    context,
    corpNum,
    `/HomeTax/Cashbill/${encodeURIComponent(type)}?${query.toString()}`,
    userId,
    'POST'
  )
  return response.jobID
}
