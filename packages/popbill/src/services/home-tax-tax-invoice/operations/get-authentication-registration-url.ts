import { BASE_PATH, url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증정보 등록 URL. */
export function getAuthenticationRegistrationUrl(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceAccessUrl> {
  return execute(client, options, 'homeTaxTaxInvoice.getAuthenticationRegistrationUrl', ['member', '111'], async (context) => {
    const userId = context.userId

    return {
      accessUrl: await requestGetCertificatePopUpURL(context, request.businessNumber, userId),
    }
  })
}

function requestGetCertificatePopUpURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  return url(context, corpNum, `${BASE_PATH}?TG=CERT`, userId)
}
