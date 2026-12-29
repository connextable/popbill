import * as statementInfoMappers from '../mappers/statement-info'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 요약과 상태를 조회합니다. */
export function getStatementInfo(
  client: PopbillClient,
  request: DTO.GetStatementInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementInfo> {
  return execute(client, options, 'statement.getStatementInfo', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return statementInfoMappers.mapStatementInfo(
      await requestGetInfo(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)
    )
  })
}

async function requestGetInfo(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<Spec.StatementInfoApiModel> {
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId)
}
