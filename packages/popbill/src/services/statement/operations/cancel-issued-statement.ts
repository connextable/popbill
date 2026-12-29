import * as mappers from '../mappers/response'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 발행을 취소합니다. */
export function cancelIssuedStatement(
  client: PopbillClient,
  request: DTO.CancelIssuedStatementInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementOperationResult> {
  return execute(client, options, 'statement.cancelIssuedStatement', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementOperationResult(
      await requestCancel(context, request.businessNumber, request.documentTypeCode, request.managementKey, request.historyMemo, userId)
    )
  })
}

async function requestCancel(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  memo = '',
  userId = ''
): Promise<Spec.StatementApiResponseBase> {
  return request(context, corpNum, documentPath(itemCode, mgtKey), userId, 'CANCEL', { memo })
}
