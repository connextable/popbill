import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 관리번호 사용 여부를 조회합니다. */
export function checkStatementManagementKeyInUse(
  client: PopbillClient,
  request: DTO.CheckStatementManagementKeyInUseInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementManagementKeyUsage> {
  return execute(
    client,
    options,
    'statement.checkStatementManagementKeyInUse',
    ['member', '121', '122', '123', '124', '125', '126'],
    async (context) => {
      const userId = context.userId

      return {
        isInUse: await requestCheckMgtKeyInUse(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId),
      }
    }
  )
}

async function requestCheckMgtKeyInUse(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<boolean> {
  const response = await request<{ itemKey?: string | null }>(context, corpNum, documentPath(itemCode, mgtKey), userId)
  return response.itemKey !== undefined && response.itemKey !== null
}
