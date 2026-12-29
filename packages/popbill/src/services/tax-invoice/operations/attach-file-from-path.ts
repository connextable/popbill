import * as responseMappers from '../mappers/response'
import { readAttachment } from '@/core/read-file'
import { throwIfRequestAborted } from '@connextable/popbill-runtime/client'
import { stringifyWithoutEmptyValues } from '@connextable/popbill-utils'
import { invalid } from '@/core/error'
import { validateAttachFilePath } from '../validation'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import { buildSingleFileMultipartPayload } from '@/core/multipart'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 파일 경로 기반 첨부를 수행합니다. */
export function attachFileFromPath(
  client: PopbillClient,
  request: DTO.AttachFileFromPathInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceOperationResult> {
  return execute(client, options, 'taxInvoice.attachFileFromPath', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestAttachFile(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      request.displayName,
      request.filePath,
      context.userId
    )

    return responseMappers.mapTaxInvoiceOperationResult(taxInvoiceApiResponse)
  })
}

async function requestAttachFile(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  displayName: string,
  filePath: string,
  userId: string
): Promise<Spec.TaxInvoiceApiResponseBase> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  const filePathError = validateAttachFilePath(filePath)
  if (filePathError) {
    throw filePathError
  }

  let fileData: Buffer
  try {
    fileData = await readAttachment(filePath, context.signal)
  } catch {
    throwIfRequestAborted(context.signal)
    throw invalid(`파일을 읽을 수 없습니다. [${filePath}]`)
  }

  const requestBody = stringifyWithoutEmptyValues({
    DisplayName: displayName,
  })

  const payload = buildSingleFileMultipartPayload({
    filePathOrName: filePath,
    fileData,
    displayName,
    formData: requestBody,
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
