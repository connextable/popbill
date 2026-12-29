import { mapStatementDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { request, validateStatement } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 즉시발행합니다. */
export function issueStatementImmediately(
  client: PopbillClient,
  request: DTO.IssueStatementImmediatelyInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementIssueResult> {
  return execute(client, options, 'statement.issueStatementImmediately', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementIssueResult(
      await requestRegistIssue(
        context,
        request.businessNumber,
        mapStatementDocument(request.document),
        request.historyMemo,
        userId,
        request.emailSubject
      )
    )
  })
}

async function requestRegistIssue(
  context: CallContext,
  corpNum: string,
  statement: Spec.StatementApiModel,
  memo = '',
  userId = '',
  emailSubject = ''
): Promise<Spec.StatementRegistIssueApiResponse> {
  validateStatement(statement)
  return request(context, corpNum, '/Statement', userId, 'ISSUE', { ...statement, memo, emailSubject })
}
