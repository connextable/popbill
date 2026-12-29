import * as mappers from '../mappers/response'
import { validateCorpNum } from '@/core/validation'
import { documentPath, requiredText } from '../common'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

export function assignCashbillManagementKey(
  client: PopbillClient,
  request: DTO.AssignCashbillManagementKeyInput,
  options?: PopbillCallOptions
): Promise<DTO.CashbillOperationResult> {
  return execute(client, options, 'cashbill.assignCashbillManagementKey', ['member', '140'], async (context) => {
    const userId = context.userId

    return mappers.mapCashbillOperationResult(
      await requestAssignMgtKey(context, request.businessNumber, request.itemKey, request.managementKey, userId)
    )
  })
}

async function requestAssignMgtKey(
  context: CallContext,
  corpNum: string,
  itemKey: string,
  mgtKey: string,
  userId?: string
): Promise<Spec.CashbillApiResponseBase> {
  const error = validateCorpNum(corpNum)
  if (error) throw error
  requiredText(itemKey, '팝빌 식별번호가 입력되지 않았습니다.')
  documentPath(mgtKey)
  return context.requestClient.requestJson({
    corpNum,
    uri: `/Cashbill/${encodeURIComponent(itemKey)}`,
    userId,
    method: 'POST',
    body: new URLSearchParams({ MgtKey: mgtKey }).toString(),
    contentType: 'application/x-www-form-urlencoded; charset=utf-8',
  })
}
