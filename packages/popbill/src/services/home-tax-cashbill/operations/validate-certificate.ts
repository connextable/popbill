import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function validateCertificate(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillOperationResult> {
  return execute(client, options, 'homeTaxCashbill.validateCertificate', ['member', '141'], async (context) => {
    return requestCheckCertValidation(context, request.businessNumber)
  })
}

function requestCheckCertValidation(context: CallContext, corpNum: string): Promise<Spec.HomeTaxCashbillApiResponseBase> {
  return request(context, corpNum, '/HomeTax/Cashbill/CertCheck', undefined, 'GET')
}
