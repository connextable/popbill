import * as documentMappers from '../mappers/document'
import * as responseMappers from '../mappers/response'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { validateCorpNum, validateTaxinvoicePayload } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 세금계산서를 임시저장합니다. */
export function registerInvoice(
  client: PopbillClient,
  request: DTO.RegisterInvoiceInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.registerInvoice', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestRegister(
      context,
      request.businessNumber,
      documentMappers.mapTaxInvoiceDocument(request.taxInvoiceDocument),
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestRegister(
  context: CallContext,
  corpNum: string,
  taxinvoice: Spec.TaxInvoiceApiModel,
  userId: string,
  writeSpecification?: boolean
): Promise<Spec.TaxInvoiceApiResponseBase> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const taxinvoiceError = validateTaxinvoicePayload(taxinvoice)
  if (taxinvoiceError) {
    throw taxinvoiceError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: '/Taxinvoice',
    corpNum,
    userId,
    method: 'POST',
    body: stringifyWithoutEmptyValues(writeSpecification === true ? { ...taxinvoice, writeSpecification: true } : taxinvoice),
  })
}
