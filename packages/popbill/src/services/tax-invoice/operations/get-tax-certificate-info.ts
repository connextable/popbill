import * as responseMappers from '../mappers/response'
import { validateCorpNum } from '../validation'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증서 정보를 조회합니다. */
export function getTaxCertificateInfo(
  client: PopbillClient,
  request: DTO.TaxInvoiceBusinessRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceTaxCertificateInfo> {
  return execute(client, options, 'taxInvoice.getTaxCertificateInfo', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetTaxCertInfo(context, request.businessNumber, context.userId)
    return responseMappers.mapTaxInvoiceTaxCertificateInfo(taxInvoiceApiResponse)
  })
}

async function requestGetTaxCertInfo(context: CallContext, corpNum: string, userId: string): Promise<Spec.TaxInvoiceGetTaxCertInfoApiResponse> {
  const corpNumError = validateCorpNum(corpNum)
  if (corpNumError) {
    throw corpNumError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceGetTaxCertInfoApiResponse>({
    uri: '/Taxinvoice/Certificate',
    corpNum,
    userId,
    method: 'GET',
  })
}
