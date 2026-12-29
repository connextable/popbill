import { mapStatementDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { documentPath, request, validateStatement } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 임시저장 문서를 수정합니다. */
export function updateStatement(
  client: PopbillClient,
  request: DTO.UpdateStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.updateStatement', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestUpdate(
        context,
        request.businessNumber,
        request.documentTypeCode,
        request.managementKey,
        mapStatementDocument(request.document),
        userId
      )
    )
  })
}

async function requestUpdate(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  statement: Spec.StatementApiModel,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  validateStatement(statement)
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'PATCH', statement)
}
