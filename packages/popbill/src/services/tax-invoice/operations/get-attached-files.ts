import * as responseMappers from '../mappers/response'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 첨부파일 목록을 조회합니다. */
export function getAttachedFiles(
  client: PopbillClient,
  request: DTO.TaxInvoiceDocumentRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceAttachedFile[]> {
  return execute(client, options, 'taxInvoice.getAttachedFiles', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetFiles(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceAttachedFiles(taxInvoiceApiResponse)
  })
}

async function requestGetFiles(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string
): Promise<Spec.TaxInvoiceGetFilesApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  return context.requestClient.requestJson<Spec.TaxInvoiceGetFilesApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}/Files`,
    corpNum,
    userId,
    method: 'GET',
  })
}
