import * as responseMappers from '../mappers/response'
import { validateMgtKeyList } from '../validation'
import { validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 다건 인쇄 팝업 URL을 조회합니다. */
export function getBulkInvoicePrintURL(
  client: PopbillClient,
  request: DTO.GetBulkInvoicePrintURLInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAccessUrl> {
  return execute(client, options, 'taxInvoice.getBulkInvoicePrintURL', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetMassPrintUrl(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKeys,
      context.userId
    )

    return responseMappers.mapTaxInvoiceAccessUrlFromString(taxInvoiceApiResponse)
  })
}

async function requestGetMassPrintUrl(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKeyList: string[],
  userId: string
): Promise<string> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType)

  const mgtKeyListError = validateMgtKeyList(mgtKeyList)
  if (mgtKeyListError) {
    throw mgtKeyListError
  }

  const response = await context.requestClient.requestJson<Spec.TaxInvoiceGetMassPrintUrlApiResponse>({
    uri: `/Taxinvoice/${keyType}?Print`,
    corpNum,
    userId,
    method: 'POST',
    body: JSON.stringify(mgtKeyList),
  })

  return response.url
}
