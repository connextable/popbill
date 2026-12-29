import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { BASE_PATH, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 활성 수집 목록. */
export function listActiveCollections(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceJobState[]> {
  return execute(client, options, 'homeTaxTaxInvoice.listActiveCollections', ['member', '111'], async (context) => {
    const userId = context.userId

    return (await requestListActiveJob(context, request.businessNumber, userId)).map(mappers.mapJob)
  })
}

function requestListActiveJob(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxTaxInvoiceJobStateApiModel[]> {
  return request(context, corpNum, `${BASE_PATH}/JobList`, userId)
}
