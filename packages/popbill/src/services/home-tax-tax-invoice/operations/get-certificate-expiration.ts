import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증서 만료일시. */
export function getCertificateExpiration(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceCertificateExpiration> {
  return execute(client, options, 'homeTaxTaxInvoice.getCertificateExpiration', ['member', '111'], async (context) => {
    return { expiresAt: await requestGetCertificateExpireDate(context, request.businessNumber) }
  })
}

async function requestGetCertificateExpireDate(context: CallContext, corpNum: string): Promise<string> {
  return (await request<{ certificateExpiration: string }>(context, corpNum, `${BASE_PATH}/CertInfo`)).certificateExpiration
}
