import * as mappers from '../mappers/response'
import type { EasyFinBankJobStateApiModel } from '@connextable/popbill-spec'
import { jobPath, request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCollectionStatus(
  client: PopbillClient,
  request: DTO.EasyFinBankCollectionReference,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankCollectionStatus> {
  return execute(client, options, 'easyFinBank.getCollectionStatus', ['member', '180'], async (context) => {
    const userId = context.userId

    return mappers.mapCollectionStatus(await requestGetJobState(context, request.businessNumber, request.collectionId, userId))
  })
}

async function requestGetJobState(context: CallContext, corpNum: string, jobId: string, userId?: string): Promise<EasyFinBankJobStateApiModel> {
  return request(context, corpNum, `${jobPath(jobId)}/State`, userId)
}
