import * as responseMappers from '../mappers/response'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서번호 사용 여부를 확인합니다. */
export function checkInvoiceManagementKeyInUse(
  client: PopbillClient,
  request: DTO.TaxInvoiceDocumentRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceInvoiceManagementKeyUsage> {
  return execute(client, options, 'taxInvoice.checkInvoiceManagementKeyInUse', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestCheckMgtKeyInUse(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceInvoiceManagementKeyUsage(taxInvoiceApiResponse)
  })
}

async function requestCheckMgtKeyInUse(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string
): Promise<boolean> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  const response = await context.requestClient.requestJson<Spec.TaxInvoiceCheckMgtKeyInUseApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}`,
    corpNum,
    userId,
    method: 'GET',
  })

  return typeof response.itemKey === 'string' && response.itemKey.length > 0
}
