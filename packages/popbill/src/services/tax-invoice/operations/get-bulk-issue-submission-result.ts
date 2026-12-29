import * as responseMappers from '../mappers/response'
import { validateCorpNum, validateSubmitId } from '../validation'
import { encodePathSegment } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 초대량 발행 접수결과를 조회합니다. */
export function getBulkIssueSubmissionResult(
  client: PopbillClient,
  request: DTO.GetBulkIssueSubmissionResultInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceBulkIssueSubmissionResult> {
  return execute(client, options, 'taxInvoice.getBulkIssueSubmissionResult', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetBulkResult(context, request.businessNumber, request.submissionIdentifier, context.userId)

    return responseMappers.mapTaxInvoiceBulkIssueSubmissionResult(taxInvoiceApiResponse)
  })
}

async function requestGetBulkResult(
  context: CallContext,
  corpNum: string,
  submitID: string,
  userId: string
): Promise<Spec.TaxInvoiceGetBulkResultApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const submitIdError = validateSubmitId(submitID)
  if (submitIdError) {
    throw submitIdError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceGetBulkResultApiResponse>({
    uri: `/Taxinvoice/BULK/${encodePathSegment(submitID)}/State`,
    corpNum,
    userId,
    method: 'GET',
  })
}
