import * as responseMappers from '../mappers/response'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 공급자 인쇄 팝업 URL을 조회합니다. */
export function getSupplierInvoicePrintURL(
  client: PopbillClient,
  request: DTO.TaxInvoiceDocumentRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAccessUrl> {
  return execute(client, options, 'taxInvoice.getSupplierInvoicePrintURL', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetPrintUrl(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceAccessUrlFromString(taxInvoiceApiResponse)
  })
}

async function requestGetPrintUrl(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string
): Promise<string> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  const response = await context.requestClient.requestJson<Spec.TaxInvoiceGetPrintUrlApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}?TG=PRINT`,
    corpNum,
    userId,
    method: 'GET',
  })

  return response.url
}
