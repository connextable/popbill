import * as mappers from '../mappers'
import { jobPath, request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCollectionJobState(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillJobInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillCollectionJobState> {
  return execute(client, options, 'homeTaxCashbill.getCollectionJobState', ['member', '141'], async (context) => {
    const userId = context.userId

    return mappers.mapCollectionJobState(await requestGetJobState(context, request.businessNumber, request.jobId, userId))
  })
}

function requestGetJobState(context: CallContext, corpNum: string, jobId: string, userId?: string): Promise<Spec.HomeTaxCashbillJobStateApiModel> {
  return request(context, corpNum, `${jobPath(jobId)}/State`, userId)
}
