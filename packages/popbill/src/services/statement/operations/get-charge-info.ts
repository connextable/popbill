import * as mappers from '../mappers/response'
import { request, validateItemCode } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 과금 정보를 조회합니다. */
export function getChargeInfo(
  client: PopbillClient,
  request: DTO.GetStatementChargeInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementChargeInfo> {
  return execute(client, options, 'statement.getChargeInfo', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementChargeInfo(await requestGetChargeInfo(context, request.businessNumber, request.documentTypeCode, userId))
  })
}

async function requestGetChargeInfo(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  userId?: string
): Promise<Spec.StatementChargeInfoApiResponse> {
  validateItemCode(itemCode)
  return request(context, corpNum, `/Statement/ChargeInfo/${itemCode}`, userId)
}
