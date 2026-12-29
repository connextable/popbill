import * as mappers from '../mappers/response'
import { request, documentPath } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function getCashbillLogs(
  client: PopbillClient,
  request: DTO.GetCashbillLogsInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillLogEntry[]> {
  return execute(client, options, 'cashbill.getCashbillLogs', ['member', '140'], async (context) => {
    const userId = context.userId

    return (await requestGetLogs(context, request.businessNumber, request.managementKey, userId)).map(mappers.mapCashbillLog)
  })
}

async function requestGetLogs(context: CallContext, corpNum: string, mgtKey: string, userId?: string): Promise<Spec.CashbillLogApiModel[]> {
  return request(context, corpNum, `${documentPath(mgtKey)}/Logs`, userId)
}
