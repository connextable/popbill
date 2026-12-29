import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 과금정보. */
export function getChargeInfo(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceChargeInfo> {
  return execute(client, options, 'homeTaxTaxInvoice.getChargeInfo', ['member', '111'], async (context) => {
    const userId = context.userId

    return { ...(await requestGetChargeInfo(context, request.businessNumber, userId)) }
  })
}

function requestGetChargeInfo(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxTaxInvoiceChargeInfoApiResponse> {
  return request(context, corpNum, `${BASE_PATH}/ChargeInfo`, userId)
}
