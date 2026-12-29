import * as documentMappers from '../mappers/document'
import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { validateTaxinvoicePayload, validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 등록과 동시에 역발행 요청을 보냅니다. */
export function requestReverseIssueImmediately(
  client: PopbillClient,
  request: DTO.RequestReverseIssueImmediatelyInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.requestReverseIssueImmediately', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestRegistRequest(
      context,
      request.businessNumber,
      documentMappers.mapTaxInvoiceDocument(request.taxInvoiceDocument),
      request.historyMemo,
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestRegistRequest(
  context: CallContext,
  corpNum: string,
  taxinvoice: Spec.TaxInvoiceApiModel,
  memo: string,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const taxinvoiceError = validateTaxinvoicePayload(taxinvoice)
  if (taxinvoiceError) {
    throw taxinvoiceError
  }

  const requestBody: Spec.TaxInvoiceApiModel & { memo?: string } = {
    ...taxinvoice,
  }

  if (memo) {
    requestBody.memo = memo
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: '/Taxinvoice',
    corpNum,
    userId,
    method: 'REQUEST',
    body: stringifyWithoutEmptyValues(requestBody),
  })
}
