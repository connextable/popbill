import * as mappers from '../mappers/response'
import { documentPath, request } from '../common'
import type { StatementItemCode } from '../wire-types'
import type * as Spec from '@connextable/popbill-spec'
import type { PopbillClient, PopbillCallOptions } from '@/core/client'
import { execute, type CallContext } from '@/core/execute'
import type * as DTO from '../types'

/** 첨부파일을 조회합니다. */
export function getAttachedFiles(
  client: PopbillClient,
  request: DTO.GetStatementAttachedFilesInput,
  options?: PopbillCallOptions
): Promise<DTO.StatementAttachedFile[]> {
  return execute(client, options, 'statement.getAttachedFiles', ['member', '121', '122', '123', '124', '125', '126'], async (context) => {
    const userId = context.userId

    return (await requestGetFiles(context, request.businessNumber, request.documentTypeCode, request.managementKey, userId)).map(
      mappers.mapStatementAttachedFile
    )
  })
}

async function requestGetFiles(
  context: CallContext,
  corpNum: string,
  itemCode: StatementItemCode,
  mgtKey: string,
  userId?: string
): Promise<Spec.StatementFileApiModel[]> {
  return request(context, corpNum, `${documentPath(itemCode, mgtKey)}/Files`, userId)
}
