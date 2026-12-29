import * as mappers from '../mappers/response'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 처리 이력을 조회합니다. */
export function getStatementLogs(
  client: PopbillClient,
  request: DTO.GetStatementLogsInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementLogEntry[]> {
  return execute(client, options, 'statement.getStatementLogs', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return (await requestGetLogs(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)).map(
      mappers.mapStatementLog
    )
  })
}

async function requestGetLogs(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<Spec.StatementLogApiModel[]> {
  return request(context, corpNum, `${documentPath(itemCode, mgtKey)}/Logs`, userId)
}
