import * as mappers from '../mappers/response'
import { documentPath, url } from '../common'
import type { StatementItemCode } from '../wire-types'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서 보기 URL을 조회합니다. */
export function getStatementViewURL(
  client: PopbillClient,
  request: DTO.GetStatementViewURLInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementAccessUrl> {
  return execute(client, options, 'statement.getStatementViewURL', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementAccessUrl(
      await requestGetViewUrl(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)
    )
  })
}

async function requestGetViewUrl(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<string> {
  return url(context, corpNum, `${documentPath(itemCode, mgtKey)}?TG=VIEW`, userId)
}
