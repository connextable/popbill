import * as mappers from '../mappers/response'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 저장 문서를 발행합니다. */
export function issueStatement(
  client: PopbillClient,
  request: DTO.IssueStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.issueStatement', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestIssue(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        request.historyMemo,
        request.emailSubject,
        userId
      )
    )
  })
}

async function requestIssue(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  memo = '',
  emailSubject = '',
  userId = ''
): Promise<Spec.StatementIssueApiResponse> {
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'ISSUE', { memo, emailSubject })
}
