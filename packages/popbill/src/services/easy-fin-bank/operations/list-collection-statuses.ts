import * as mappers from '../mappers/response'
import type { EasyFinBankJobStateApiModel } from '@connextable/popbill-spec'
import { request } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function listCollectionStatuses(
  client: PopbillClient,
  request: DTO.EasyFinBankBusinessInput,
  options?: PopbillCallOptions
): Promise<DTO.EasyFinBankCollectionStatus[]> {
  return execute(client, options, 'easyFinBank.listCollectionStatuses', ['member', '180'], async (context) => {
    const userId = context.userId

    return (await requestListActiveJob(context, request.businessNumber, userId)).map(mappers.mapCollectionStatus)
  })
}

async function requestListActiveJob(context: CallContext, corpNum: string, userId?: string): Promise<EasyFinBankJobStateApiModel[]> {
  return request(context, corpNum, '/EasyFin/Bank/JobList', userId)
}
