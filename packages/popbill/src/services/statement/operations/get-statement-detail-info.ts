import * as mappers from '../mappers/response'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 문서 상세를 조회합니다. */
export function getStatementDetailInfo(
  client: PopbillClient,
  request: DTO.GetStatementDetailInfoInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementDocumentOutput> {
  return execute(client, options, 'statement.getStatementDetailInfo', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return mappers.mapStatementDocumentOutput(
      await requestGetDetailInfo(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)
    )
  })
}

async function requestGetDetailInfo(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<Spec.StatementApiModel> {
  return request(context, corpNum, `${documentPath(itemCode, mgtKey)}?Detail`, userId)
}
