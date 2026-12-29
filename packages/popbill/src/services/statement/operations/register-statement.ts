import { mapStatementDocument } from '../mappers/document'
import * as mappers from '../mappers/response'
import { request, validateStatement } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 임시저장합니다. */
export function registerStatement(
  client: PopbillClient,
  request: DTO.RegisterStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.registerStatement', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(await requestRegister(context, request.businessNumber, mapStatementDocument(request.document), userId))
  })
}

async function requestRegister(
  context: CallContext,
  corpNum: string,
  statement: Spec.StatementApiModel,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  validateStatement(statement)
  return request(context, corpNum, '/Statement', userId, 'POST', statement)
}
