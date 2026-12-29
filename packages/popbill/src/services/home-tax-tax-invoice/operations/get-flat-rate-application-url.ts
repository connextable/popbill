import { BASE_PATH, url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 정액제 신청 URL. */
export function getFlatRateApplicationUrl(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceAccessUrl> {
  return execute(client, options, 'homeTaxTaxInvoice.getFlatRateApplicationUrl', ['member', '111'], async (context) => {
    const userId = context.userId

    return { accessUrl: await requestGetFlatRatePopUpURL(context, request.businessNumber, userId) }
  })
}

function requestGetFlatRatePopUpURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${BASE_PATH}?TG=CHRG`, userId)
}
