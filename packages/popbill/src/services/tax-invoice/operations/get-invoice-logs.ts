import * as responseMappers from '../mappers/response'
import { encodePathSegment, validateRequiredTaxinvoiceInputs } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서 상태 변경이력을 조회합니다. */
export function getInvoiceLogs(
  client: PopbillClient,
  request: DTO.TaxInvoiceDocumentRequest,
  options?: PopbillCallOptions
): Promise<DTO.TaxInvoiceLogEntry[]> {
  return execute(client, options, 'taxInvoice.getInvoiceLogs', ['member', '110'], async (context) => {
    const taxInvoiceApiResponse = await requestGetLogs(
      context,
      request.businessNumber,
      request.invoiceDocumentKeyType,
      request.invoiceManagementKey,
      context.userId
    )

    return responseMappers.mapTaxInvoiceLogs(taxInvoiceApiResponse)
  })
}

async function requestGetLogs(
  context: CallContext,
  corpNum: string,
  keyType: Spec.TaxInvoiceMgtKeyType,
  mgtKey: string,
  userId: string
): Promise<Spec.TaxInvoiceGetLogsApiResponse> {
  validateRequiredTaxinvoiceInputs(corpNum, keyType, mgtKey)

  return context.requestClient.requestJson<Spec.TaxInvoiceGetLogsApiResponse>({
    uri: `/Taxinvoice/${keyType}/${encodePathSegment(mgtKey)}/Logs`,
    corpNum,
    userId,
    method: 'GET',
  })
}
