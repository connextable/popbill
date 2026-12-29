import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import { invalid } from '@/core/error'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 세금계산서 PDF 원본을 다운로드합니다. */
export function downloadInvoicePDF(
  client: PopbillClient,
  request: DTO.DownloadInvoicePdfInput,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoicePdfDocument> {
  return execute(client, options, 'taxInvoice.downloadInvoicePDF', ['member', '110'], async (context) => {
    const response = await requestGetPdf(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId,
      printCopy(request.printCopy)
    )
    return { fileData: response }
  })
}

async function requestGetPdf(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string,
  pdfInvoiceType?: Spec.TaxInvoiceGetPdfApiRequestQuery['PdfInvoiceType']
): Promise<Uint8Array> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)
  if (pdfInvoiceType !== undefined && pdfInvoiceType !== '1' && pdfInvoiceType !== '2') {
    throw invalid('PDF 출력유형이 올바르지 않습니다. 공급자용 1 또는 공급받는자용 2를 입력하세요.')
  }
  const copyQuery = pdfInvoiceType === undefined ? '' : `&PdfInvoiceType=${pdfInvoiceType}`
  const bytes = await context.requestClient.requestBinary({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}?PDF${copyQuery}`,
    corpNum,
    userId,
    method: 'GET',
  })
  return bytes
}

function printCopy(value: unknown) {
  if (value === undefined) return undefined
  if (value === 'supplier') return '1'
  if (value === 'buyer') return '2'
  throw invalid('printCopy는 supplier 또는 buyer여야 합니다.')
}
