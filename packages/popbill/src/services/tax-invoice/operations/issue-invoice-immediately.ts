import * as documentMappers from '../mappers/document'
import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { validateCorpNum, validateTaxinvoicePayload } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 등록과 동시에 세금계산서를 즉시 발행합니다. */
export function issueInvoiceImmediately(
  client: PopbillClient,
  request: DTO.IssueInvoiceImmediatelyInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceIssueResult> {
  return execute(client, options, 'taxInvoice.issueInvoiceImmediately', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestRegistIssue(
      context,
      request.businessNumber,
      documentMappers.mapTaxInvoiceDocument(request.taxInvoiceDocument),
      {
        writeSpecification: request.writeSpecification,
        forceIssue: request.forceIssue,
        memo: request.historyMemo,
        emailSubject: request.emailSubject,
        dealInvoiceMgtKey: request.dealInvoiceManagementKey,
        userId: context.userId,
      }
    )

    return responseMappers.mapTaxInvoiceIssueResult(taxInvoiceApiResponse)
  })
}

async function requestRegistIssue(
  context: CallContext,
  corpNum: string,
  taxinvoice: Spec.TaxInvoiceApiModel,
  options: { writeSpecification?: boolean; forceIssue?: boolean; memo?: string; emailSubject?: string; dealInvoiceMgtKey?: string; userId: string }
): Promise<Spec.TaxInvoiceRegistIssueApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const taxinvoiceError = validateTaxinvoicePayload(taxinvoice)
  if (taxinvoiceError) {
    throw taxinvoiceError
  }

  const requestBody: Spec.TaxInvoiceApiModel & {
    memo?: string
    emailSubject?: string
    forceIssue?: boolean
    writeSpecification?: boolean
    dealInvoiceMgtKey?: string
  } = {
    ...taxinvoice,
  }

  if (options.forceIssue) {
    requestBody.forceIssue = true
  }

  if (options.writeSpecification) {
    requestBody.writeSpecification = true
  }

  if (options.memo) {
    requestBody.memo = options.memo
  }

  if (options.emailSubject) {
    requestBody.emailSubject = options.emailSubject
  }

  if (options.dealInvoiceMgtKey) {
    requestBody.dealInvoiceMgtKey = options.dealInvoiceMgtKey
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceRegistIssueApiResponse>({
    uri: '/Taxinvoice',
    corpNum,
    userId: options.userId,
    method: 'ISSUE',
    body: stringifyWithoutEmptyValues(requestBody),
  })
}
