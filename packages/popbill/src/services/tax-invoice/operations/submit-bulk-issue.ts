import * as documentMappers from '../mappers/document'
import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { validateCorpNum, validateSubmitId, validateTaxinvoiceList, validateTaxinvoicePayload } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 초대량 발행을 접수합니다. */
export function submitBulkIssue(
  client: PopbillClient,
  request: DTO.SubmitBulkIssueInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceBulkSubmitResult> {
  return execute(client, options, 'taxInvoice.submitBulkIssue', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestBulkSubmit(
      context,
      request.businessNumber,
      request.submissionIdentifier,
      documentMappers.mapTaxInvoiceDocuments(request.taxInvoiceDocuments),
      { forceIssue: request.forceIssue ?? false, userId: context.userId }
    )

    return responseMappers.mapTaxInvoiceBulkSubmitResult(taxInvoiceApiResponse)
  })
}

async function requestBulkSubmit(
  context: CallContext,
  corpNum: string,
  submitID: string,
  taxinvoiceList: Spec.TaxInvoiceApiModel[],
  options: { forceIssue: boolean; userId: string }
): Promise<Spec.TaxInvoiceBulkSubmitApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const submitIdError = validateSubmitId(submitID)
  if (submitIdError) {
    throw submitIdError
  }

  const taxinvoiceListValidationError = validateTaxinvoiceList(taxinvoiceList)
  if (taxinvoiceListValidationError) {
    throw taxinvoiceListValidationError
  }

  for (const taxinvoice of taxinvoiceList) {
    const taxinvoiceError = validateTaxinvoicePayload(taxinvoice)
    if (taxinvoiceError) {
      throw taxinvoiceError
    }
  }

  const requestBody: {
    invoices: Spec.TaxInvoiceApiModel[]
    forceIssue?: boolean
  } = {
    invoices: taxinvoiceList,
  }

  if (options.forceIssue) {
    requestBody.forceIssue = true
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceBulkSubmitApiResponse>({
    uri: '/Taxinvoice',
    corpNum,
    userId: options.userId,
    method: 'BULKISSUE',
    submitId: submitID,
    body: stringifyWithoutEmptyValues(requestBody),
  })
}
