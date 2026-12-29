import { documentPath, url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인쇄 URL. */
export function getTaxInvoicePrintUrl(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceDocumentInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceAccessUrl> {
  return execute(client, options, 'homeTaxTaxInvoice.getTaxInvoicePrintUrl', ['member', '111'], async (context) => {
    const userId = context.userId

    return {
      accessUrl: await requestGetPrintURL(context, request.businessNumber, request.confirmationNumber, userId),
    }
  })
}

function requestGetPrintURL(context: CallContext, corpNum: string, confirmationNumber: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${documentPath(confirmationNumber)}/Print`, userId)
}
