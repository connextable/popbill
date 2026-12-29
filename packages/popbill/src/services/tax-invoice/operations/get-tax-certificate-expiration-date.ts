import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증서 만료일을 조회합니다. */
export function getTaxCertificateExpirationDate(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceTaxCertificateExpiration> {
  return execute(client, options, 'taxInvoice.getTaxCertificateExpirationDate', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetCertificateExpireDate(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceTaxCertificateExpiration(taxInvoiceApiResponse)
  })
}

async function requestGetCertificateExpireDate(context: CallContext, corpNum: string, userId: string): Promise<string> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  const response = await context.requestClient.requestJson<Spec.TaxInvoiceGetCertificateExpireDateApiResponse>({
    uri: '/Taxinvoice?cfg=CERT',
    corpNum,
    userId,
    method: 'GET',
  })

  const value = response.certificateExpiration
  return typeof value === 'string' && /^\d{14}$/.test(value) ? value : ''
}
