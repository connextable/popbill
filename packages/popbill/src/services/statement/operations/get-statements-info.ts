import * as statementInfoMappers from '../mappers/statement-info'
import { request, validateItemCode, validateKeys } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 여러 문서의 상태를 조회합니다. */
export function getStatementsInfo(
  client: PopbillClient,
  request: DTO.GetStatementsInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementInfo[]> {
  return execute(client, options, 'statement.getStatementsInfo', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return (await requestGetInfos(context, request.businessNumber, request.documentTypeCode, [...request.managementKeys], userId)).map(
      statementInfoMappers.mapStatementInfo
    )
  })
}

async function requestGetInfos(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKeyList: string[],
  userId?: string
): Promise<Spec.StatementInfoApiModel[]> {
  validateItemCode(itemCode)
  validateKeys(mgtKeyList)
  return request(context, corpNum, `/Statement/${itemCode}`, userId, 'POST', mgtKeyList)
}
