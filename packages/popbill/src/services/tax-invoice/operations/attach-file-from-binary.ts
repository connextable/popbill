import * as responseMappers from '../mappers/response'
import { validateTaxinvoicePayload } from '../validation'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import { buildSingleFileMultipartPayload } from '@/core/multipart'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 바이너리 기반 첨부를 수행합니다. */
export function attachFileFromBinary(
  client: PopbillClient,
  request: DTO.AttachFileFromBinaryInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.attachFileFromBinary', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestAttachFileBinary(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      {
        fileName: request.fileName,
        fileData: request.fileData,
      },
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestAttachFileBinary(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  binaryFile: Spec.TaxInvoiceAttachFileBinaryPayload,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  const binaryFileError = validateTaxinvoicePayload(binaryFile)
  if (binaryFileError) {
    throw binaryFileError
  }

  const payload = buildSingleFileMultipartPayload({
    filePathOrName: binaryFile.fileName,
    fileData: binaryFile.fileData,
    formData: '',
  })
  const multipartBody = new Uint8Array(payload.body)

  return context.requestClient.requestJson<Spec.TaxInvoiceApiResponseBase>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}/Files`,
    corpNum,
    userId,
    method: 'POST',
    body: multipartBody,
    contentType: payload.contentType,
  })
}
