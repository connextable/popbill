import * as responseMappers from '../mappers/response'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 구형 인쇄 팝업 URL을 조회합니다. */
export function getLegacyInvoicePrintURL(
  client: PopbillClient,
  request: DTO.TaxInvoiceDocumentRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAccessUrl> {
  return execute(client, options, 'taxInvoice.getLegacyInvoicePrintURL', ['member', '110'], async (context) => {
    const response = await requestGetOldPrintUrl(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId
    )
    return responseMappers.mapTaxInvoiceAccessUrlFromString(response)
  })
}

async function requestGetOldPrintUrl(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string
): Promise<string> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)
  const response = await context.requestClient.requestJson<Spec.TaxInvoiceGetOldPrintUrlApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}?TG=PRINTOLD`,
    corpNum,
    userId,
    method: 'GET',
  })
  return response.url
}
