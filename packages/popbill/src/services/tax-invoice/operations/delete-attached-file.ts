import * as responseMappers from '../mappers/response'
import { validateFileId } from '../validation'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 첨부파일을 삭제합니다. */
export function deleteAttachedFile(
  client: PopbillClient,
  request: DTO.DeleteAttachedFileInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.deleteAttachedFile', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestDeleteFile(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      request.fileIdentifier,
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestDeleteFile(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  fileID: string,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  const fileIdError = validateFileId(fileID)
  if (fileIdError) {
    throw fileIdError
  }

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}/Files/${encodePathSegment(fileID)}`,
    corpNum,
    userId,
    method: 'DELETE',
  })
}
