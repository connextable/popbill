import { documentPath, url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 팝업 URL. */
export function getTaxInvoicePopupUrl(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceDocumentInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceAccessUrl> {
  return execute(client, options, 'homeTaxTaxInvoice.getTaxInvoicePopupUrl', ['member', '111'], async (context) => {
    const userId = context.userId

    return {
      accessUrl: await requestGetPopUpURL(context, request.businessNumber, request.confirmationNumber, userId),
    }
  })
}

function requestGetPopUpURL(context: CallContext, corpNum: string, confirmationNumber: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${documentPath(confirmationNumber)}/PopUp`, userId)
}
