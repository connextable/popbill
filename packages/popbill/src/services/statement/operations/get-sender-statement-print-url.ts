import * as mappers from '../mappers/response'
import { documentPath, url } from '../common'
import type { StatementItemCode } from '../wire-types'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 발신자용 인쇄 URL을 조회합니다. */
export function getSenderStatementPrintURL(
  client: PopbillClient,
  request: DTO.GetSenderStatementPrintURLInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementAccessUrl> {
  return execute(client, options, 'statement.getSenderStatementPrintURL', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementAccessUrl(
      await requestGetPrintUrl(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)
    )
  })
}

async function requestGetPrintUrl(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<string> {
  return url(context, corpNum, `${documentPath(itemCode, mgtKey)}?TG=PRINT`, userId)
}
