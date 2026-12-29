import * as mappers from '../mappers/response'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서를 삭제합니다. */
export function deleteStatement(
  client: PopbillClient,
  request: DTO.DeleteStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.deleteStatement', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestDelete(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)
    )
  })
}

async function requestDelete(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<Spec.StatementApiResponseBase> {
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'DELETE')
}
