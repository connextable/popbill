import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 인증서 검증. */
export function validateCertificate(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceOperationResult> {
  return execute(client, options, 'homeTaxTaxInvoice.validateCertificate', ['member', '111'], async (context) => {
    return mappers.mapOperation(await requestCheckCertValidation(context, request.businessNumber))
  })
}

function requestCheckCertValidation(context: CallContext, corpNum: string): Promise<Spec.HomeTaxTaxInvoiceApiResponseBase> {
  return request(context, corpNum, `${BASE_PATH}/CertCheck`, undefined)
}
