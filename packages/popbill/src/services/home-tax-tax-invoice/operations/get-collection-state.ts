import * as mappers from '../mappers'
import type * as Spec from '@connextable/popbill-spec'
import { jobPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 수집 상태 확인. */
export function getCollectionState(
  client: PopbillClient,
  request: DTO.HomeTaxTaxInvoiceJobInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxTaxInvoiceJobState> {
  return execute(client, options, 'homeTaxTaxInvoice.getCollectionState', ['member', '111'], async (context) => {
    const userId = context.userId

    return mappers.mapJob(await requestGetJobState(context, request.businessNumber, request.jobId, userId))
  })
}

function requestGetJobState(context: CallContext, corpNum: string, jobId: string, userId?: string): Promise<Spec.HomeTaxTaxInvoiceJobStateApiModel> {
  return request(context, corpNum, `${jobPath(jobId)}/State`, userId)
}
