import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증서 유효성을 점검합니다. */
export function checkTaxCertificateValidation(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.checkTaxCertificateValidation', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestCheckCertValidation(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestCheckCertValidation(context: CallContext, corpNum: string, userId: string): Promise<Spec.TaxInvoiceApiResponseBase> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: '/Taxinvoice/CertCheck',
    corpNum,
    userId,
    method: 'GET',
  })
}
