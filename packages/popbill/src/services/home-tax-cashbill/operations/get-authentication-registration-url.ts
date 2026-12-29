import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getAuthenticationRegistrationUrl(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillAccessUrl> {
  return execute(client, options, 'homeTaxCashbill.getAuthenticationRegistrationUrl', ['member', '141'], async (context) => {
    const userId = context.userId

    return { url: await requestGetCertificatePopUpURL(context, request.businessNumber, userId) }
  })
}

async function requestGetCertificatePopUpURL(context: CallContext, corpNum: string, userId?: string): Promise<string> {
  const response = await request<{ url: string }>(context, corpNum, '/HomeTax/Cashbill?TG=CERT', userId)
  return response.url
}
