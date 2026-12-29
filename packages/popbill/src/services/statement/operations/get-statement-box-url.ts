import * as mappers from '../mappers/response'
import { requiredText, url } from '../common'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서함 URL을 조회합니다. */
export function getStatementBoxURL(
  client: PopbillClient,
  request: DTO.GetStatementBoxURLInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementAccessUrl> {
  return execute(client, options, 'statement.getStatementBoxURL', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementAccessUrl(await requestGetUrl(context, request.businessNumber, request.statementBoxScope, userId))
  })
}

async function requestGetUrl(context: CallContext, corpNum: string, togo: string, userId?: string): Promise<string> {
  requiredText(togo, '접근할 메뉴가 입력되지 않았습니다.')
  return url(context, corpNum, `/Statement?TG=${encodeURIComponent(togo)}`, userId)
}
