import * as mappers from '../mappers'
import { request } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listActiveCollectionJobs(
  client: PopbillClient,
  request: DTO.HomeTaxCashbillBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.HomeTaxCashbillCollectionJobState[]> {
  return execute(client, options, 'homeTaxCashbill.listActiveCollectionJobs', ['member', '141'], async (context) => {
    const userId = context.userId

    return (await requestListActiveJob(context, request.businessNumber, userId)).map(mappers.mapCollectionJobState)
  })
}

function requestListActiveJob(context: CallContext, corpNum: string, userId?: string): Promise<Spec.HomeTaxCashbillJobStateApiModel[]> {
  return request(context, corpNum, '/HomeTax/Cashbill/JobList', userId, 'GET')
}
