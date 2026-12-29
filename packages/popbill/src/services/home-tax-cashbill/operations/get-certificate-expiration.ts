import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCertificateExpiration(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillCertificateExpiration> {
  return execute(client, options, 'homeTaxCashbill.getCertificateExpiration', ['member', '141'], async (context) => {
    return { expiresAt: await requestGetCertificateExpireDate(context, request.businessNumber) }
  })
}

async function requestGetCertificateExpireDate(context: CallContext, corpNum: string): Promise<string> {
  const response = await request<Spec.HomeTaxCashbillGetCertificateExpireDateApiResponse>(context, corpNum, '/HomeTax/Cashbill/CertInfo')
  return response.certificateExpiration
}
