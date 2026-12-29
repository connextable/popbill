import * as mappers from '../mappers/response'
import { url, validateItemCode, validateKeys } from '../common'
import type { StatementItemCode } from '../wire-types'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 여러 문서의 인쇄 URL을 조회합니다. */
export function getBulkStatementPrintURL(
  client: PopbillClient,
  request: DTO.GetBulkStatementPrintURLInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementAccessUrl> {
  return execute(client, options, 'statement.getBulkStatementPrintURL', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementAccessUrl(
      await requestGetMassPrintUrl(context, request.businessNumber, request.documentTypeCode, [...request.managementKeys], userId)
    )
  })
}

async function requestGetMassPrintUrl(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKeyList: string[],
  userId?: string
): Promise<string> {
  validateItemCode(itemCode)
  validateKeys(mgtKeyList)
  return url(context, corpNum, `/Statement/${itemCode}?Print`, userId, 'POST', mgtKeyList)
}
