import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증서 등록 URL을 조회합니다. */
export function getTaxCertificateRegistrationURL(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAccessUrl> {
  return execute(client, options, 'taxInvoice.getTaxCertificateRegistrationURL', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetTaxCertUrl(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceAccessUrl(taxInvoiceApiResponse)
  })
}

async function requestGetTaxCertUrl(context: CallContext, corpNum: string, userId: string): Promise<Spec.TaxInvoiceGetTaxCertUrlApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceGetTaxCertUrlApiResponse>({
    uri: '/Member?TG=CERT',
    corpNum,
    userId,
    method: 'GET',
  })
}
