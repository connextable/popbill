import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 정액제 상태. */
export function getFlatRateState(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceFlatRateState> {
  return execute(client, options, 'homeTaxTaxInvoice.getFlatRateState', ['member', '111'], async (context) => {
    const userId = context.userId

    return mappers.mapFlatRateState(await requestGetFlatRateState(context, request.businessNumber, userId))
  })
}

function requestGetFlatRateState(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxTaxInvoiceFlatRateStateApiModel> {
  return request(context, corpNum, `${BASE_PATH}/Contract`, userId)
}
