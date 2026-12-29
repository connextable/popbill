import { mapCashbillDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { invalid } from '@/core/error'
import { validateSubmitId } from '@/core/validation'
import { request, validateDocument } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function submitCashbills(
  client: PopbillClient,
  request: DTO.SubmitCashbillsInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillBulkSubmissionResult> {
  return execute(client, options, 'cashbill.submitCashbills', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillBulkSubmissionResult(
      await requestBulkSubmit(
        context,
        request.businessNumber,
        request.submissionIdentifier,
        request.documents.map((document) => ({
          ...mapCashbillDocument(document),
          memo: request.historyMemo,
          emailSubject: request.emailSubject,
        })),
        userId
      )
    )
  })
}

async function requestBulkSubmit(
  context: CallContext,
  corpNum: string,
  submitId: string,
  cashbillList: Spec.CashbillApiModel[],
  userId?: string
): Promise<Spec.CashbillBulkSubmitApiResponse> {
  const error = validateSubmitId(submitId)
  if (error) throw error
  if (!Array.isArray(cashbillList) || cashbillList.length < 1) throw invalid('초대량 발행에는 한 건 이상의 현금영수증 정보가 필요합니다.')
  for (const cashbill of cashbillList) validateDocument(cashbill)
  return request(context, corpNum, '/Cashbill', userId, 'BULKISSUE', { cashbills: cashbillList }, submitId)
}
